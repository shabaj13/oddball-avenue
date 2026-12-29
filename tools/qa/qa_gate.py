"""Unified QA Gate v2.4.1 (Rule I1): runs motion + audio + look + captions + still + script + timing + manifest checks,
writes qa_report.json, and exits non-zero on failure (--strict enforces tight targets & required manifests/inputs)."""
import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import qa_acting
import qa_audio
import qa_camera
import qa_captions
import qa_cast
import qa_look
import qa_script
import qa_still
import qa_timing

RULES_VERSION = "2.4.1"
DEFAULT_MOTION_QA = HERE / "motion" / "qa_motion.py"

PLACEHOLDER_VALUES = {"", "unknown", "uncommitted", "pending", "tbd", "todo", "n/a", "none", "null"}

I2_TEXT_FIELDS = [
    "episode_id",
    "version",
    "kit_version",
    "git_commit",
    "script_hash",
    "design_sheet_hash",
    "copycat_search_date",
    "music_track",
    "music_license",
    "music_source_url",
    "proxy_path",
    "master_path",
    "qa_report_path",
]
SOURCE_REQUIRED_FIELDS = ("claim", "source_type", "url", "access_date", "quote")


def _is_filled(value):
    """True for a real, populated text/number value; placeholders, booleans and containers do not pass."""
    if isinstance(value, str):
        text = value.strip()
        return bool(text) and text.lower() not in PLACEHOLDER_VALUES
    if _is_number(value):
        return value == value and value not in (float("inf"), float("-inf"))
    return False


def _is_number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def _to_float(value):
    """Convert numeric JSON values (not booleans) to a finite float, else None."""
    if not _is_number(value):
        return None
    try:
        out = float(value)
    except (TypeError, ValueError, OverflowError):
        return None
    if out != out or out in (float("inf"), float("-inf")):
        return None
    return out


def _load_json(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f), None
    except Exception as exc:  # missing/corrupt manifests must fail, never crash the gate
        return None, f"{type(exc).__name__}: {exc}"


def _make_check(rule, metric, value, target, ok, strict_only=False):
    return {
        "rule": rule,
        "metric": metric,
        "value": value,
        "target": target,
        "pass": bool(ok),
        "strict_only": bool(strict_only),
    }


