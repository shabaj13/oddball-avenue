"""Camera Path QA (Rules D7, D10, F4, F5, F9, I4): validates cam_log.json exported from Blender/Remotion.

Expected cam_log.json shape (either a list of entries or {"frames": [...]}):
  {
    "f": 0,
    "elev_deg": 4.2,          # pitch above/below horizontal (target: within +/-15 deg when faces visible)
    "yaw_deg": 12.0,          # yaw relative to stage axis (target: within +/-60 deg)
    "roll_deg": 0.0,
    "jump_pct": 0.4,          # optional frame-to-frame screen-width jump % (target: <= 2.0%)
    "pos": [x, y, z],         # world camera position
    "target": [x, y, z],      # optional look target
    "out_of_bounds": false,   # optional wall/ceiling containment flag
    "whip": false             # optional speed-whip marker
  }
"""
import argparse
import json
import math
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


def _from_frames_json(frames_json_path):
    """Derive camera telemetry entries from Blender kit frames.json cam objects."""
    try:
        data = json.loads(Path(frames_json_path).read_text(encoding="utf-8"))
    except Exception:
        return None
    frames = data if isinstance(data, list) else (data.get("frames") if isinstance(data, dict) else None)
    if not isinstance(frames, list) or not frames:
        return None
    out = []
    for idx, fr in enumerate(frames):
        if not isinstance(fr, dict) or not isinstance(fr.get("cam"), dict):
            continue
        cam = fr["cam"]
        pos = cam.get("pos")
        look = cam.get("look")
        entry = {"f": int(fr.get("f", idx)), "pos": pos, "target": look, "roll_deg": cam.get("roll", 0.0)}
        if isinstance(pos, list) and len(pos) == 3 and isinstance(look, list) and len(look) == 3:
            dx, dy, dz = float(look[0]) - float(pos[0]), float(look[1]) - float(pos[1]), float(look[2]) - float(pos[2])
            horiz = max(1e-6, math.sqrt(dx * dx + dz * dz))
            entry["elev_deg"] = math.degrees(math.atan2(dy, horiz))
            # Stage forward axis is -Z in Blender export coordinates
            entry["yaw_deg"] = math.degrees(math.atan2(dx, -dz))
        out.append(entry)
    return out or None


def run_camera_qa(cam_log_path=None, fps: int = 30, frames_json_path=None) -> dict:
    checks = []
    fps = max(1, int(fps))
    entries = None
    source = str(cam_log_path or frames_json_path or "")
    if cam_log_path and os.path.isfile(cam_log_path):
        try:
            raw = json.loads(Path(cam_log_path).read_text(encoding="utf-8"))
        except Exception as exc:
            checks.append(_chk("F9", "cam_log_read", f"{type(exc).__name__}: {exc}", "valid JSON", False))
            return {"domain": "camera", "checks": checks, "pass": False}
        entries = raw.get("frames") if isinstance(raw, dict) else raw
    elif frames_json_path and os.path.isfile(frames_json_path):
        entries = _from_frames_json(frames_json_path)

    if not isinstance(entries, list) or not entries:
        checks.append(_chk("F9", "cam_log_present", False, "required for --strict", False, strict_only=True))
        return {"domain": "camera", "checks": checks, "pass": True}

    checks.append(_chk("F9", "cam_log_present", True, "present", True))
    max_elev = 0.0
    max_yaw = 0.0
    oob = 0
    max_jump_pct = 0.0
    saw_jump = False
    whip_events = 0
    prev_vel = None
    prev_pos = None
    last_rev_f = -999
    min_rev_gap_s = 999.0
    reversals = 0

    for idx, e in enumerate(entries):
        if not isinstance(e, dict):
            continue
        fnum = int(e.get("f", idx))
        if isinstance(e.get("elev_deg"), (int, float)):
            max_elev = max(max_elev, abs(float(e["elev_deg"])))
        if isinstance(e.get("yaw_deg"), (int, float)):
            max_yaw = max(max_yaw, abs(float(e["yaw_deg"])))
        if e.get("out_of_bounds") is True:
            oob += 1
        if isinstance(e.get("jump_pct"), (int, float)):
            saw_jump = True
            max_jump_pct = max(max_jump_pct, float(e["jump_pct"]))
        if e.get("whip") is True:
            whip_events += 1
        pos = e.get("pos")
        if isinstance(pos, (list, tuple)) and len(pos) == 3:
            p = (float(pos[0]), float(pos[1]), float(pos[2]))
            if prev_pos is not None:
                vel = (p[0] - prev_pos[0], p[1] - prev_pos[1], p[2] - prev_pos[2])
                vmag = math.sqrt(vel[0] ** 2 + vel[1] ** 2 + vel[2] ** 2)
                if prev_vel is not None and vmag > 1e-4:
                    pmag = math.sqrt(prev_vel[0] ** 2 + prev_vel[1] ** 2 + prev_vel[2] ** 2)
                    if pmag > 1e-4:
                        dot = (vel[0] * prev_vel[0] + vel[1] * prev_vel[1] + vel[2] * prev_vel[2]) / (vmag * pmag)
                        if dot < -0.5:
                            gap_s = (fnum - last_rev_f) / float(fps)
                            if last_rev_f >= 0:
                                min_rev_gap_s = min(min_rev_gap_s, gap_s)
                                if gap_s < 0.4:
                                    reversals += 1
                            last_rev_f = fnum
                prev_vel = vel
            prev_pos = p

    dur_s = max(len(entries) / float(fps), 0.1)
    whips_per_10s = whip_events / (dur_s / 10.0)

    checks.append(_chk("D7", "max_cam_elevation_deg", round(max_elev, 2), "<= 15.0 deg", max_elev <= 15.0))
    checks.append(_chk("D10", "max_stage_yaw_deg", round(max_yaw, 2), "<= 60.0 deg", max_yaw <= 60.0))
    checks.append(_chk("F9", "out_of_bounds_frames", oob, "0", oob == 0))
    checks.append(_chk("F4", "rapid_direction_reversals_lt_0_4s", reversals, "0", reversals == 0))
    checks.append(_chk("F5", "speed_whips_per_10s", round(whips_per_10s, 2), "<= 1.0", whips_per_10s <= 1.0))
    if saw_jump:
        checks.append(_chk("I4", "max_cam_jump_pct_width", round(max_jump_pct, 2), "<= 2.0%", max_jump_pct <= 2.0))

    return {
        "domain": "camera",
        "cam_log": source,
        "frames": len(entries),
        "checks": checks,
        "pass": all(c["pass"] for c in checks if not c["strict_only"]),
    }


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cam_log")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--out")
    a = ap.parse_args()
    res = run_camera_qa(a.cam_log, a.fps)
    if a.out:
        Path(a.out).write_text(json.dumps(res, indent=2), encoding="utf-8")
    print(json.dumps(res, indent=2))
    sys.exit(0 if res["pass"] else 1)
