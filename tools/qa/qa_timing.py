"""Timing QA (Rules B1, B2, H4, B9): checks timed duration (40-65 s), speech pace (3.7 +/-0.3 w/s),
hook end <= 3.2 s, and optional twist placement (60-75% of runtime) against words.json."""
import argparse, json, sys

def run_timing_qa(words_path: str, twist_sec: float = None, hook_word_limit: int = 14) -> dict:
    words = json.load(open(words_path, encoding="utf-8"))
    if not words:
        return {"domain": "timing", "checks": [{"rule": "B1", "metric": "words_present", "value": 0, "target": ">0", "pass": False, "strict_only": False}], "pass": False}

    t0 = float(words[0]["s"])
    t_last = float(words[-1]["e"])
    timed_dur = round(t_last + 0.3, 2)  # Rule B3/C7: video ends 0.3 s after last word
    speech_dur = max(0.1, t_last - t0)
    pace = round(len(words) / speech_dur, 2)

    # First sentence end for hook timing
    hook_end = None
    hook_words = 0
    for i, w in enumerate(words):
        hook_words = i + 1
        if str(w["w"]).rstrip().endswith((".", "!", "?")) or i + 1 >= hook_word_limit:
            hook_end = round(float(w["e"]), 2)
            break

    checks = [
        {"rule": "B1", "metric": "timed_duration_s", "value": timed_dur, "target": "40.0-65.0 (hard 38.0-65.5)", "pass": 38.0 <= timed_dur <= 65.5, "strict_only": False},
        {"rule": "B1", "metric": "timed_duration_tight", "value": timed_dur, "target": "40.0-65.0 s", "pass": 40.0 <= timed_dur <= 65.0, "strict_only": True},
        {"rule": "B1", "metric": "speech_pace_wps", "value": pace, "target": "3.4-4.0 (hard 3.0-4.3)", "pass": 3.0 <= pace <= 4.3, "strict_only": False},
        {"rule": "B1", "metric": "speech_pace_tight", "value": pace, "target": "3.4-4.0 w/s", "pass": 3.4 <= pace <= 4.0, "strict_only": True},
        {"rule": "B2", "metric": "hook_end_s", "value": hook_end, "target": "<= 3.2 s (hard 3.5)", "pass": hook_end is not None and hook_end <= 3.5, "strict_only": False},
        {"rule": "B2", "metric": "hook_end_tight", "value": hook_end, "target": "<= 3.2 s", "pass": hook_end is not None and hook_end <= 3.2, "strict_only": True},
    ]
    if twist_sec is not None:
        pct = round(twist_sec / max(timed_dur, 0.1) * 100.0, 1)
        checks.append({"rule": "H4", "metric": "twist_position_pct", "value": pct, "target": "60-75%", "pass": 50.0 <= pct <= 85.0, "strict_only": False})
        checks.append({"rule": "H4", "metric": "twist_position_tight", "value": pct, "target": "60-75%", "pass": 60.0 <= pct <= 75.0, "strict_only": True})

    return {"domain": "timing", "words": words_path, "checks": checks, "pass": all(c["pass"] for c in checks if not c["strict_only"])}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("words")
    ap.add_argument("--twist-sec", type=float)
    ap.add_argument("--out")
    a = ap.parse_args()
    res = run_timing_qa(a.words, a.twist_sec)
    if a.out:
        open(a.out, "w", encoding="utf-8").write(json.dumps(res, indent=2))
    print(json.dumps(res, indent=2))
    sys.exit(0 if res["pass"] else 1)
