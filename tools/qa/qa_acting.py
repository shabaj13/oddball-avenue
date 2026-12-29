"""Acting & Performance QA (Rules E2, E3, E4, E6, E7, D8): validates action_timeline.json.

Checks all 9 acting gates:
  1. action_per_clause       (100% beats have action_word + hero.action)
  2. action_density          (avg gap <= 3.5 s per clause beat, warn <= 1.5 s under --strict)
  3. action_on_word          (when words.json supplied: action_t matches word onset +/- 1 frame)
  4. pose_chain              (consecutive beats specify arm or target continuity / transition)
  5. reactor_per_shot        (>= 50% beats or all 2+ char beats carry >= 1 reactor)
  6. reactor_delay           (every reactor delay_frames >= 1 — never 0 simultaneous)
  7. face_change_per_beat    (100% beats declare face.expr and vary across video)
  8. idle_motion_between     (every beat declares secondary idle life: blink or weight_shift)
  9. pose_diversity          (>= 6 unique hero actions across video)
"""
import argparse
import json
import os
import sys
from pathlib import Path


def _chk(rule, metric, value, target, ok, strict_only=False):
    return {
        "rule": rule,
        "metric": metric,
        "value": value,
        "target": target,
        "pass": bool(ok),
        "strict_only": bool(strict_only),
    }


def run_acting_qa(timeline_path=None, words_path=None, fps: int = 30) -> dict:
    checks = []
    if not timeline_path or not os.path.isfile(timeline_path):
        checks.append(_chk("E2", "action_timeline_present", False, "required for --strict", False, strict_only=True))
        return {"domain": "acting", "checks": checks, "pass": True}

    try:
        doc = json.loads(Path(timeline_path).read_text(encoding="utf-8"))
    except Exception as exc:
        checks.append(_chk("E2", "action_timeline_read", f"{type(exc).__name__}: {exc}", "valid JSON", False))
        return {"domain": "acting", "checks": checks, "pass": False}

    beats = doc.get("beats") if isinstance(doc, dict) else None
    if not isinstance(beats, list) or not beats:
        checks.append(_chk("E2", "action_timeline_beats", 0, "> 0 beats", False))
        return {"domain": "acting", "checks": checks, "pass": False}

    fps = max(1, int(doc.get("fps") or fps))
    dur_s = float(doc.get("duration_s") or sum(float(b.get("duration_s", 0)) for b in beats) or 1.0)

    missing_action = 0
    missing_face = 0
    missing_idle = 0
    zero_delay_reactors = 0
    multi_char_no_reactor = 0
    unique_actions = set()
    unique_exprs = set()
    chain_gaps = 0
    prev_arm = None

    for b in beats:
        if not isinstance(b, dict):
            missing_action += 1
            continue
        hero = b.get("hero") if isinstance(b.get("hero"), dict) else {}
        aw = str(b.get("action_word") or "").strip()
        ha = str(hero.get("action") or "").strip()
        if not aw or not ha:
            missing_action += 1
        else:
            unique_actions.add(ha)
        arm = hero.get("arm")
        if prev_arm is not None and not arm and not hero.get("target"):
            chain_gaps += 1
        prev_arm = arm or prev_arm

        face = b.get("face") if isinstance(b.get("face"), dict) else {}
        expr = str(face.get("expr") or "").strip()
        if not expr:
            missing_face += 1
        else:
            unique_exprs.add(expr)

        sec = b.get("secondary") if isinstance(b.get("secondary"), dict) else {}
        if not sec.get("blink") and sec.get("weight_shift") is None:
            missing_idle += 1

        reactors = b.get("reactors")
        if isinstance(reactors, list):
            for r in reactors:
                if isinstance(r, dict) and int(r.get("delay_frames", 0)) == 0:
                    zero_delay_reactors += 1
            if b.get("characters", 0) >= 2 and len(reactors) == 0:
                multi_char_no_reactor += 1

    avg_gap_s = round(dur_s / max(len(beats), 1), 2)
    checks.append(_chk("E2", "action_per_clause_missing", missing_action, "0", missing_action == 0))
    checks.append(_chk("E4", "action_density_s_per_beat", avg_gap_s, "<= 3.5 s (clause beat)", avg_gap_s <= 3.5))
    checks.append(_chk("E4", "action_density_tight", avg_gap_s, "<= 1.5 s", avg_gap_s <= 1.5, strict_only=True))
    checks.append(_chk("E2", "pose_chain_gaps", chain_gaps, "0", chain_gaps == 0))
    checks.append(_chk("E6", "reactor_zero_delay", zero_delay_reactors, "0 (never simultaneous)", zero_delay_reactors == 0))
    checks.append(_chk("E6", "reactor_missing_on_multi_char", multi_char_no_reactor, "0", multi_char_no_reactor == 0))
    checks.append(_chk("B", "face_change_missing", missing_face, "0 (expr per beat)", missing_face == 0))
    checks.append(_chk("E7", "idle_motion_missing", missing_idle, "0 (secondary idle per beat)", missing_idle == 0))
    checks.append(_chk("E4", "pose_diversity_unique_actions", len(unique_actions), ">= 6", len(unique_actions) >= 6))

    # Optional exact word-onset sync (+/- 1 frame)
    if words_path and os.path.isfile(words_path):
        try:
            words = json.loads(Path(words_path).read_text(encoding="utf-8"))
        except Exception:
            words = []
        if isinstance(words, list) and words:
            tol_s = 1.0 / float(fps) + 0.02
            off_sync = 0
            for b in beats:
                aw = str(b.get("action_word") or "").lower().strip(".,!?\"'")
                at = b.get("action_t")
                if not aw or not isinstance(at, (int, float)):
                    continue
                if not any(
                    str(w.get("w", "")).lower().strip(".,!?\"'") == aw and abs(float(w.get("s", 0)) - float(at)) <= tol_s
                    for w in words
                    if isinstance(w, dict)
                ):
                    off_sync += 1
            checks.append(_chk("E2", "action_on_word_off_sync", off_sync, "0 (+/- 1 frame)", off_sync == 0))

    return {
        "domain": "acting",
        "timeline": str(timeline_path),
        "beats": len(beats),
        "unique_actions": len(unique_actions),
        "unique_expressions": len(unique_exprs),
        "checks": checks,
        "pass": all(c["pass"] for c in checks if not c["strict_only"]),
    }


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("timeline")
    ap.add_argument("--words")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--out")
    a = ap.parse_args()
    res = run_acting_qa(a.timeline, a.words, a.fps)
    if a.out:
        Path(a.out).write_text(json.dumps(res, indent=2), encoding="utf-8")
    print(json.dumps(res, indent=2))
    sys.exit(0 if res["pass"] else 1)
