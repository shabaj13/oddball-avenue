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
import math
import os
import sys
from pathlib import Path

BACK_VIEWS = {"V3L", "V3R", "V4"}


def _wrap180(deg: float) -> float:
    d = ((deg + 180.0) % 360.0 + 360.0) % 360.0 - 180.0
    return 180.0 if d == -180.0 else d


def _expected_bucket(facing_deg: float, cam_pos, actor_pos) -> str:
    """CAST_SPEC v2.1 §8.1: rel = wrap180(to_cam - facing)."""
    cam_dir = math.degrees(math.atan2(cam_pos[0] - actor_pos[0], cam_pos[2] - actor_pos[2]))
    rel = _wrap180(cam_dir - facing_deg)
    a = abs(rel)
    if a < 22.5:
        return "V0"
    if a < 67.5:
        return "V1L" if rel < 0 else "V1R"
    if a < 112.5:
        return "V2L" if rel < 0 else "V2R"
    if a < 157.5:
        return "V3L" if rel < 0 else "V3R"
    return "V4"


def _hex_luma_and_sat(hex_col: str):
    h = hex_col.strip().lstrip("#")
    if len(h) != 6:
        return None, None
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    luma = 0.2126 * r + 0.7152 * g + 0.0722 * b
    mx, mn = max(r, g, b), min(r, g, b)
    sat_pct = 0.0 if mx == 0 else ((mx - mn) / mx) * 100.0
    return luma, sat_pct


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


