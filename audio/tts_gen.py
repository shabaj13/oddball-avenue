"""Reusable multi-voice TTS generator with silence trimming, voice FX,
WordBoundary timestamps, SRT subtitle export, and a 30 fps RMS lip-sync envelope.

Requirements:
  pip install edge-tts numpy scipy soundfile
  ffmpeg on PATH
"""

import asyncio
import json
import os
import subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, filtfilt
import edge_tts

SR = 48000
FPS = 30

# Handy en-US starter voices (run `edge-tts --list-voices` for more)
PRESET_VOICES = {
    "male_casual": "en-US-BrianNeural",
    "male_warm": "en-US-AndrewNeural",
    "male_bright": "en-US-EricNeural",
    "male_lively": "en-US-RogerNeural",
    "male_deep": "en-US-ChristopherNeural",
    "female_dry": "en-US-AriaNeural",
    "female_friendly": "en-US-MichelleNeural",
    "female_cheerful": "en-US-EmmaNeural",
    "female_cute": "en-US-AnaNeural",
}

# Oddball Avenue Phase 3 locked cast voice presets (American English)
ODDBALL_VOICES = {
    "jack": {"voice": "en-US-AndrewNeural", "rate": "+4%", "pitch": "+0Hz", "fx": "none"},
    "bobby": {"voice": "en-US-RogerNeural", "rate": "+12%", "pitch": "+4Hz", "fx": "none"},
    "timmy": {"voice": "en-US-EricNeural", "rate": "+6%", "pitch": "+10Hz", "fx": "none"},
    "richie": {"voice": "en-US-BrianNeural", "rate": "-2%", "pitch": "+2Hz", "fx": "none"},
    "lexi": {"voice": "en-US-AriaNeural", "rate": "+3%", "pitch": "-2Hz", "fx": "none"},
    "mr_zero": {"voice": "en-US-ChristopherNeural", "rate": "-8%", "pitch": "-12Hz", "fx": "deep"},
}


def trim_silence(samples: np.ndarray, sr: int, thresh=0.012, pad_pre=0.02, pad_post=0.04):
    idx = np.where(np.abs(samples) > thresh)[0]
    if len(idx) == 0:
        return samples, 0.0
    start = max(0, int(idx[0]) - int(pad_pre * sr))
    end = min(len(samples), int(idx[-1]) + int(pad_post * sr))
    return samples[start:end], start / sr


def normalize_rms(samples: np.ndarray, target_rms=0.155, max_peak=0.94):
    rms = np.sqrt(np.mean(samples ** 2)) + 1e-8
    out = samples * (target_rms / rms)
    peak = np.max(np.abs(out))
    if peak > max_peak:
        out = out * (max_peak / peak)
    return out.astype(np.float32)


def apply_fx(samples: np.ndarray, sr: int, fx: str = "none") -> np.ndarray:
    if fx == "none" or not fx:
        return normalize_rms(samples)

    if fx == "pa":  # Intercom / mall PA / walkie-talkie
        b, a = butter(4, [420 / (sr / 2), 3100 / (sr / 2)], btype="band")
        out = np.tanh(filtfilt(b, a, samples) * 2.2) / 1.5
        delay = int(0.085 * sr)
        if len(out) > delay:
            echo = np.zeros_like(out)
            echo[delay:] = out[:-delay] * 0.28
            out = out + echo
        return normalize_rms(out)

    if fx in ("deep", "dragon"):  # Warm low-chest resonance + hall slapback
        b, a = butter(3, 280 / (sr / 2), btype="low")
        out = samples + filtfilt(b, a, samples) * 0.42
        echo = np.zeros_like(out)
        for d_sec, gain in ((0.048, 0.16), (0.11, 0.08)):
            d = int(d_sec * sr)
            if len(out) > d:
                echo[d:] += out[:-d] * gain
        return normalize_rms(out + echo)

    if fx == "robot":  # Subtle ring-mod metallic voice
        t = np.arange(len(samples)) / sr
        mod = 0.72 + 0.28 * np.sin(2 * np.pi * 65 * t)
        b, a = butter(3, [300 / (sr / 2), 3800 / (sr / 2)], btype="band")
        return normalize_rms(filtfilt(b, a, samples * mod))

    return normalize_rms(samples)


def pick_viseme(word_text: str, progress: float, energy: float) -> str:
    if energy < 0.08:
        return "closed"
    t = word_text.lower()
    idx = min(len(t) - 1, max(0, int(progress * len(t))))
    ch = t[idx]
    if ch in ("o", "u", "w", "q"):
        return "round" if energy > 0.16 else "small"
    if ch in ("a", "i", "y"):
        return "wide" if energy > 0.45 else "open"
    if ch in ("e", "s", "z", "t", "d", "k", "c", "r", "l"):
        return "teeth" if energy > 0.20 else "small"
    if ch in ("m", "b", "p", "f", "v"):
        return "closed" if ch in ("m", "b", "p") else "teeth"
    return "wide" if energy > 0.48 else "open" if energy > 0.20 else "small"


