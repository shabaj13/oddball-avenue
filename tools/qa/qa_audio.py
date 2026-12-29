"""Audio QA (Rule C7): measures integrated LUFS, short-term max, LRA, true peak, and tail click on final MP4."""
import argparse, json, re, subprocess, sys
import numpy as np

def run_audio_qa(video: str) -> dict:
    p = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", video, "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    txt = p.stderr + "\n" + p.stdout
    def last_float(pat):
        ms = re.findall(pat, txt)
        return float(ms[-1]) if ms else None

    lufs_i = last_float(r"I:\s+(-?\d+(?:\.\d+)?)\s+LUFS")
    lra = last_float(r"LRA:\s+(-?\d+(?:\.\d+)?)\s+LU")
    tp = last_float(r"Peak:\s+(-?\d+(?:\.\d+)?)\s+dBFS")
    s_vals = [float(x) for x in re.findall(r"\bS:\s+(-?\d+(?:\.\d+)?)", txt)]
    lufs_s_max = max(s_vals) if s_vals else None

    # Trailing 0.3s click/level check
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-sseof", "-0.3", "-i", video, "-f", "s16le", "-ac", "1", "-ar", "48000", "-"],
        capture_output=True,
    ).stdout
    tail_db = None
    if len(raw) >= 4:
        arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
        rms_end = float(np.sqrt(np.mean(arr[-min(len(arr), 2400):] ** 2)) + 1e-9)
        tail_db = round(20.0 * float(np.log10(rms_end)), 2)

    checks = []
    def chk(rule, name, val, ok, target, strict_only=False):
        checks.append({"rule": rule, "metric": name, "value": val, "target": target, "pass": bool(ok), "strict_only": strict_only})

    chk("C7", "integrated_lufs", lufs_i, lufs_i is not None and -15.5 <= lufs_i <= -13.0, "-14.0 +/-0.5 (hard -15.5..-13.0)")
    chk("C7", "integrated_lufs_tight", lufs_i, lufs_i is not None and -14.5 <= lufs_i <= -13.5, "-14.0 +/-0.5", strict_only=True)
    chk("C7", "short_term_max_lufs", lufs_s_max, lufs_s_max is not None and lufs_s_max <= -10.0, "<= -11.0 (hard -10.0)")
    chk("C7", "true_peak_dbfs", tp, tp is not None and tp <= -1.0, "<= -2.0 dBTP (hard -1.0)")
    chk("C7", "true_peak_tight", tp, tp is not None and tp <= -2.0, "<= -2.0 dBTP", strict_only=True)
    chk("C7", "lra_lu", lra, lra is not None and lra <= 8.0, "<= 8.0 LU")
    chk("C7", "tail_last_50ms_db", tail_db, tail_db is not None and tail_db <= -18.0, "<= -20 dBFS fade-out")

    return {"domain": "audio", "video": video, "checks": checks, "pass": all(c["pass"] for c in checks if not c["strict_only"])}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--out")
    a = ap.parse_args()
    res = run_audio_qa(a.video)
    if a.out:
        open(a.out, "w", encoding="utf-8").write(json.dumps(res, indent=2))
    print(json.dumps(res, indent=2))
    sys.exit(0 if res["pass"] else 1)