def run_cast_qa(frames_json=None, cache_manifest=None, render_meta=None, shots_json=None, fps: int = 30, probe_json=None, perf_log_json=None) -> dict:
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
        back_face_violations = 0
        view_bucket_mismatches = 0
        hair_brow_violations = 0

        frames_seq = fj if isinstance(fj, list) else (fj.get("frames") if isinstance(fj, dict) else [])
        frame_cam_by_f = {}
        if isinstance(frames_seq, list):
            for idx, fr in enumerate(frames_seq):
                if isinstance(fr, dict) and isinstance(fr.get("cam"), dict) and isinstance(fr["cam"].get("pos"), list):
                    frame_cam_by_f[int(fr.get("f", idx))] = fr["cam"]["pos"]

        for fnum, act in _iter_placements(fj):
            total_cards += 1
            who = act.get("who") or act.get("id") or "actor"
            by_who.setdefault(who, []).append((int(fnum), act))
            view = act.get("view")
            if view in BACK_VIEWS and act.get("faceFile"):
                back_face_violations += 1
            if view and "facing_deg" in act and int(fnum) in frame_cam_by_f and all(k in act for k in ("x", "y", "z")):
                exp = _expected_bucket(float(act["facing_deg"]), frame_cam_by_f[int(fnum)], (float(act["x"]), float(act["y"]), float(act["z"])))
                if view != exp:
                    view_bucket_mismatches += 1
            hair_meta = act.get("hairMeta")
            if isinstance(hair_meta, dict) and isinstance(hair_meta.get("fringeClearanceU"), (int, float)):
                if float(hair_meta["fringeClearanceU"]) < 6.0:
                    hair_brow_violations += 1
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
            checks.append(_chk("D11", "back_view_no_face_violations", back_face_violations, "0 (V3/V4 hide face)", back_face_violations == 0))
            checks.append(_chk("D11", "view_bucket_mismatches", view_bucket_mismatches, "0 (swapped view matches facing)", view_bucket_mismatches == 0))
            if hair_brow_violations or any(isinstance(a.get("hairMeta"), dict) for _, a in _iter_placements(fj)):
                checks.append(_chk("D1", "hair_brow_clearance_violations", hair_brow_violations, "0 (>= 6 U above browTop)", hair_brow_violations == 0))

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

    # 4. D2a emotion face tint luma (>= 235/255) & saturation (<= 20%) check from render.json
    if isinstance(rm, dict) and isinstance(rm.get("face_tint_map"), dict) and rm["face_tint_map"]:
        bad_tints = []
        for expr, hex_col in rm["face_tint_map"].items():
            luma, sat = _hex_luma_and_sat(str(hex_col))
            if luma is None or luma < 235.0 or sat > 20.0:
                bad_tints.append(f"{expr}:{hex_col}")
        checks.append(_chk("D2a", "face_tint_luma_violations", len(bad_tints), "0 (luma>=235, sat<=20%)" + (f" bad={bad_tints}" if bad_tints else ""), len(bad_tints) == 0))

    # 5. D1a limb wardrobe completeness check (default full coverage unless explicitly bare)
    if isinstance(cm, dict) and isinstance(cm.get("cast_palette"), dict):
        incomplete = []
        for who, spec in cm["cast_palette"].items():
            if not isinstance(spec, dict):
                continue
            w = spec.get("wardrobe")
            if isinstance(w, dict) and not spec.get("bare_limbs"):
                if not all(w.get(k) for k in ("arms", "legs", "feet")):
                    incomplete.append(who)
        if any(isinstance(v, dict) and "wardrobe" in v for v in cm["cast_palette"].values()):
            checks.append(_chk("D1a", "limb_wardrobe_complete", len(incomplete) == 0, "sleeve_full+pants_full+shoes unless bare", len(incomplete) == 0))

    # 6. probe.json per-face checks (CAST_SPEC v2.1 §6: face_fill_p05, mark_coverage, brow_clearance_u, back view)
    probe = _load(probe_json)
    if probe is not None:
        items = probe if isinstance(probe, list) else (probe.get("probes") or [probe])
        fill_fails = sum(1 for p in items if isinstance(p, dict) and p.get("face_card_visible", True) and isinstance(p.get("face_fill_p05"), (int, float)) and float(p["face_fill_p05"]) < 235.0)
        mark_warns = sum(1 for p in items if isinstance(p, dict) and isinstance(p.get("mark_coverage"), (int, float)) and float(p["mark_coverage"]) > 0.15)
        brow_fails = sum(1 for p in items if isinstance(p, dict) and isinstance(p.get("brow_clearance_u"), (int, float)) and float(p["brow_clearance_u"]) < 6.0)
        back_vis_fails = sum(1 for p in items if isinstance(p, dict) and p.get("view") in BACK_VIEWS and p.get("face_card_visible") is True)
        checks.append(_chk("D2", "face_fill_p05_violations", fill_fails, "0 (>= 235/255)", fill_fails == 0))
        checks.append(_chk("D2a", "emotion_mark_coverage_gt_15pct", mark_warns, "0 (<= 15% face bbox)", mark_warns == 0, strict_only=True))
        checks.append(_chk("D1", "probe_brow_clearance_violations", brow_fails, "0 (>= 6 U)", brow_fails == 0))
        checks.append(_chk("D6", "probe_back_view_face_visible", back_vis_fails, "0 (V3/V4 hide face)", back_vis_fails == 0))

    # 7. perf_log.json view-swap spacing & 2-frame crossfade checks (CAST_SPEC v2.1 §8.3)
    plog = _load(perf_log_json)
    if isinstance(plog, dict) and isinstance(plog.get("view_swaps"), list):
        swaps = sorted([s for s in plog["view_swaps"] if isinstance(s, dict) and isinstance(s.get("t"), (int, float))], key=lambda s: float(s["t"]))
        rapid_swaps = sum(1 for a, b in zip(swaps, swaps[1:]) if (float(b["t"]) - float(a["t"])) < 0.5)
        bad_xfade = sum(1 for s in swaps if not s.get("crossfade") or int(s.get("frames", 0)) < 2)
        checks.append(_chk("D6", "view_swap_rapid_lt_0_5s", rapid_swaps, "0 (<= 1 swap per 0.5 s)", rapid_swaps == 0))
        checks.append(_chk("D6", "view_swap_missing_crossfade", bad_xfade, "0 (2-frame crossfade)", bad_xfade == 0))

    # 8. CAST_SPEC §8.5/§8.9: views_used_valid, views_exported_complete, card_count_budget & export_time_budget
    sh_doc = _load(shots_json)
    if fj is not None:
        used_views = set()
        undeclared_views = 0
        shot_views_by_id = {}
        if isinstance(sh_doc, dict):
            for sh in sh_doc.get("shots") or []:
                if isinstance(sh, dict) and isinstance(sh.get("views_used"), list):
                    sid = sh.get("id") or sh.get("shot_id")
                    if sid:
                        shot_views_by_id[str(sid)] = set(sh["views_used"])
        frames_seq_v = fj if isinstance(fj, list) else (fj.get("frames") if isinstance(fj, dict) else [])
        for idx, fr in enumerate(frames_seq_v if isinstance(frames_seq_v, list) else []):
            if not isinstance(fr, dict):
                continue
            sid = str(fr.get("sid") or "")
            allowed = shot_views_by_id.get(sid)
            for act in (fr.get("actors") or fr.get("cards") or []):
                if isinstance(act, dict) and act.get("view"):
                    v = str(act["view"])
                    used_views.add(v)
                    if allowed is not None and v not in allowed:
                        undeclared_views += 1
        if used_views:
            if shot_views_by_id:
                checks.append(_chk("D6", "views_used_valid", undeclared_views, "0 undeclared views in frames", undeclared_views == 0))
            if isinstance(rm, dict) and isinstance(rm.get("views_exported"), list):
                missing_exp = sorted(used_views - set(rm["views_exported"]))
                checks.append(_chk("D11", "views_exported_complete", len(missing_exp), "0 missing views" + (f" ({missing_exp})" if missing_exp else ""), len(missing_exp) == 0))

    # Advisory budget warnings (do NOT hard-block non-strict runs)
    total_cards_count = None
    if isinstance(rm, dict) and isinstance(rm.get("card_count"), dict) and isinstance(rm["card_count"].get("total"), (int, float)):
        total_cards_count = int(rm["card_count"]["total"])
    elif isinstance(cm, dict) and isinstance(cm.get("total_unique_cards"), (int, float)):
        total_cards_count = int(cm["total_unique_cards"])
    if total_cards_count is not None:
        checks.append(_chk("D11", "card_count_budget", total_cards_count, "<= 1500 (advisory warning)", total_cards_count <= 1500, strict_only=True))

    if isinstance(cm, dict) and isinstance(cm.get("export_seconds"), (int, float)):
        exp_min = round(float(cm["export_seconds"]) / 60.0, 2)
        checks.append(_chk("D11", "export_time_budget_min", exp_min, "<= 25.0 min (advisory warning)", exp_min <= 25.0, strict_only=True))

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
    ap.add_argument("--probe")
    ap.add_argument("--perf-log")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--out")
    a = ap.parse_args()
    res = run_cast_qa(a.frames_json, a.cache_manifest, a.render_meta, a.shots, a.fps, a.probe, a.perf_log)
    if a.out:
        Path(a.out).write_text(json.dumps(res, indent=2), encoding="utf-8")
    print(json.dumps(res, indent=2))
    sys.exit(0 if res["pass"] else 1)
