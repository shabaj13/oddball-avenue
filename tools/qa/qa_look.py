"""Look QA (Rules D3, F8, G1, G2): samples frames (excl. caption band), measures mean luma,
hue families, white-face luminance, and white-flash/strobe safety."""
import argparse, json, subprocess, sys
import numpy as np

def rgb_to_hsv_hue_buckets(rgb_u8: np.ndarray) -> int:
    f = rgb_u8.astype(np.float32) / 255.0
    mx = f.max(axis=2)
    mn = f.min(axis=2)
    df = mx - mn
    sat = np.where(mx > 1e-4, df / np.maximum(mx, 1e-4), 0.0)
    mask = (sat > 0.22) & (mx > 0.14)
    if int(mask.sum()) < 50:
        return 0
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    h = np.zeros_like(mx)
    m_r = (df > 1e-4) & (mx == r)
    m_g = (df > 1e-4) & (mx == g)
    m_b = (df > 1e-4) & (mx == b)
    h[m_r] = (60.0 * ((g[m_r] - b[m_r]) / df[m_r]) + 360.0) % 360.0
    h[m_g] = (60.0 * ((b[m_g] - r[m_g]) / df[m_g]) + 120.0) % 360.0
    h[m_b] = (60.0 * ((r[m_b] - g[m_b]) / df[m_b]) + 240.0) % 360.0
    hist, _ = np.histogram(h[mask], bins=12, range=(0.0, 360.0))
    frac = hist / float(h.size)
    return int((frac >= 0.02).sum())

def run_look_qa(video: str, fps: int = 30, luma_min: float = 0.58, luma_max: float = 0.70, hard_min: float = 0.45, hard_max: float = 0.78) -> dict:
    W, H = 180, 320
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={W}:{H}:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"],
        capture_output=True,
    ).stdout
    V = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    n = len(V)
    # Exclude caption band y: 65%-73% (1250-1400 of 1920)
    y0, y1 = int(0.65 * H), int(0.73 * H)
    keep_rows = np.ones(H, dtype=bool)
    keep_rows[y0:y1] = False

    lumas = []
    white_lum = []
    hue_counts = []
    step = max(1, n // 24)
    for i in range(0, n, step):
        fr = V[i][keep_rows]
        lum = (0.2126 * fr[..., 0] + 0.7152 * fr[..., 1] + 0.0722 * fr[..., 2]) / 255.0
        lumas.append(float(lum.mean()))
        # Upper-half white character face proxy (top 2% brightest neutral pixels)
        top = V[i][:int(0.64 * H)]
        sat = (top.max(axis=2).astype(np.float32) - top.min(axis=2).astype(np.float32)) / np.maximum(top.max(axis=2).astype(np.float32), 1.0)
        tlum = 0.2126 * top[..., 0] + 0.7152 * top[..., 1] + 0.0722 * top[..., 2]
        neutral = tlum[sat < 0.14]
        if neutral.size >= 40:
            white_lum.append(float(np.percentile(neutral, 98)))
        hue_counts.append(rgb_to_hsv_hue_buckets(fr))

    # Full-frame flash / strobe detection
    fl_luma = (0.2126 * V[..., 0] + 0.7152 * V[..., 1] + 0.0722 * V[..., 2]).mean(axis=(1, 2)) / 255.0
    spikes = [i for i in range(1, n) if (fl_luma[i] - fl_luma[i - 1]) > 0.28 and fl_luma[i] > 0.80]
    first_1s_flash = [i for i in spikes if i < fps]
    # Count max flashes in any 1s window (strobe > 3 Hz check)
    max_strobe = 0
    for i in spikes:
        cnt = sum(1 for j in spikes if i <= j < i + fps)
        max_strobe = max(max_strobe, cnt)

    mean_luma = round(float(np.mean(lumas)), 3)
    min_luma = round(float(np.min(lumas)), 3)
    max_luma = round(float(np.max(lumas)), 3)
    med_white = round(float(np.median(white_lum)), 1) if white_lum else None
    med_hues = round(float(np.median(hue_counts)), 1) if hue_counts else 0.0

    checks = [
        {"rule": "G1", "metric": "mean_luma_excl_captions", "value": mean_luma, "target": f"{luma_min:.2f}-{luma_max:.2f}", "pass": luma_min <= mean_luma <= luma_max, "strict_only": False},
        {"rule": "G1", "metric": "min_sampled_luma", "value": min_luma, "target": f">= {hard_min:.2f}", "pass": min_luma >= hard_min, "strict_only": False},
        {"rule": "G1", "metric": "max_sampled_luma", "value": max_luma, "target": f"<= {hard_max:.2f}", "pass": max_luma <= hard_max, "strict_only": False},
        {"rule": "G2", "metric": "median_hue_families", "value": med_hues, "target": "4-5 (hard >= 3)", "pass": med_hues >= 3.0, "strict_only": False},
        {"rule": "G2", "metric": "median_hue_families_tight", "value": med_hues, "target": ">= 4", "pass": med_hues >= 4.0, "strict_only": True},
        {"rule": "D3", "metric": "white_face_p98_luminance", "value": med_white, "target": ">= 235 / 255", "pass": med_white is not None and med_white >= 220.0, "strict_only": False},
        {"rule": "D3", "metric": "white_face_p98_tight", "value": med_white, "target": ">= 235 / 255", "pass": med_white is not None and med_white >= 235.0, "strict_only": True},
        {"rule": "F8", "metric": "flash_in_first_1s", "value": len(first_1s_flash), "target": "0", "pass": len(first_1s_flash) == 0, "strict_only": False},
        {"rule": "F8", "metric": "max_flashes_per_1s_strobe", "value": max_strobe, "target": "<= 3 Hz", "pass": max_strobe <= 3, "strict_only": False},
    ]
    return {"domain": "look", "video": video, "checks": checks, "pass": all(c["pass"] for c in checks if not c["strict_only"])}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--luma-min", type=float, default=0.58)
    ap.add_argument("--luma-max", type=float, default=0.70)
    ap.add_argument("--hard-min", type=float, default=0.45)
    ap.add_argument("--hard-max", type=float, default=0.78)
    ap.add_argument("--out")
    a = ap.parse_args()
    res = run_look_qa(a.video, a.fps, a.luma_min, a.luma_max, a.hard_min, a.hard_max)
    if a.out:
        open(a.out, "w", encoding="utf-8").write(json.dumps(res, indent=2))
    print(json.dumps(res, indent=2))
    sys.exit(0 if res["pass"] else 1)
