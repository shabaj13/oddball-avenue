"""Known-bad fixture test suite for Oddball Avenue QA gates (Tier 1).

Proves every QA script fails on the exact expected rule ID when fed a bad input,
so a silent gate bug can never masquerade as a passing video.
Run: python tools/qa/test_gate_fixtures.py
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
QA_DIR = ROOT / "tools" / "qa"
sys.path.insert(0, str(QA_DIR))

import qa_acting  # noqa: E402
import qa_camera  # noqa: E402
import qa_cast  # noqa: E402
import qa_gate  # noqa: E402
import qa_script  # noqa: E402
import qa_timing  # noqa: E402


def _assert(cond, msg):
    if not cond:
        raise AssertionError(f"FIXTURE FAIL: {msg}")


def _failing_rules(res):
    return {c["rule"] for c in res.get("checks", []) if not c.get("pass")}


def _failing_metrics(res):
    return {c["metric"] for c in res.get("checks", []) if not c.get("pass")}


def test_fixture_107_word_script_fails_b1_b2():
    ep7_script = ROOT / "mona_lisa_ricks_kit" / "work" / "script_check.txt"
    _assert(ep7_script.is_file(), "expected Ep7 107-word script_check.txt fixture")
    res = qa_script.run_script_qa(str(ep7_script))
    _assert(res["pass"] is False, "107-word script must FAIL qa_script")
    _assert({"B1", "B2"}.issubset(_failing_rules(res)), f"expected B1 & B2 fails, got {_failing_rules(res)}")
    _assert({"word_count", "hook_line_words", "past_tense_verbs_found"}.issubset(_failing_metrics(res)), f"got {_failing_metrics(res)}")
    print("PASS test_fixture_107_word_script_fails_b1_b2")


def test_fixture_slow_timing_and_late_hook_fail_b1_b2():
    words = ROOT / "mona_lisa_ricks_kit" / "work" / "words.json"
    _assert(words.is_file(), "expected Ep7 words.json fixture")
    res = qa_timing.run_timing_qa(str(words), twist_sec=28.5)
    _assert(res["pass"] is False, "slow Ep7 timing must FAIL qa_timing")
    _assert({"speech_pace_wps", "hook_end_s"}.issubset(_failing_metrics(res)), f"got {_failing_metrics(res)}")
    print("PASS test_fixture_slow_timing_and_late_hook_fail_b1_b2")


def test_fixture_10s_static_video_fails_motion_json():
    """Generates a tiny synthetic 10s static video and confirms qa_motion.py --json fails F2 & E5."""
    with tempfile.TemporaryDirectory() as td:
        vid = Path(td) / "static_10s.mp4"
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y",
                "-f", "lavfi", "-i", "color=c=0x224466:s=180x320:r=15:d=10",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", str(vid),
            ],
            check=True,
        )
        proc = subprocess.run(
            [sys.executable, str(QA_DIR / "motion" / "qa_motion.py"), str(vid), "--fps", "15", "--json"],
            capture_output=True, text=True, check=False,
        )
        _assert(proc.returncode != 0, "static 10s clip must exit non-zero")
        payload = json.loads(proc.stdout)
        _assert(payload["pass"] is False, "static 10s clip must FAIL qa_motion JSON")
        _assert({"E5", "F2"}.issubset(_failing_rules(payload)), f"expected E5 & F2 fails, got {_failing_rules(payload)}")
        _assert("composition change every s" in _failing_metrics(payload), f"got {_failing_metrics(payload)}")
    print("PASS test_fixture_10s_static_video_fails_motion_json")


def test_fixture_cropped_face_and_cast_bugs_fail():
    with tempfile.TemporaryDirectory() as td:
        fj = Path(td) / "frames.json"
        fj.write_text(json.dumps([
            {
                "f": 0,
                "actors": [
                    {"who": "sam", "anchorX": 0.5, "anchorY": 1.0, "contactShadow": False, "blink": 1.0, "faceBox": {"x": 0.92, "y": 0.85, "w": 0.15, "h": 0.15}},
                ],
            },
            # 12 frames = 0.40 s at 30 fps (> 0.30 s blink limit!)
            *[
                {
                    "f": i,
                    "actors": [
                        {"who": "sam", "anchorX": 0.5, "anchorY": 1.0, "contactShadow": True, "blink": 1.0, "expr": "neutral", "faceBox": {"x": 0.3, "y": 0.2, "w": 0.2, "h": 0.2}},
                    ],
                }
                for i in range(1, 13)
            ],
        ]), encoding="utf-8")
        cm = Path(td) / "cache_manifest.json"
        cm.write_text(json.dumps({
            "browser_version": "159.0",
            "toon_js_sha256_12": "0123456789ab",
            "export_scale": 1.87,
            "cast_palette": {"a": {"top": "#ff0000"}, "b": {"top": "#ff0000"}},
        }), encoding="utf-8")
        res = qa_cast.run_cast_qa(frames_json=str(fj), cache_manifest=str(cm), fps=30)
        _assert(res["pass"] is False, "bad cast fixture must FAIL qa_cast")
        m = _failing_metrics(res)
        _assert("cast_palette_unique_tops" in m, f"expected duplicate palette fail, got {m}")
        _assert("contact_shadow_enabled_pct" in m, f"expected contact shadow fail, got {m}")
        _assert("max_eyes_closed_s" in m, f"expected blink >0.3s fail, got {m}")
        _assert("facebox_out_of_safe_zone" in m, f"expected cropped/OOB faceBox fail, got {m}")
    print("PASS test_fixture_cropped_face_and_cast_bugs_fail")


def test_fixture_bad_camera_log_fails_all_rules():
    with tempfile.TemporaryDirectory() as td:
        cl = Path(td) / "cam_log.json"
        cl.write_text(json.dumps([
            {"f": 0, "elev_deg": 20.0, "yaw_deg": 75.0, "pos": [0, 0, 5], "jump_pct": 3.5, "out_of_bounds": True, "whip": True},
            {"f": 1, "elev_deg": 5.0, "yaw_deg": 10.0, "pos": [0, 0, 4], "jump_pct": 0.2, "out_of_bounds": False, "whip": True},
            {"f": 2, "elev_deg": 5.0, "yaw_deg": 10.0, "pos": [0, 0, 5], "jump_pct": 0.2, "out_of_bounds": False},
            {"f": 3, "elev_deg": 5.0, "yaw_deg": 10.0, "pos": [0, 0, 4], "jump_pct": 0.2, "out_of_bounds": False},
        ]), encoding="utf-8")
        res = qa_camera.run_camera_qa(str(cl), fps=30)
        _assert(res["pass"] is False, "bad cam_log must FAIL qa_camera")
        rules = _failing_rules(res)
        for r in ("D7", "D10", "F4", "F5", "F9", "I4"):
            _assert(r in rules, f"expected rule {r} to fail, got {rules}")
    print("PASS test_fixture_bad_camera_log_fails_all_rules")


def test_fixture_manifest_face_size_and_luma_override():
    with tempfile.TemporaryDirectory() as td:
        sh = Path(td) / "shots.json"
        sh.write_text(json.dumps({
            "unique_signs": ["ONE"],
            "shots": [
                {"id": "s1", "duration": 4.0, "characters": 1, "hero_face_pct": 5.0, "min_face_pct": 4.0, "layers": ["B"], "visual_events": [{}]},
            ],
        }), encoding="utf-8")
        rm = Path(td) / "render.json"
        rm.write_text(json.dumps({
            "luma_override": {"enabled": True, "min_mean_luma": 0.12, "reason": ""},
        }), encoding="utf-8")
        res = qa_gate.check_manifests(str(sh), str(rm), None, None, strict=True)
        m = _failing_metrics(res)
        for expect in (
            "shots_hero_face_under_8pct",
            "shots_min_face_under_6pct",
            "shots_3plus_chars_pct",
            "shots_missing_mandatory_layers",
            "shots_under_2_events",
            "unique_signs",
            "luma_override.reason_present",
            "luma_override.min_mean_luma_floor",
        ):
            _assert(expect in m, f"expected {expect} to fail, got {m}")
    print("PASS test_fixture_manifest_face_size_and_luma_override")


def test_fixture_mono_ep7_v2_fails_format():
    v2 = ROOT / "episodes" / "OA_Ep7_MonaLisaHeist_RicksKit_Blender_V2_9x16.mp4"
    if not v2.is_file():
        print("SKIP test_fixture_mono_ep7_v2_fails_format (local V2 MP4 not present)")
        return
    res = qa_gate.check_format(str(v2), 30)
    _assert(res["pass"] is False, "mono Ep7 V2 must FAIL format check")
    _assert("audio_channels" in _failing_metrics(res), f"got {_failing_metrics(res)}")
    print("PASS test_fixture_mono_ep7_v2_fails_format")


def test_fixture_multiview_tint_and_hair_gates():
    with tempfile.TemporaryDirectory() as td:
        fj = Path(td) / "frames.json"
        fj.write_text(json.dumps([
            {
                "f": 0,
                "sid": "s1",
                "cam": {"pos": [0, 1.5, 5]},
                "actors": [
                    {
                        "who": "sam", "x": 0, "y": 0, "z": 0,
                        "facing_deg": 0.0, "view": "V4", "faceFile": "f_bad.png",
                        "hairMeta": {"fringeClearanceU": 2.0},
                        "anchorX": 0.5, "anchorY": 1.0, "expr": "angry",
                    }
                ],
            }
        ]), encoding="utf-8")
        sh = Path(td) / "shots.json"
        sh.write_text(json.dumps({"shots": [{"id": "s1", "views_used": ["V0"]}]}), encoding="utf-8")
        cm = Path(td) / "cache_manifest.json"
        cm.write_text(json.dumps({
            "browser_version": "159.0", "toon_js_sha256_12": "0123456789ab", "export_scale": 1.87,
            "total_unique_cards": 1800, "export_seconds": 1800.0,
            "cast_palette": {"sam": {"top": "#f2be35", "wardrobe": {"arms": "sleeve_full"}}},
        }), encoding="utf-8")
        rm = Path(td) / "render.json"
        rm.write_text(json.dumps({"face_tint_map": {"angry": "#ff0000"}, "views_exported": ["V0"]}), encoding="utf-8")
        pr = Path(td) / "probe.json"
        pr.write_text(json.dumps([
            {"char": "mia", "view": "V3R", "face_card_visible": True, "face_fill_p05": 210.0, "mark_coverage": 0.22, "brow_clearance_u": 2.0}
        ]), encoding="utf-8")
        pl = Path(td) / "perf_log.json"
        pl.write_text(json.dumps({
            "view_swaps": [
                {"t": 1.0, "from": "V0", "to": "V1R", "crossfade": True, "frames": 2},
                {"t": 1.2, "from": "V1R", "to": "V2R", "crossfade": False, "frames": 0},
            ]
        }), encoding="utf-8")
        res = qa_cast.run_cast_qa(frames_json=str(fj), cache_manifest=str(cm), render_meta=str(rm), shots_json=str(sh), fps=30, probe_json=str(pr), perf_log_json=str(pl))
        m = _failing_metrics(res)
        for expect in (
            "back_view_no_face_violations",
            "view_bucket_mismatches",
            "hair_brow_clearance_violations",
            "face_tint_luma_violations",
            "limb_wardrobe_complete",
            "face_fill_p05_violations",
            "emotion_mark_coverage_gt_15pct",
            "probe_brow_clearance_violations",
            "probe_back_view_face_visible",
            "view_swap_rapid_lt_0_5s",
            "view_swap_missing_crossfade",
            "views_used_valid",
            "views_exported_complete",
            "card_count_budget",
            "export_time_budget_min",
        ):
            _assert(expect in m, f"expected {expect} to fail, got {m}")
    print("PASS test_fixture_multiview_tint_and_hair_gates")


def test_fixture_static_acting_timeline_fails():
    with tempfile.TemporaryDirectory() as td:
        tl = Path(td) / "action_timeline.json"
        tl.write_text(json.dumps({
            "fps": 30,
            "duration_s": 45.0,
            "beats": [
                {"line": 1, "action_word": "", "hero": {"action": "stand"}, "face": {"expr": ""}, "reactors": [{"id": "g1", "delay_frames": 0}], "characters": 2, "secondary": {}},
                {"line": 2, "action_word": "x", "hero": {"action": "wave"}, "face": {"expr": "smile"}, "reactors": [], "characters": 2, "secondary": {}},
            ],
        }), encoding="utf-8")
        res = qa_acting.run_acting_qa(str(tl), fps=30)
        _assert(res["pass"] is False, "static 2-pose timeline must FAIL qa_acting")
        m = _failing_metrics(res)
        for expect in ("action_per_clause_missing", "action_density_s_per_beat", "reactor_zero_delay", "reactor_missing_on_multi_char", "face_change_missing", "idle_motion_missing", "pose_diversity_unique_actions"):
            _assert(expect in m, f"expected {expect} to fail, got {m}")
    print("PASS test_fixture_static_acting_timeline_fails")


if __name__ == "__main__":
    test_fixture_107_word_script_fails_b1_b2()
    test_fixture_slow_timing_and_late_hook_fail_b1_b2()
    test_fixture_10s_static_video_fails_motion_json()
    test_fixture_cropped_face_and_cast_bugs_fail()
    test_fixture_bad_camera_log_fails_all_rules()
    test_fixture_manifest_face_size_and_luma_override()
    test_fixture_mono_ep7_v2_fails_format()
    test_fixture_multiview_tint_and_hair_gates()
    test_fixture_static_acting_timeline_fails()
    print("ALL 9 GATE FIXTURE TESTS PASSED!")
