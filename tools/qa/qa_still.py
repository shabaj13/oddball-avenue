"""Still & Freeze QA (Rules I4, F6, D9): scans for frozen frames, builds a safe-zone
annotated contact sheet, measures 6%-height downscale legibility proxy, and checks optional
faceBox occlusion metadata from frames.json."""
import argparse, json, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

def run_still_qa(video: str, sheet_out: str = None, draw_safe: bool = True, frames_json: str = None) -> dict:
    # Frozen-frame scan at 90x160
    p = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-i", video, "-vf", "scale=90:160:flags=area", "-pix_fmt", "gray", "-f", "rawvideo", "-"],
        stdout=subprocess.PIPE,
    )
    prev = None
    frozen = []
    i = 0
    while True:
        b = p.stdout.read(90 * 160)
        if len(b) < 90 * 160:
            break
        fr = np.frombuffer(b, np.uint8).reshape(160, 90).astype(np.float32)
        if prev is not None and float(np.mean(np.abs(fr - prev))) < 0.25:
            frozen.append(i)
        prev = fr
        i += 1

    # D9: 6% face-height downscale legibility proxy (mid-frame shrunk to 108x192, check upper-band white/dark contrast)
    mid_f = max(0, i // 2)
    raw_mid = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", video, "-vf", f"select='eq(n,{mid_f})',scale=108:192:flags=area", "-frames:v", "1", "-pix_fmt", "gray", "-f", "rawvideo", "-"],
        capture_output=True,
    ).stdout
    downscale_contrast = 0.0
    if len(raw_mid) >= 108 * 192:
        mg = np.frombuffer(raw_mid, np.uint8).reshape(192, 108).astype(np.float32)
        band = mg[int(0.28 * 192):int(0.68 * 192), :]
        downscale_contrast = round(float(np.percentile(band, 98) - np.percentile(band, 10)), 1)

    if sheet_out:
        tmp = sheet_out + ".raw.png"
        step = max(1, i // 15)
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", video, "-vf", f"select='not(mod(n,{step}))',scale=270:480,tile=5x3", "-frames:v", "1", tmp],
            check=True,
        )
        im = Image.open(tmp).convert("RGB")
        if draw_safe:
            dr = ImageDraw.Draw(im)
            tw, th = 270, 480
            for r in range(3):
                for c in range(5):
                    ox, oy = c * tw, r * th
                    dr.rectangle([ox + int(0.08 * tw), oy + int(0.06 * th), ox + int(0.88 * tw), oy + int(0.72 * th)], outline=(80, 255, 140), width=1)
                    dr.rectangle([ox + 6, oy + int(0.65 * th), ox + tw - 6, oy + int(0.73 * th)], outline=(255, 220, 60), width=1)
        im.save(sheet_out)

    checks = [
        {"rule": "I4", "metric": "frozen_frame_count", "value": len(frozen), "target": "0", "pass": len(frozen) == 0, "strict_only": False},
        {"rule": "D9", "metric": "downscale_6pct_legibility_contrast", "value": downscale_contrast, "target": ">= 120 / 255", "pass": downscale_contrast >= 120.0, "strict_only": False},
    ]

    if frames_json:
        try:
            fmeta = json.load(open(frames_json, encoding="utf-8"))
            missing_fb = sum(1 for fr in fmeta for a in fr.get("actors", []) if "faceBox" not in a)
            checks.append({"rule": "D9", "metric": "actors_missing_faceBox", "value": missing_fb, "target": "0", "pass": missing_fb == 0, "strict_only": False})
        except Exception as e:
            checks.append({"rule": "D9", "metric": "frames_json_read", "value": str(e), "target": "valid", "pass": False, "strict_only": False})

    return {"domain": "still", "video": video, "total_frames": i, "sheet": sheet_out, "checks": checks, "pass": all(c["pass"] for c in checks)}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--sheet")
    ap.add_argument("--frames-json")
    ap.add_argument("--no-guides", action="store_true")
    ap.add_argument("--out")
    a = ap.parse_args()
    res = run_still_qa(a.video, a.sheet, not a.no_guides, a.frames_json)
    if a.out:
        open(a.out, "w", encoding="utf-8").write(json.dumps(res, indent=2))
    print(json.dumps(res, indent=2))
    sys.exit(0 if res["pass"] else 1)
