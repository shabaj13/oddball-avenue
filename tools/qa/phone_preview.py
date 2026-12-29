"""Phone-Size Preview Helper (Tier 2f — Step S23): downscales a mid-shot still (or frame)
to 360x640 mobile size and optionally draws Shorts UI dead-zones + caption band for instant visual QA.

Usage: python tools/qa/phone_preview.py input.jpg output_phone.png [--guides]
"""
import argparse
import sys
from pathlib import Path
from PIL import Image, ImageDraw


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("input")
    ap.add_argument("output")
    ap.add_argument("--width", type=int, default=360)
    ap.add_argument("--height", type=int, default=640)
    ap.add_argument("--guides", action="store_true", help="Overlay Shorts dead zones & caption band (F6).")
    a = ap.parse_args()

    src = Path(a.input)
    if not src.is_file():
        print(f"ERROR input not found: {src}", file=sys.stderr)
        return 2

    im = Image.open(src).convert("RGBA").resize((a.width, a.height), Image.Resampling.LANCZOS)
    if a.guides:
        ov = Image.new("RGBA", (a.width, a.height), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        # Caption band: y 1250-1400 of 1920
        d.rectangle([int(0.08 * a.width), int((1250 / 1920) * a.height), int(0.88 * a.width), int((1400 / 1920) * a.height)], outline=(255, 220, 0, 230), width=2)
        # Bottom 22% Shorts UI dead zone
        d.rectangle([0, int(0.78 * a.height), a.width, a.height], fill=(255, 40, 40, 60))
        # Right 12% Shorts UI dead zone
        d.rectangle([int(0.88 * a.width), 0, a.width, a.height], fill=(255, 40, 40, 60))
        im = Image.alpha_composite(im, ov)

    out = Path(a.output)
    out.parent.mkdir(parents=True, exist_ok=True)
    im.convert("RGB").save(out)
    print(f"Saved phone preview ({a.width}x{a.height}) -> {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
