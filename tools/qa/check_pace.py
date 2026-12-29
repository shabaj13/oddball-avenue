"""Early Speech Pace Gate (Tier 2e — Step S7.5): measures words/second immediately after TTS,
before tightening, timing alignment, or caption building.

Usage: python tools/qa/check_pace.py script.txt voice.wav
Exit code: 0 when 3.4 <= w/s <= 4.0, 1 otherwise.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path


def _word_count(script_path: Path) -> int:
    lines = [
        ln.strip()
        for ln in script_path.read_text(encoding="utf-8").splitlines()
        if ln.strip() and not ln.strip().startswith("#")
    ]
    return len(" ".join(lines).split())


def _audio_duration(audio_path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(audio_path),
        ],
        text=True,
    ).strip()
    return float(out)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("audio")
    ap.add_argument("--min-wps", type=float, default=3.4)
    ap.add_argument("--max-wps", type=float, default=4.0)
    a = ap.parse_args()

    words = _word_count(Path(a.script))
    dur = _audio_duration(Path(a.audio))
    wps = words / max(dur, 1e-4)
    ok = a.min_wps <= wps <= a.max_wps
    print(json.dumps({
        "rule": "B1",
        "step": "S7.5",
        "word_count": words,
        "duration_s": round(dur, 2),
        "speech_pace_wps": round(wps, 2),
        "target": f"{a.min_wps:.1f}-{a.max_wps:.1f}",
        "pass": ok,
    }, indent=2))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