def check_motion(video: str, motion_script: str, fps: int = 30, skip: bool = False):
    if skip:
        return {
            "domain": "motion",
            "skipped": True,
            "checks": [
                _make_check(
                    "I1",
                    "motion_qa_skipped",
                    True,
                    "motion QA must run under --strict",
                    False,
                    strict_only=True,
                )
            ],
            "pass": True,
        }
    if not motion_script or not Path(motion_script).is_file():
        return {
            "domain": "motion",
            "motion_script": str(motion_script),
            "checks": [
                _make_check(
                    "I1",
                    "motion_qa_script_present",
                    False,
                    "present (tools/qa/motion/qa_motion.py)",
                    False,
                )
            ],
            "pass": False,
        }
    try:
        proc = subprocess.run(
            [sys.executable, str(motion_script), video, "--fps", str(fps), "--json"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=900,
        )
    except Exception as exc:
        return {
            "domain": "motion",
            "motion_script": str(motion_script),
            "error": f"{type(exc).__name__}: {exc}",
            "checks": [
                _make_check(
                    "I1",
                    "motion_qa_run",
                    f"{type(exc).__name__}: {exc}",
                    "motion QA emits valid JSON",
                    False,
                )
            ],
            "pass": False,
        }

    checks = []
    stdout = (proc.stdout or "").strip()
    stderr = (proc.stderr or "").strip()
    try:
        payload = json.loads(stdout)
        if not isinstance(payload, dict) or not isinstance(payload.get("checks"), list):
            raise ValueError("missing checks[] array in qa_motion JSON output")
        checks = payload["checks"]
    except Exception as exc:
        detail = (stderr or stdout)[-400:] or str(exc)
        checks.append(
            _make_check(
                "I1",
                "motion_qa_json_contract",
                f"exit {proc.returncode}: {type(exc).__name__}: {detail}",
                "valid JSON {checks: [...]} from qa_motion.py --json",
                False,
            )
        )
    if checks and proc.returncode != 0 and all(c.get("pass") for c in checks):
        checks.append(
            _make_check(
                "I1",
                "motion_qa_exit",
                proc.returncode,
                "exit 0 when all reported motion checks pass",
                False,
            )
        )

    return {
        "domain": "motion",
        "motion_script": str(motion_script),
        "returncode": proc.returncode,
        "checks": checks,
        "pass": all(c.get("pass") for c in checks if not c.get("strict_only")),
    }


def check_required_inputs(video: str, script: str, words: str, captions: str, strict: bool):
    checks = []

    def require(path, rule, metric, strict_only):
        present = bool(path) and os.path.isfile(path)
        checks.append(
            _make_check(
                rule,
                metric,
                present,
                "present" if not strict_only else "required for --strict",
                present,
                strict_only=strict_only,
            )
        )

    require(video, "I1", "input.video_present", strict_only=False)
    require(script, "B1", "input.script_present", strict_only=True)
    require(words, "B1", "input.words_present", strict_only=True)
    require(captions, "G5", "input.captions_present", strict_only=True)
    return {
        "domain": "inputs",
        "video": video,
        "script": script,
        "words": words,
        "captions": captions,
        "checks": checks,
        "pass": all(c["pass"] for c in checks if not c["strict_only"] or strict),
    }


def check_manifests(shots_p, render_p, assets_p, sources_p, strict: bool):
    checks = []
    domain = "manifests"

    def add(rule, metric, val, target, ok, strict_only=False):
        checks.append(_make_check(rule, metric, val, target, ok, strict_only=strict_only))

    # ---------------- render.json (I2, C1, J4, C10) ----------------
    if not render_p or not os.path.isfile(render_p):
        add("I2", "render_json_present", False, "required for --strict", False, strict_only=True)
    else:
        r, err = _load_json(render_p)
        if err or not isinstance(r, dict):
            add("I2", "render_json_read", err or "root must be a JSON object", "valid JSON object", False)
        else:
            for key in I2_TEXT_FIELDS:
                ok = _is_filled(r.get(key))
                add("I2", f"render_json.{key}", bool(ok), "present and populated", ok)
            td = r.get("timed_duration_s")
            add(
                "I2",
                "render_json.timed_duration_s",
                bool(_is_number(td) and td > 0),
                "positive number",
                _is_number(td) and td > 0,
            )
            sfx = r.get("sfx_count")
            add(
                "I2",
                "render_json.sfx_count",
                bool(_is_number(sfx) and sfx >= 0),
                "non-negative number",
                _is_number(sfx) and sfx >= 0,
            )
            candidate_titles = r.get("candidate_titles")
            add(
                "I2",
                "render_json.candidate_titles",
                bool(
                    isinstance(candidate_titles, list)
                    and len(candidate_titles) > 0
                    and all(_is_filled(x) for x in candidate_titles)
                ),
                "non-empty list of populated titles",
                isinstance(candidate_titles, list)
                and len(candidate_titles) > 0
                and all(_is_filled(x) for x in candidate_titles),
            )
            competing_titles = r.get("competing_titles")
            add(
                "I2",
                "render_json.competing_titles",
                bool(
                    isinstance(competing_titles, list)
                    and all(_is_filled(x) for x in competing_titles)
                ),
                "list present (may be empty; entries populated)",
                isinstance(competing_titles, list)
                and all(_is_filled(x) for x in competing_titles),
            )
            seeds = r.get("seeds")
            add(
                "I2",
                "render_json.seeds",
                bool(isinstance(seeds, dict) and len(seeds) > 0),
                "non-empty object",
                isinstance(seeds, dict) and len(seeds) > 0,
            )
            luma_ov = r.get("luma_override")
            add(
                "I2",
                "render_json.luma_override",
                bool(isinstance(luma_ov, dict)),
                "object present",
                isinstance(luma_ov, dict),
            )
            if isinstance(luma_ov, dict) and luma_ov.get("enabled"):
                reason_ok = _is_filled(luma_ov.get("reason"))
                add(
                    "G1",
                    "luma_override.reason_present",
                    bool(reason_ok),
                    "non-empty justification required when enabled",
                    reason_ok,
                )
                min_ov = _to_float(luma_ov.get("min_mean_luma"))
                add(
                    "G1",
                    "luma_override.min_mean_luma_floor",
                    min_ov,
                    ">= 0.25 (logged moody/night floor)",
                    min_ov is not None and min_ov >= 0.25,
                )
            notes = r.get("notes")
            add(
                "I2",
                "render_json.notes",
                bool(isinstance(notes, list)),
                "list present (may be empty)",
                isinstance(notes, list),
            )

            # Normative I2 voice fields are top-level. Accept the legacy nested
            # render.json["voice"] shape as a fallback for existing manifests.
            nested = r.get("voice") if isinstance(r.get("voice"), dict) else {}

            def voice_field(top, aliases=()):
                value = r.get(top)
                if _is_filled(value):
                    return value
                for alias in aliases:
                    value = nested.get(alias)
                    if _is_filled(value):
                        return value
                return value if value is not None else r.get(top)

            voice_id = voice_field("voice_id")
            voice_model = voice_field("voice_model", ("model",))
            voice_settings = voice_field("voice_settings_sha256", ("settings_hash", "settings_sha256"))
            voice_date = voice_field("voice_approval_date")
            for key, value in (
                ("voice_id", voice_id),
                ("voice_model", voice_model),
                ("voice_settings_sha256", voice_settings),
                ("voice_approval_date", voice_date),
            ):
                ok = _is_filled(value)
                add("I2", f"render_json.{key}", bool(ok), "present and populated", ok)

            monetization = r.get("monetization_flag")
            add(
                "I2",
                "render_json.monetization_flag",
                bool(isinstance(monetization, bool)),
                "boolean present",
                isinstance(monetization, bool),
            )
            add(
                "J4",
                "render_json.monetization_flag_present",
                bool(isinstance(monetization, bool)),
                "boolean set",
                isinstance(monetization, bool),
            )

            cast = r.get("voice_cast")
            cast_entries = [x for x in cast if isinstance(x, dict)] if isinstance(cast, list) else []
            single_locked = all(_is_filled(x) for x in (voice_id, voice_model, voice_settings))
            if cast_entries:
                distinct = set()
                for entry in cast_entries:
                    vid = entry.get("voice_id") or entry.get("voice") or entry.get("id")
                    model = entry.get("voice_model") or entry.get("model")
                    settings = entry.get("voice_settings_sha256") or entry.get("settings_hash") or entry.get("settings_sha256")
                    if any(_is_filled(x) for x in (vid, model, settings)):
                        distinct.add((str(vid), str(model), str(settings)))
                    else:
                        distinct.add(("speaker", str(entry.get("speaker") or entry.get("name") or "unknown")))
                locked = single_locked and len(cast_entries) == 1
                add(
                    "C1",
                    "render_json.voice_locked",
                    bool(locked),
                    "one locked voice (id+model+settings hash)",
                    locked,
                )
                add(
                    "C1",
                    "render_json.voice_cast_distinct_voices",
                    len(distinct),
                    "1 locked voice",
                    len(cast_entries) == 1 and len(distinct) == 1,
                )
            else:
                add(
                    "C1",
                    "render_json.voice_locked",
                    bool(single_locked),
                    "id+model+hash",
                    single_locked,
                )

            sfx_n = _to_float(sfx)
            td_n = _to_float(td)
            if sfx_n is not None and td_n is not None and td_n > 0:
                per10 = round(sfx_n / (td_n / 10.0), 1)
                add("C10", "sfx_hits_per_10s", per10, "6-10 (8 +/-2)", 4.0 <= per10 <= 12.0)
                add("C10", "sfx_hits_per_10s_tight", per10, "6-10", 6.0 <= per10 <= 10.0, strict_only=True)
            elif "sfx_count" in r:
                add(
                    "C10",
                    "sfx_hits_per_10s",
                    None,
                    "numeric sfx_count with positive timed_duration_s",
                    False,
                )

    # ---------------- sources.json (A8) ----------------
    if not sources_p or not os.path.isfile(sources_p):
        add("A8", "sources_json_present", False, "required for --strict", False, strict_only=True)
    else:
        src, err = _load_json(sources_p)
        if err or not isinstance(src, dict):
            add("A8", "sources_json_read", err or "root must be a JSON object", "valid JSON object", False)
        else:
            items = src.get("sources")
            if not isinstance(items, list):
                add("A8", "sources_json_shape", "sources is not a list", "sources[] list", False)
                items = []
            add("A8", "sources_json.count", len(items), ">= 1", len(items) >= 1)
            missing_fields = 0
            for item in items:
                if not isinstance(item, dict) or any(not _is_filled(item.get(k)) for k in SOURCE_REQUIRED_FIELDS):
                    missing_fields += 1
            add(
                "A8",
                "sources_missing_required_fields",
                missing_fields,
                "0 (claim, source_type, url, access_date, quote)",
                missing_fields == 0,
            )

    # ---------------- shots.json (D4, E1, E2, E3, G4) ----------------
    if not shots_p or not os.path.isfile(shots_p):
        add("E1", "shots_json_present", False, "required for --strict", False, strict_only=True)
    else:
        s, err = _load_json(shots_p)
        if err or not isinstance(s, dict):
            add("E1", "shots_json_read", err or "root must be a JSON object", "valid JSON object", False)
        else:
            shots = s.get("shots")
            if not isinstance(shots, list):
                add("E1", "shots_json_shape", "shots is not a list", "shots[] list", False)
                shots = []
            add("E1", "shots_count", len(shots), "> 0", len(shots) > 0)
            if shots:
                shot_dicts = [x for x in shots if isinstance(x, dict)]
                bad_shots = len(shots) - len(shot_dicts)
                add("E1", "shots_non_object_entries", bad_shots, "0", bad_shots == 0)

                def _dur(x):
                    d = _to_float(x.get("duration"))
                    return max(0.0, d) if d is not None else 0.0

                def _layers(x):
                    val = x.get("layers")
                    return [y for y in val if isinstance(y, str)] if isinstance(val, list) else []

                def _events(x):
                    val = x.get("visual_events")
                    return val if isinstance(val, list) else []

                total_dur = sum(_dur(x) for x in shot_dicts)
                missing_dur = sum(1 for x in shot_dicts if _to_float(x.get("duration")) is None)
                add("E1", "shots_missing_duration", missing_dur, "0", missing_dur == 0)
                tot = total_dur or 1.0
                crowd = (
                    sum(
                        _dur(x)
                        for x in shot_dicts
                        if _is_number(x.get("characters")) and x.get("characters") >= 3
                    )
                    / tot
                    * 100.0
                )
                a_pct = sum(1 for x in shot_dicts if "A" in _layers(x)) / max(len(shot_dicts), 1) * 100.0
                bad_layers = sum(
                    1
                    for x in shot_dicts
                    if not (
                        {"B", "F", "G"}.issubset(set(_layers(x)))
                        and (("A" in _layers(x)) or ("D" in _layers(x)))
                    )
                )
                bad_events = sum(1 for x in shot_dicts if len(_events(x)) < 2)
                missing_hero_pct = sum(1 for x in shot_dicts if _to_float(x.get("hero_face_pct")) is None)
                small_hero_pct = sum(
                    1
                    for x in shot_dicts
                    if _to_float(x.get("hero_face_pct")) is not None and _to_float(x.get("hero_face_pct")) < 8.0
                )
                small_min_pct = sum(
                    1
                    for x in shot_dicts
                    if _to_float(x.get("min_face_pct")) is not None and _to_float(x.get("min_face_pct")) < 6.0
                )
                add("D4", "shots_3plus_chars_pct", round(crowd, 1), ">= 25%", crowd >= 25.0)
                add("D4", "shots_hero_face_under_8pct", small_hero_pct, "0", small_hero_pct == 0)
                add("F7", "shots_min_face_under_6pct", small_min_pct, "0", small_min_pct == 0)
                add("D4", "shots_missing_hero_face_pct", missing_hero_pct, "0", missing_hero_pct == 0, strict_only=True)
                add("E2", "shots_missing_mandatory_layers", bad_layers, "0", bad_layers == 0)
                add("E2", "shots_with_A_pct", round(a_pct, 1), ">= 60%", a_pct >= 60.0)
                add("E3", "shots_under_2_events", bad_events, "0", bad_events == 0)
                signs = s.get("unique_signs")
                us = len(signs) if isinstance(signs, list) else 0
                add("G4", "unique_signs", us, "3-6", 3 <= us <= 6)

    # ---------------- assets.json (C8) ----------------
    if not assets_p or not os.path.isfile(assets_p):
        add("C8", "assets_json_present", False, "required for --strict", False, strict_only=True)
    else:
        a, err = _load_json(assets_p)
        if err or not isinstance(a, dict):
            add("C8", "assets_json_read", err or "root must be a JSON object", "valid JSON object", False)
        else:
            items = a.get("assets")
            if not isinstance(items, list):
                add("C8", "assets_json_shape", "assets is not a list", "assets[] list", False)
            else:
                missing_lic = sum(
                    1 for x in items if not isinstance(x, dict) or not _is_filled(x.get("license"))
                )
                add("C8", "assets_missing_license", missing_lic, "0", missing_lic == 0)

    return {"domain": domain, "checks": checks, "pass": all(c["pass"] for c in checks if not c["strict_only"] or strict)}


def check_format(video: str, expected_fps: int = 30):
    """Broadcast/Shorts delivery format check via ffprobe (resolution, fps, codec, pix_fmt, stereo AAC, BT.709)."""
    checks = []
    try:
        proc = subprocess.run(
            [
                "ffprobe", "-v", "error", "-show_entries",
                "stream=codec_type,codec_name,width,height,pix_fmt,r_frame_rate,color_space,color_transfer,color_primaries,color_range,channels,sample_rate,bit_rate",
                "-of", "json", str(video),
            ],
            capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=30,
        )
        data = json.loads(proc.stdout or "{}")
    except Exception as exc:
        return {
            "domain": "format",
            "checks": [_make_check("I1", "ffprobe_read", f"{type(exc).__name__}: {exc}", "readable MP4", False)],
            "pass": False,
        }
    streams = data.get("streams") or []
    vs = next((s for s in streams if s.get("codec_type") == "video"), None)
    aus = next((s for s in streams if s.get("codec_type") == "audio"), None)
    if not vs:
        checks.append(_make_check("I1", "video_stream_present", False, "h264 video stream", False))
    else:
        w, h = vs.get("width"), vs.get("height")
        checks.append(_make_check("I1", "resolution", f"{w}x{h}", "1080x1920", (w, h) == (1080, 1920)))
        fr = str(vs.get("r_frame_rate") or "0/1")
        try:
            num, den = fr.split("/")
            fps_val = round(float(num) / max(float(den), 1.0), 2)
        except Exception:
            fps_val = 0.0
        checks.append(_make_check("I4", "fps", fps_val, f"{expected_fps} (30 or 60)", abs(fps_val - expected_fps) < 0.1 or fps_val in (30.0, 60.0)))
        checks.append(_make_check("I1", "video_codec", vs.get("codec_name"), "h264", vs.get("codec_name") == "h264"))
        checks.append(_make_check("I1", "pix_fmt", vs.get("pix_fmt"), "yuv420p", vs.get("pix_fmt") == "yuv420p"))
        cs = vs.get("color_space")
        ct = vs.get("color_transfer")
        cp = vs.get("color_primaries")
        cr = vs.get("color_range")
        checks.append(_make_check("I1", "color_space", cs, "bt709", cs == "bt709"))
        checks.append(_make_check("I1", "color_range", cr, "tv", cr == "tv"))
        checks.append(_make_check("I1", "color_transfer", ct, "bt709", ct == "bt709", strict_only=True))
        checks.append(_make_check("I1", "color_primaries", cp, "bt709", cp == "bt709", strict_only=True))
        vbr = _to_float(vs.get("bit_rate"))
        if vbr is not None:
            checks.append(_make_check("I1", "video_bitrate_mbps", round(vbr / 1e6, 2), "2.0-20.0 Mbps", 2.0 <= vbr / 1e6 <= 20.0, strict_only=True))
    if not aus:
        checks.append(_make_check("C7", "audio_stream_present", False, "stereo AAC 48 kHz", False))
    else:
        checks.append(_make_check("C7", "audio_codec", aus.get("codec_name"), "aac", aus.get("codec_name") == "aac"))
        checks.append(_make_check("C7", "audio_channels", aus.get("channels"), "2 (stereo)", aus.get("channels") == 2))
        checks.append(_make_check("C7", "audio_sample_rate", str(aus.get("sample_rate")), "48000", str(aus.get("sample_rate")) == "48000"))
    return {"domain": "format", "video": str(video), "checks": checks, "pass": all(c["pass"] for c in checks if not c["strict_only"])}


def run_section(domain: str, fn):
    """Run one QA section; an exception becomes a hard failure so the report is still written."""
    try:
        section = fn()
        if not isinstance(section, dict) or not isinstance(section.get("checks"), list):
            raise ValueError("QA section returned no checks list")
        section.setdefault("domain", domain)
        return section
    except Exception as exc:
        return {
            "domain": domain,
            "error": f"{type(exc).__name__}: {exc}",
            "checks": [
                _make_check(
                    "I1",
                    f"{domain}_section_executed",
                    f"{type(exc).__name__}: {exc}",
                    "section completes without error",
                    False,
                )
            ],
            "pass": False,
        }


def _luma_from_render(path):
    if not path or not os.path.isfile(path):
        return None
    obj, err = _load_json(path)
    if err or not isinstance(obj, dict):
        return None
    override = obj.get("luma_override")
    if isinstance(override, dict) and override.get("enabled"):
        val = override.get("min_mean_luma")
        if _is_number(val):
            return float(val)
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--out", default="qa_report.json")
    ap.add_argument("--script")
    ap.add_argument("--captions")
    ap.add_argument("--words")
    ap.add_argument("--shots")
    ap.add_argument("--render-meta")
    ap.add_argument("--assets")
    ap.add_argument("--sources")
    ap.add_argument("--sheet")
    ap.add_argument("--frames-json")
    ap.add_argument("--cache-manifest")
    ap.add_argument("--cam-log")
    ap.add_argument("--probe")
    ap.add_argument("--perf-log")
    ap.add_argument("--action-timeline")
    ap.add_argument("--twist-sec", type=float)
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--motion-script", default=str(DEFAULT_MOTION_QA))
    ap.add_argument("--skip-motion", action="store_true")
    ap.add_argument("--strict", action="store_true")
    a = ap.parse_args()

    luma_min, luma_max, hard_min, hard_max = 0.58, 0.70, 0.45, 0.78
    override_min = _luma_from_render(a.render_meta)
    if override_min is not None:
        luma_min = max(0.25, override_min)
        hard_min = min(hard_min, max(0.16, luma_min - 0.12))

    sections = [
        run_section(
            "inputs",
            lambda: check_required_inputs(a.video, a.script, a.words, a.captions, a.strict),
        ),
        run_section(
            "format",
            lambda: check_format(a.video, a.fps),
        ),
        run_section(
            "motion",
            lambda: check_motion(a.video, a.motion_script, a.fps, skip=a.skip_motion),
        ),
        run_section("audio", lambda: qa_audio.run_audio_qa(a.video)),
        run_section("look", lambda: qa_look.run_look_qa(a.video, a.fps, luma_min, luma_max, hard_min, hard_max, a.frames_json)),
        run_section("still", lambda: qa_still.run_still_qa(a.video, a.sheet, True, a.frames_json)),
        run_section("cast", lambda: qa_cast.run_cast_qa(a.frames_json, a.cache_manifest, a.render_meta, a.shots, a.fps, a.probe, a.perf_log)),
        run_section("camera", lambda: qa_camera.run_camera_qa(a.cam_log, a.fps, a.frames_json)),
        run_section("acting", lambda: qa_acting.run_acting_qa(a.action_timeline, a.words, a.fps)),
        run_section(
            "manifests",
            lambda: check_manifests(a.shots, a.render_meta, a.assets, a.sources, a.strict),
        ),
    ]
    if a.script and os.path.isfile(a.script):
        sections.append(run_section("script", lambda: qa_script.run_script_qa(a.script)))
    if a.words and os.path.isfile(a.words):
        sections.append(run_section("timing", lambda: qa_timing.run_timing_qa(a.words, a.twist_sec)))
    if a.captions and os.path.isfile(a.captions):
        sections.append(run_section("captions", lambda: qa_captions.run_captions_qa(a.captions, a.words)))

    fails = []
    for sec in sections:
        for c in sec.get("checks", []):
            if not c["pass"] and (a.strict or not c.get("strict_only")):
                fails.append({"domain": sec["domain"], **c})

    report = {
        "rules_version": RULES_VERSION,
        "video": a.video,
        "strict": a.strict,
        "overall": "PASS" if not fails else "FAIL",
        "fail_count": len(fails),
        "fails": fails,
        "sections": sections,
    }
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2, ensure_ascii=False)
    print(f"QA GATE v{RULES_VERSION}: {report['overall']} ({len(fails)} fail(s)) -> {a.out}")
    for fail in fails:
        print(f"  FAIL [{fail['rule']}] {fail['domain']}.{fail['metric']} = {fail['value']} (target {fail['target']})")
    sys.exit(0 if not fails else 1)


if __name__ == "__main__":
    main()
