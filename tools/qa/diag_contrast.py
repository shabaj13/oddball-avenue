"""Quick Realism & Contrast Diagnostic (mean luma, p10, p90, contrast ratio, darkest-10% share).

Usage: python tools/qa/diag_contrast.py image1.jpg [image2.png ...]
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image


def diagnose(path: Path):
    arr = np.asarray(Image.open(path).convert("RGB"), dtype=np.float32) / 255.0
    luma = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
    mean = float(luma.mean())
    p10 = float(np.percentile(luma, 10))
    p90 = float(np.percentile(luma, 90))
    contrast = p90 / max(p10, 1e-6)
    dark_share = float((luma < 0.20).mean())

    tips = []
    if p10 > 0.30:
        tips.append("p10>0.30: cut fill light + add AO (fixes 4, 3)")
    if p90 < 0.85:
        tips.append("p90<0.85: raise key/sun or add rim light (fix 6)")
    if contrast < 4.0:
        tips.append("contrast<4: fill too strong, cut fill (fix 4)")
    if dark_share < 0.03:
        tips.append("dark<3%: no dark anchor, add AO + shadows (fixes 2, 3)")
    if mean < 0.58:
        tips.append("mean<0.58: raise key, do not raise fill (fix 6)")
    if mean > 0.78:
        tips.append("mean>0.78: lower fill, keep key (fix 4)")

    print(f"=== {path.name} ===")
    print(f"  mean luma  : {mean:.3f}   (target 0.58-0.70)")
    print(f"  p10 luma   : {p10:.3f}   (target 0.08-0.15)")
    print(f"  p90 luma   : {p90:.3f}   (target 0.90-0.95)")
    print(f"  contrast   : {contrast:.1f}:1  (target 8-12:1)")
    print(f"  <0.20 share: {dark_share*100:.1f}%   (target 5-15%)")
    print("  diagnosis  :", " | ".join(tips) if tips else "IN TARGET RANGE")


if __name__ == "__main__":
    for arg in sys.argv[1:]:
        p = Path(arg)
        if p.is_file():
            diagnose(p)
        else:
            print(f"MISSING: {arg}", file=sys.stderr)
