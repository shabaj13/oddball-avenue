"""Script QA (Rules B1, B2, B4, B5, B6, B10): checks word count, max words/line,
banned phrases regex, homograph warnings, quoted mock length, and TTS punctuation."""
import argparse, json, re, sys

BANNED_PATTERNS = [
    r"\bin this video\b",
    r"\blet'?s dive in\b",
    r"\bmind[- ]blowing\b",
    r"\byou won'?t believe\b",
    r"\bpart\s*2\b",
    r"\blike and subscribe\b",
    r"\bcomment below\b",
    r"\bfollow for more\b",
    r"\bhere'?s the kicker\b",
    r"\bsubscribe\b",
]
HOMOGRAPHS = {"lead", "wind", "read", "live", "tear", "bass", "bow", "minute", "close", "does"}
# Common past-tense narrative verbs outside quotes (Rule B8 present-tense check)
PAST_TENSE_VERBS = {
    "stole", "was", "were", "hid", "strolled", "jammed", "bumped", "twisted",
    "swung", "stared", "assumed", "borrowed", "kept", "vanished", "walked",
    "pulled", "opened", "laughed", "grabbed", "found", "slipped", "waved",
    "stripped", "saw", "went", "took", "came", "made", "gave", "ran",
}

def run_script_qa(script_path: str) -> dict:
    txt = open(script_path, encoding="utf-8").read().strip()
    lines = [ln.strip() for ln in txt.splitlines() if ln.strip()]
    words = re.findall(r"[A-Za-z0-9$%'’.-]+", txt)
    word_count = len(words)

    banned_hits = []
    for pat in BANNED_PATTERNS:
        if re.search(pat, txt, re.I):
            banned_hits.append(pat)

    long_lines = [(i + 1, len(ln.split())) for i, ln in enumerate(lines) if len(ln.split()) > 18]
    bad_punct = sum(1 for ln in lines if re.search(r"[();]|—|--", ln))
    quotes = re.findall(r'"([^"]+)"|“([^”]+)”', txt)
    long_quotes = [q[0] or q[1] for q in quotes if len((q[0] or q[1]).split()) > 8]

    homo_found = sorted({w.lower().strip(".,!?'\"") for w in words if w.lower().strip(".,!?'\"") in HOMOGRAPHS})
    # Check narration outside quoted dialogue for past-tense verbs (Rule B8)
    unquoted_txt = re.sub(r'"[^"]*"|“[^”]*”', " ", txt)
    past_found = sorted({
        tok.lower()
        for tok in re.findall(r"[A-Za-z']+", unquoted_txt)
        if tok.lower() in PAST_TENSE_VERBS
    })
    hook_words = len(lines[0].split()) if lines else 0

    checks = [
        {"rule": "B1", "metric": "word_count", "value": word_count, "target": "150-240", "pass": 140 <= word_count <= 250, "strict_only": False},
        {"rule": "B1", "metric": "word_count_tight", "value": word_count, "target": "150-240", "pass": 150 <= word_count <= 240, "strict_only": True},
        {"rule": "B2", "metric": "hook_line_words", "value": hook_words, "target": "9-14", "pass": 9 <= hook_words <= 14, "strict_only": False},
        {"rule": "B5", "metric": "banned_phrase_hits", "value": len(banned_hits), "target": "0", "pass": len(banned_hits) == 0, "strict_only": False},
        {"rule": "B6", "metric": "lines_over_18_words", "value": len(long_lines), "target": "0", "pass": len(long_lines) == 0, "strict_only": False},
        {"rule": "B6", "metric": "lines_with_bad_tts_punct", "value": bad_punct, "target": "0", "pass": bad_punct == 0, "strict_only": False},
        {"rule": "B6", "metric": "homographs_to_verify", "value": len(homo_found), "target": "0 (found: " + ",".join(homo_found) + ")" if homo_found else "0", "pass": len(homo_found) == 0, "strict_only": True},
        {"rule": "B8", "metric": "past_tense_verbs_found", "value": len(past_found), "target": "0 (found: " + ",".join(past_found) + ")" if past_found else "0", "pass": len(past_found) == 0, "strict_only": True},
        {"rule": "B4", "metric": "quoted_jokes_over_8_words", "value": len(long_quotes), "target": "0", "pass": len(long_quotes) == 0, "strict_only": False},
    ]
    return {"domain": "script", "script": script_path, "checks": checks, "pass": all(c["pass"] for c in checks if not c["strict_only"])}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--out")
    a = ap.parse_args()
    res = run_script_qa(a.script)
    if a.out:
        open(a.out, "w", encoding="utf-8").write(json.dumps(res, indent=2))
    print(json.dumps(res, indent=2))
    sys.exit(0 if res["pass"] else 1)
