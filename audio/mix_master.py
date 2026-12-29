"""Reusable timeline mixer with sidechain ducking, silence gaps, and -14 LUFS mastering.

Usage:
  from audio.mix_master import mix_to_master
  mix_to_master(
      total_sec=30.0,
      dialogue_events=[("path/to/line1.wav", 0.5, 1.0)],
      sfx_events=[(sfx_lib.boom(), 2.2, 0.9)],
      music_bed=sfx_lib.pizzicato_bed(30.0),
      silence_ranges=[(18.0, 22.0)],  # hard-cut music for punchline!
      out_wav="master_mix.wav",
      target_lufs=-14.0,
  )
"""

import os
import subprocess
import numpy as np
import soundfile as sf

SR = 48000


def _place(bus: np.ndarray, clip: np.ndarray, start_sec: float, gain: float = 1.0):
    i0 = int(round(start_sec * SR))
    if i0 < 0 or i0 >= len(bus):
        return
    if clip.ndim > 1:
        clip = clip[:, 0]
    ln = min(len(clip), len(bus) - i0)
    bus[i0 : i0 + ln] += clip[:ln].astype(np.float32) * gain


def mix_to_master(
    total_sec: float,
    dialogue_events: list,   # [(wav_path_or_array, start_sec, gain)]
    sfx_events: list,        # [(wav_path_or_array, start_sec, gain)]
    out_wav: str,
    music_bed: np.ndarray | None = None,
    silence_ranges: list | None = None,  # [(start_sec, end_sec)]
    target_lufs: float = -14.0,
    true_peak: float = -1.5,
):
    total_samples = max(1, int(np.ceil(total_sec * SR)))
    dlg_bus = np.zeros(total_samples, dtype=np.float32)
    sfx_bus = np.zeros(total_samples, dtype=np.float32)
    mus_bus = np.zeros(total_samples, dtype=np.float32)

    for src, t_s, gain in dialogue_events:
        clip = sf.read(src, dtype="float32")[0] if isinstance(src, str) else src
        _place(dlg_bus, clip, t_s, gain)

    for src, t_s, gain in sfx_events:
        clip = sf.read(src, dtype="float32")[0] if isinstance(src, str) else src
        _place(sfx_bus, clip, t_s, gain)

    if music_bed is not None:
        mus_bus = np.resize(music_bed.astype(np.float32), total_samples).copy()
        fade = min(total_samples, int(0.3 * SR))
        if fade > 0:
            mus_bus[-fade:] *= np.linspace(1, 0, fade)
        for s0, s1 in (silence_ranges or []):
            i_start = max(0, int(s0 * SR))
            i_end = min(total_samples, int(s1 * SR))
            if i_end > i_start:
                mus_bus[i_start:i_end] = 0.0

    # Sidechain duck music under dialogue & SFX
    win = int(0.08 * SR)
    env = np.convolve(np.abs(dlg_bus) + np.abs(sfx_bus) * 0.5, np.ones(win, dtype=np.float32) / win, mode="same")
    duck = np.where(env > 0.015, 0.28, 0.68).astype(np.float32)
    duck = np.convolve(duck, np.ones(int(0.06 * SR), dtype=np.float32) / int(0.06 * SR), mode="same")

    mix = np.tanh((dlg_bus * 1.10 + sfx_bus * 0.92 + mus_bus * duck) * 1.08) / 1.08
    stereo = np.stack([mix, mix], axis=1)

    tmp_wav = out_wav + ".raw.wav"
    os.makedirs(os.path.dirname(os.path.abspath(out_wav)), exist_ok=True)
    sf.write(tmp_wav, stereo, SR)

    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error", "-i", tmp_wav,
                "-af", f"loudnorm=I={target_lufs}:TP={true_peak}:LRA=9",
                "-ar", str(SR), "-ac", "2", out_wav,
            ],
            check=True,
        )
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)
    print(f"Mastered {out_wav} ({total_sec:.2f}s @ {target_lufs} LUFS)")
