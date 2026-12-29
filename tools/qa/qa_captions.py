"""Captions QA (Rules F6, G5): verifies ASS safe-zone Y (1250-1400), <=2 words/cue,
zero UI-dead-zone overlap, and +/-80 ms sync against words.json."""
import argparse, json, re, sys

def parse_ts(s: str) -> float:
    h, m, sec = s.split(":")
    return int(h) * 3600 + int(m) * 60 + float(sec)

def run_captions_qa(ass_path: str, words_path: str = None) -> dict:
    txt = open(ass_path, encoding="utf-8").read()
    ev_lines = [ln for ln in txt.splitlines() if ln.startswith("Dialogue:")]
    cues = []
    out_of_band = 0
    too_many_words = 0
    long_text = 0
    overlaps = 0
    prev_end = -1.0

    for ln in ev_lines:
        parts = ln.split(",", 9)
        st, en, body = parse_ts(parts[1]), parse_ts(parts[2]), parts[9]
        m = re.search(r"\\pos\((\d+(?:\.\d+)?),\s*(\d+(?:\.\d+)?)\)", body)
        x = float(m.group(1)) if m else None
        y = float(m.group(2)) if m else None
        clean = re.sub(r"\{[^}]*\}", "", body).strip()
        wc = len(clean.split())
        if y is None or not (1250 <= y <= 1400):
            out_of_band += 1
        if x is None or not (86.4 <= x <= 950.4):  # x: 8%-88% of 1080
            out_of_band += 1
        if wc > 2:
            too_many_words += 1
        if len(clean) > 22:
            long_text += 1
        if st < prev_end - 0.01:
            overlaps += 1
        prev_end = en
        cues.append((st, en, clean))

    max_sync_ms = None
    if words_path:
        words = json.load(open(words_path, encoding="utf-8"))
        n = min(len(words), len(cues))
        if n > 0:
            diffs = [abs(cues[i][0] - float(words[i]["s"])) * 1000.0 for i in range(n)]
            max_sync_ms = round(max(diffs), 1)

    checks = [
        {"rule": "G5", "metric": "cue_count", "value": len(cues), "target": "> 0", "pass": len(cues) > 0, "strict_only": False},
        {"rule": "F6", "metric": "cues_outside_y_1250_1400", "value": out_of_band, "target": "0", "pass": out_of_band == 0, "strict_only": False},
        {"rule": "G5", "metric": "cues_over_2_words", "value": too_many_words, "target": "0", "pass": too_many_words == 0, "strict_only": False},
        {"rule": "G5", "metric": "cues_overflow_chars_gt_22", "value": long_text, "target": "0", "pass": long_text == 0, "strict_only": False},
        {"rule": "G5", "metric": "overlapping_cues", "value": overlaps, "target": "0", "pass": overlaps == 0, "strict_only": False},
    ]
    if max_sync_ms is not None:
        checks.append({"rule": "G5", "metric": "max_word_sync_drift_ms", "value": max_sync_ms, "target": "<= 80 ms", "pass": max_sync_ms <= 80.0, "strict_only": False})

    return {"domain": "captions", "captions": ass_path, "checks": checks, "pass": all(c["pass"] for c in checks)}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("captions")
    ap.add_argument("--words")
    ap.add_argument("--out")
    a = ap.parse_args()
    res = run_captions_qa(a.captions, a.words)
    if a.out:
        open(a.out, "w", encoding="utf-8").write(json.dumps(res, indent=2))
    print(json.dumps(res, indent=2))
    sys.exit(0 if res["pass"] else 1)
