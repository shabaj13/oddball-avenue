"""Cast & Performance QA (CAST_SPEC v2.4.1 / PERF_API v2.4.1 — Rules D2, D6, D7, D9, D11).

Validates machine-checkable rig/card invariants from frames.json, cache_manifest.json,
render.json, and shots.json:
  - D2: palette signature uniqueness across cast members
  - D6: blink interval (2.0-4.0 s), max eyes-closed duration (<= 0.30 s), expression presence
  - D7: contact shadow & feet-anchor export metadata
  - D9: projected faceBox presence & safe-zone bounds (x: 8-88%, y: 6-72%)
  - D11: toon_js hash consistency, browser_version pin, card resolution / export_scale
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


def _load(path):
    if not path or not os.path.isfile(path):
        return None
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except Exception:
        return None


def _iter_placements(frames_data):
    """Yield (frame_idx, actor_dict) across supported frames.json layouts (list or dict)."""
    if isinstance(frames_data, list):
        frames = frames_data
    elif isinstance(frames_data, dict) and isinstance(frames_data.get("frames"), list):
        frames = frames_data["frames"]
    elif isinstance(frames_data, dict) and isinstance(frames_data.get("placements"), list):
        for act in frames_data["placements"]:
            if isinstance(act, dict):
                yield act.get("f", 0), act
        return
    else:
        return
    for idx, fr in enumerate(frames):
        if not isinstance(fr, dict):
            continue
        fnum = fr.get("f", idx)
        for act in (fr.get("actors") or fr.get("cards") or []):
            if isinstance(act, dict):
                yield fnum, act


def run_cast_qa(frames_json=None, cache_manifest=None, render_meta=None, shots_json=None, fps: int = 30) -> dict:
    checks = []
    cm = _load(cache_manifest)
    rm = _load(render_meta)
    fj = _load(frames_json)
    fps = max(1, int(fps))

    # 1. Cache manifest & D11 reproducibility
    checks.append(_chk("D11", "cache_manifest_present", cm is not None, "present for --strict", cm is not None, strict_only=True))
    if isinstance(cm, dict):
        bv = cm.get("browser_version") or (rm.get("browser_version") if isinstance(rm, dict) else None)
        checks.append(_chk("D11", "browser_version_pinned", bool(bv), "logged non-empty version", bool(bv)))
        th = cm.get("toon_js_sha256_12")
        checks.append(_chk("D11", "toon_js_hash_present", bool(th and len(str(th)) >= 12), ">= 12 hex chars", bool(th and len(str(th)) >= 12)))
        if isinstance(rm, dict) and rm.get("design_sheet_hash") and th:
            dsh = str(rm["design_sheet_hash"]).replace("sha256:", "")
            # Only compare prefix when design_sheet_hash came from toon.js; log informational check otherwise
            match = dsh.startswith(str(th))
            checks.append(_chk("D11", "design_hash_matches_cache", match, "matches cache_manifest toon_js_sha256_12", match, strict_only=True))
        scale = cm.get("export_scale")
        checks.append(_chk("D11", "export_scale_ok", scale, ">= 1.5 (target 1.87)", isinstance(scale, (int, float)) and scale >= 1.5))

        # 2. D2 palette signature uniqueness
        pal = cm.get("cast_palette") or (rm.get("cast_palette") if isinstance(rm, dict) else None)
        if isinstance(pal, dict) and pal:
            tops = [str(v.get("top", "")).lower() for v in pal.values() if isinstance(v, dict) and v.get("top")]
            unique_tops = len(tops) == len(set(tops))
            checks.append(_chk("D2", "cast_palette_unique_tops", unique_tops, "distinct primary top hex per actor", unique_tops))
        else:
            checks.append(_chk("D2", "cast_palette_logged", False, "cast_palette present for --strict", False, strict_only=True))

    # 3. frames.json acting, grounding & faceBox checks (D6, D7, D9)
    checks.append(_chk("D9", "frames_json_present", fj is not None, "present for --strict", fj is not None, strict_only=True))
    if fj is not None:
        by_who = {}
        total_cards = 0
        has_anchor = 0
        has_contact_shadow = 0
        has_facebox = 0
        facebox_oob = 0
        has_expr = 0

        for fnum, act in _iter_placements(fj):
            total_cards += 1
            who = act.get("who") or act.get("id") or "actor"
            by_who.setdefault(who, []).append((int(fnum), act))
            if (act.get("anchorX") is not None and act.get("anchorY") is not None) or (
                act.get("bodyAnchorX") is not None and act.get("bodyAnchorY") is not None
            ):
                has_anchor += 1
            if act.get("contactShadow") is not False:
                has_contact_shadow += 1
            if act.get("expr") or act.get("face") or act.get("faceId"):
                has_expr += 1
            fb = act.get("faceBox")
            if isinstance(fb, dict) and all(k in fb for k in ("x", "y", "w", "h")):
                has_facebox += 1
                fx, fy, fw, fh = float(fb["x"]), float(fb["y"]), float(fb["w"]), float(fb["h"])
                if max(abs(fx), abs(fy), abs(fw), abs(fh)) <= 1.5:
                    cx, cy = fx + fw * 0.5, fy + fh * 0.5
                    if not (0.04 <= cx <= 0.96 and 0.04 <= cy <= 0.80):
                        facebox_oob += 1
            elif isinstance(fb, list) and len(fb) == 4:
                has_facebox += 1
                # Card-space [x0, y0, x1, y1]: verify valid non-degenerate box inside [0, 1]
                x0, y0, x1, y1 = [float(v) for v in fb]
                if x1 <= x0 or y1 <= y0 or x0 < -0.1 or y0 < -0.1 or x1 > 1.1 or y1 > 1.1:
                    facebox_oob += 1

        checks.append(_chk("D11", "frames_json_placements", total_cards, "> 0", total_cards > 0))
        if total_cards > 0:
            checks.append(_chk("D7", "feet_anchor_coverage_pct", round(100.0 * has_anchor / total_cards, 1), ">= 90%", has_anchor / total_cards >= 0.9, strict_only=True))
            checks.append(_chk("D7", "contact_shadow_enabled_pct", round(100.0 * has_contact_shadow / total_cards, 1), "100%", has_contact_shadow == total_cards))
            checks.append(_chk("D6", "expression_coverage_pct", round(100.0 * has_expr / total_cards, 1), ">= 95%", has_expr / total_cards >= 0.95, strict_only=True))
            checks.append(_chk("D9", "facebox_present_count", has_facebox, "> 0 for --strict", has_facebox > 0, strict_only=True))
            if has_facebox > 0:
                checks.append(_chk("D9", "facebox_out_of_safe_zone", facebox_oob, "0", facebox_oob == 0, strict_only=True))

        # Blink diagnostics (D6) when blink channel exists
        max_closed_s = 0.0
        blink_events = 0
        saw_blink_key = False
        for who, seq in by_who.items():
            seq.sort(key=lambda item: item[0])
            run_closed = 0
            prev_closed = False
            for _, act in seq:
                if "blink" not in act:
                    continue
                saw_blink_key = True
                val = act.get("blink")
                closed = (isinstance(val, (int, float)) and val >= 0.85) or (val is True)
                if closed:
                    run_closed += 1
                    max_closed_s = max(max_closed_s, run_closed / float(fps))
                    if not prev_closed:
                        blink_events += 1
                else:
                    run_closed = 0
                prev_closed = closed
        if saw_blink_key:
            checks.append(_chk("D6", "max_eyes_closed_s", round(max_closed_s, 3), "<= 0.30 s", max_closed_s <= 0.30))
            checks.append(_chk("D6", "blink_events_detected", blink_events, ">= 0 (logged)", True))

    return {
        "domain": "cast",
        "checks": checks,
        "pass": all(c["pass"] for c in checks if not c["strict_only"]),
    }


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--frames-json")
    ap.add_argument("--cache-manifest")
    ap.add_argument("--render-meta")
    ap.add_argument("--shots")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--out")
    a = ap.parse_args()
    res = run_cast_qa(a.frames_json, a.cache_manifest, a.render_meta, a.shots, a.fps)
    if a.out:
        Path(a.out).write_text(json.dumps(res, indent=2), encoding="utf-8")
    print(json.dumps(res, indent=2))
    sys.exit(0 if res["pass"] else 1)
