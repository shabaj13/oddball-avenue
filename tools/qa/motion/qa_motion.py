"""Motion QA gate (Rules E5, F2): measures one final or preview render against the Ricks targets.

Usage: python3 tools/qa/motion/qa_motion.py preview.mp4 [--fps 30] [--json]
Exit code: 0 when all hard motion targets pass, 1 otherwise.
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile

import numpy as np


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--fps", type=float, default=30.0)
    ap.add_argument("--json", action="store_true", help="Emit structured JSON instead of text lines.")
    a = ap.parse_args()
    here = os.path.dirname(os.path.abspath(__file__))
    v = os.path.abspath(a.video)
    if not os.path.isfile(v):
        print(f"ERROR video not found: {v}", file=sys.stderr)
        return 2

    with tempfile.TemporaryDirectory(prefix="oddtall_motion_") as tmp:
        npz = os.path.join(tmp, "m.npz")
        subprocess.run(
            [sys.executable, os.path.join(here, "motion.py"), v, npz],
            check=True,
            stdout=subprocess.DEVNULL if a.json else None,
        )
        with np.load(npz) as z:
            cols = [str(x) for x in z["cols"]]
            data = np.array(z["data"])
        D = {k: data[:, i] for i, k in enumerate(cols)}
        N = len(D["diff"])
        if N == 0:
            print("ERROR no frame-to-frame motion data produced", file=sys.stderr)
            return 2
        FPS = float(a.fps)
        cam = np.maximum(D["glob_mag"], np.abs(D["scale"] - 1) * 90)
        loc = D["moving_frac"]
        dead = (cam <= 0.08) & (loc <= 0.01)
        runs, r = [], 0
        for x in dead:
            r = r + 1 if x else 0
            runs.append(r)

        # Composition changes (cuts + dissolves + whips)
        raw = subprocess.run(
            ["ffmpeg", "-v", "error", "-i", v, "-vf", "scale=36:64:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"],
            capture_output=True,
            check=True,
        ).stdout
        V = np.frombuffer(raw, np.uint8).reshape(-1, 64, 36, 3).astype(np.float32)
        H = np.array(
            [np.concatenate([np.histogram(f[..., c], 16, (0, 256))[0] for c in range(3)]) / f[..., 0].size for f in V]
        )
        d1 = np.abs(H[1:] - H[:-1]).sum(1)
        d8 = np.abs(H[8:] - H[:-8]).sum(1)
        ev, i = [], 0
        while i < len(d8):
            if d8[i] > 0.9:
                j = i
                while j < len(d8) and d8[j] > 0.9:
                    j += 1
                seg = d1[i:j + 8]
                ev.append("cut" if seg.max() / max(seg.sum(), 1e-6) > 0.5 else "soft")
                i = j + 8
            else:
                i += 1

    dur = N / FPS
    res = [
        ("anything moving %", 100 * np.mean((cam > 0.08) | (loc > 0.01)), ">=", 95),
        ("local (non-camera) moving %", 100 * np.mean(loc > 0.01), ">=", 91),
        ("dead frames %", 100 * np.mean(dead), "<=", 4.5),
        ("longest dead stretch s", max(runs) / FPS, "<=", 0.7),
        ("avg moving area %", 100 * loc.mean(), ">=", 30),
        ("composition change every s", dur / max(len(ev), 1), "<=", 2.2),
        ("hard cuts", ev.count("cut"), "<=", 2),
    ]
    advisory = [
        ("camera roll frames %", 100 * np.mean(np.abs(D["rot"]) > 0.03), ">=", 25),
        ("pull-back frames %", 100 * np.mean(D["scale"] < 0.9992), ">=", 14),
    ]
    fails = 0
    checks = []
    for name, val, op, tgt in res:
        good = bool(val >= tgt if op == ">=" else val <= tgt)
        fails += not good
        rule = "E5" if any(w in name for w in ("moving", "dead")) else "F2"
        checks.append({
            "rule": rule,
            "metric": name,
            "value": round(float(val), 2),
            "target": f"{op} {tgt}",
            "pass": good,
            "strict_only": False,
        })
    for name, val, op, tgt in advisory:
        good = bool(val >= tgt)
        checks.append({
            "rule": "F2",
            "metric": name,
            "value": round(float(val), 2),
            "target": f"{op} {tgt}",
            "pass": good,
            "strict_only": True,
        })

    if a.json:
        payload = {
            "domain": "motion",
            "video": v,
            "duration_s": round(float(dur), 3),
            "frames": int(N),
            "fps": FPS,
            "composition_events": len(ev),
            "hard_cuts": ev.count("cut"),
            "checks": checks,
            "pass": fails == 0,
        }
        print(json.dumps(payload, indent=2))
        return 0 if not fails else 1

    for name, val, op, tgt in res:
        good = val >= tgt if op == ">=" else val <= tgt
        print(f"{'PASS' if good else 'FAIL'}  {name:30s} {val:7.2f}   (target {op} {tgt})")
    for name, val, op, tgt in advisory:
        good = val >= tgt
        print(f"{'ok  ' if good else 'LOW '}  {name:30s} {val:7.2f}   (advisory {op} {tgt})")
    print("\nRESULT:", "PASS" if not fails else f"{fails} FAIL(S): add story actions / reactors / background life / parallax, then re-check")
    return 0 if not fails else 1


if __name__ == "__main__":
    sys.exit(main())