def _fmt_srt_time(sec: float) -> str:
    ms = max(0, int(round(sec * 1000)))
    h, rem = divmod(ms, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def export_srt(meta: list, timeline_offsets: dict, out_srt: str) -> str:
    """Writes a clean post-production SRT subtitle file from synthesized line metadata.

    timeline_offsets maps line id -> timeline start time in seconds.
    """
    os.makedirs(os.path.dirname(os.path.abspath(out_srt)), exist_ok=True)
    blocks = []
    for idx, item in enumerate(meta, start=1):
        t0 = float(timeline_offsets.get(item["id"], 0.0))
        t1 = t0 + float(item["durationSec"])
        speaker = item.get("speaker", "").upper()
        prefix = f"{speaker}: " if speaker else ""
        blocks.append(f"{idx}\n{_fmt_srt_time(t0)} --> {_fmt_srt_time(t1)}\n{prefix}{item['text']}\n")
    with open(out_srt, "w", encoding="utf-8") as f:
        f.write("\n".join(blocks))
    return out_srt


async def synthesize_line(item: dict, out_dir: str, sr: int = SR, fps: int = FPS, keep_mp3: bool = False) -> dict:
    """Synthesizes one line dict: {id, speaker, text, voice?, rate?, pitch?, fx?}."""
    os.makedirs(out_dir, exist_ok=True)
    mp3_path = os.path.join(out_dir, f"{item['id']}.mp3")
    raw_wav = os.path.join(out_dir, f"{item['id']}_raw.wav")
    wav_path = os.path.join(out_dir, f"{item['id']}.wav")

    speaker_key = item.get("speaker", "").lower()
    preset = ODDBALL_VOICES.get(speaker_key, {})
    voice = item.get("voice") or preset.get("voice") or PRESET_VOICES["male_warm"]
    rate = item.get("rate", preset.get("rate", "+0%"))
    pitch = item.get("pitch", preset.get("pitch", "+0Hz"))
    fx = item.get("fx", preset.get("fx", "none"))

    comm = edge_tts.Communicate(
        item["text"],
        voice=voice,
        rate=rate,
        pitch=pitch,
        boundary="WordBoundary",
    )

    words = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "text": chunk["text"],
                    "offsetSec": chunk["offset"] / 10_000_000.0,
                    "durationSec": chunk["duration"] / 10_000_000.0,
                })

    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", mp3_path, "-ar", str(sr), "-ac", "1", raw_wav],
        check=True,
    )
    data, _ = sf.read(raw_wav, dtype="float32")
    if data.ndim > 1:
        data = data[:, 0]

    trimmed, trim_start = trim_silence(data, sr)
    processed = apply_fx(trimmed, sr, fx)
    sf.write(wav_path, processed, sr)
    os.remove(raw_wav)
    if not keep_mp3 and os.path.exists(mp3_path):
        os.remove(mp3_path)

    dur = len(processed) / sr
    adj_words = []
    for w in words:
        s = max(0.0, w["offsetSec"] - trim_start)
        e = min(dur, max(s + 0.03, s + w["durationSec"]))
        adj_words.append({"text": w["text"], "startSec": round(s, 4), "endSec": round(e, 4)})

    hop = sr // fps
    n_f = int(np.ceil(len(processed) / hop))
    env = [float(np.sqrt(np.mean(processed[i * hop : (i + 1) * hop] ** 2))) for i in range(n_f)]
    em = max(env) if env and max(env) > 0 else 1.0
    env_norm = [round(min(1.0, v / em), 3) for v in env]

    visemes = []
    for i, e in enumerate(env_norm):
        t = i / fps
        wm = next((w for w in adj_words if w["startSec"] <= t <= w["endSec"]), None)
        if wm:
            prog = (t - wm["startSec"]) / max(0.01, wm["endSec"] - wm["startSec"])
            visemes.append(pick_viseme(wm["text"], prog, e))
        else:
            visemes.append("small" if e > 0.34 else "closed")

    return {
        "id": item["id"],
        "speaker": item.get("speaker", "narrator"),
        "text": item["text"],
        "voice": voice,
        "wav": wav_path,
        "durationSec": round(dur, 4),
        "durationFrames": int(np.ceil(dur * fps)),
        "words": adj_words,
        "envelope30fps": env_norm,
        "visemes30fps": visemes,
    }


async def generate_batch(lines: list, out_dir: str, meta_out: str):
    meta = []
    for item in lines:
        speaker_label = item.get("voice") or item.get("speaker", "default")
        print(f"Synthesizing {item['id']} ({speaker_label})...")
        info = await synthesize_line(item, out_dir)
        print(f"  -> {info['durationSec']:.2f}s ({info['durationFrames']}f)")
        meta.append(info)
    os.makedirs(os.path.dirname(os.path.abspath(meta_out)), exist_ok=True)
    with open(meta_out, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print(f"Saved metadata -> {meta_out}")
    return meta


if __name__ == "__main__":
    DEMO_LINES = [
        {"id": "line_01", "speaker": "bobby", "text": "He parked across TWO spaces!"},
        {"id": "line_02", "speaker": "jack", "text": "Relax, Bobby. At least it's not glowing."},
        {"id": "line_03", "speaker": "mr_zero", "text": "Everything is proceeding right on schedule."},
    ]
    asyncio.run(generate_batch(DEMO_LINES, "demo_out/lines", "demo_out/dialogue_meta.json"))
