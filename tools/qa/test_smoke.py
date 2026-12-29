"""Automated smoke tests for Oddball Avenue QA gate, manifests, format checks & cache consistency."""
import json
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT / "tools" / "qa"))
import qa_gate  # noqa: E402


def assert_true(cond, msg):
    if not cond:
        raise AssertionError(f"SMOKE FAIL: {msg}")


def test_rules_version():
    assert_true(qa_gate.RULES_VERSION == "2.4.1", f"expected 2.4.1, got {qa_gate.RULES_VERSION}")
    assert_true(qa_gate.DEFAULT_MOTION_QA.is_file(), f"missing bundled motion script: {qa_gate.DEFAULT_MOTION_QA}")
    print("PASS test_rules_version")


def test_missing_motion_script_fails():
    res = qa_gate.check_motion("dummy.mp4", str(ROOT / "tools" / "qa" / "does_not_exist.py"))
    assert_true(res["pass"] is False, "missing motion script must FAIL, never silently skip")
    print("PASS test_missing_motion_script_fails")


def test_malformed_manifests_rejected():
    with tempfile.TemporaryDirectory() as td:
        bad = Path(td) / "bad.json"
        bad.write_text("{not valid json", encoding="utf-8")
        res = qa_gate.check_manifests(str(bad), str(bad), str(bad), str(bad), strict=True)
        assert_true(res["pass"] is False, "malformed JSON manifests must FAIL")
        assert_true(any(not c["pass"] for c in res["checks"]), "expected failing checks for malformed JSON")
    print("PASS test_malformed_manifests_rejected")


def test_strict_rejects_missing_inputs():
    res = qa_gate.check_required_inputs("missing.mp4", None, None, None, strict=True)
    assert_true(res["pass"] is False, "strict mode must FAIL when required inputs are missing")
    print("PASS test_strict_rejects_missing_inputs")


def test_format_check_detects_mono_and_missing_tags():
    v2 = ROOT / "episodes" / "OA_Ep7_MonaLisaHeist_RicksKit_Blender_V2_9x16.mp4"
    if v2.is_file():
        res = qa_gate.check_format(str(v2), 30)
        ch = next((c for c in res["checks"] if c["metric"] == "audio_channels"), None)
        assert_true(ch is not None and ch["pass"] is False, "Ep7 V2 mono audio must fail audio_channels check")
    v24 = ROOT / "episodes" / "OA_Test3s_HurdleRace_V241_9x16.mp4"
    if v24.is_file():
        res = qa_gate.check_format(str(v24), 30)
        assert_true(res["pass"] is True, f"HurdleRace V241 should pass format check: {res}")
    print("PASS test_format_check_detects_mono_and_missing_tags")


def test_cache_manifests_consistent():
    checked = 0
    for proj in ("test_5s_neon_street", "test_3s_busy_day", "test_3s_hurdle_race"):
        p = ROOT / proj / "blender" / "data" / "cache_manifest.json"
        if p.is_file():
            m = json.loads(p.read_text(encoding="utf-8"))
            assert_true(m["placements"] == m["frames"] * 3, f"{proj}: unexpected placement count")
            assert_true(len(m["toon_js_sha256_12"]) == 12, f"{proj}: missing toon hash")
            assert_true(bool(m["browser_version"]), f"{proj}: missing browser_version")
            checked += 1
    assert_true(checked >= 1, "expected at least 1 cache_manifest.json")
    print(f"PASS test_cache_manifests_consistent ({checked} checked)")


def test_active_project_manifests_exist():
    for proj in ("mona_lisa_ricks_kit", "test_5s_neon_street", "test_3s_busy_day", "test_3s_hurdle_race"):
        for fname in ("render.json", "shots.json", "assets.json", "sources.json"):
            p = ROOT / proj / fname
            assert_true(p.is_file(), f"missing manifest: {p}")
            json.loads(p.read_text(encoding="utf-8"))
    print("PASS test_active_project_manifests_exist")


def test_cast_camera_and_manifest_gates():
    import qa_camera
    import qa_cast

    with tempfile.TemporaryDirectory() as td:
        cam_p = Path(td) / "cam_log.json"
        cam_p.write_text(json.dumps([
            {"f": 0, "elev_deg": 5.0, "yaw_deg": 10.0, "pos": [0, 0, 5], "jump_pct": 0.4, "out_of_bounds": False},
            {"f": 1, "elev_deg": 18.0, "yaw_deg": 65.0, "pos": [0, 0, 4.9], "jump_pct": 2.5, "out_of_bounds": True},
        ]), encoding="utf-8")
        cam_res = qa_camera.run_camera_qa(str(cam_p), fps=30)
        assert_true(cam_res["pass"] is False, "qa_camera must FAIL elevated/yaw/jump/OOB camera log")

        bad_shots = Path(td) / "shots.json"
        bad_shots.write_text(json.dumps({
            "unique_signs": ["A", "B", "C"],
            "shots": [{"id": "s1", "duration": 2.0, "characters": 3, "hero_face_pct": 5.0, "min_face_pct": 4.0, "layers": ["A", "B", "F", "G"], "visual_events": [{}, {}]}],
        }), encoding="utf-8")
        bad_render = Path(td) / "render.json"
        bad_render.write_text(json.dumps({"luma_override": {"enabled": True, "min_mean_luma": 0.28, "reason": ""}}), encoding="utf-8")
        m_res = qa_gate.check_manifests(str(bad_shots), str(bad_render), None, None, strict=False)
        metrics = {c["metric"]: c["pass"] for c in m_res["checks"]}
        assert_true(metrics.get("shots_hero_face_under_8pct") is False, "hero_face_pct < 8% must FAIL")
        assert_true(metrics.get("shots_min_face_under_6pct") is False, "min_face_pct < 6% must FAIL")
        assert_true(metrics.get("luma_override.reason_present") is False, "empty luma_override.reason must FAIL")

        cm_p = Path(td) / "cache_manifest.json"
        cm_p.write_text(json.dumps({
            "browser_version": "159.0",
            "toon_js_sha256_12": "abcdef123456",
            "export_scale": 1.87,
            "cast_palette": {"a": {"top": "#112233"}, "b": {"top": "#112233"}},
        }), encoding="utf-8")
        c_res = qa_cast.run_cast_qa(cache_manifest=str(cm_p))
        assert_true(c_res["pass"] is False, "duplicate cast top palette must FAIL D2")
    print("PASS test_cast_camera_and_manifest_gates")


if __name__ == "__main__":
    test_rules_version()
    test_missing_motion_script_fails()
    test_malformed_manifests_rejected()
    test_strict_rejects_missing_inputs()
    test_format_check_detects_mono_and_missing_tags()
    test_cache_manifests_consistent()
    test_active_project_manifests_exist()
    test_cast_camera_and_manifest_gates()
    print("ALL SMOKE TESTS PASSED!")
