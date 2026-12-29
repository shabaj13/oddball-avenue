"""Generate bright, realistic PBR textures & 3D signs for Ep9 The Pudding Guy
(Supermarket Aisle, Stacked Pudding Garage, Food Bank, Airport Departure Gate)."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT = Path(r"d:\Oddball Avenue\ep9_pudding_guy\blender\data\tex")
OUT.mkdir(parents=True, exist_ok=True)
RNG = np.random.default_rng(909)


def _norm_from_h(h: np.ndarray, strength: float = 2.0) -> Image.Image:
    hf = h.astype(np.float32) / 255.0
    dx = (np.roll(hf, -1, axis=1) - np.roll(hf, 1, axis=1)) * strength
    dy = (np.roll(hf, -1, axis=0) - np.roll(hf, 1, axis=0)) * strength
    nz = np.ones_like(hf)
    ln = np.sqrt(dx * dx + dy * dy + nz * nz) + 1e-6
    rgb = np.stack([(-dx / ln * 0.5 + 0.5) * 255, (-dy / ln * 0.5 + 0.5) * 255, (nz / ln * 0.5 + 0.5) * 255], axis=-1)
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))


def make_tiles():
    S = 512
    img = Image.new("RGB", (S, S), (226, 224, 218))
    d = ImageDraw.Draw(img)
    cell = 64
    for r in range(S // cell):
        for c in range(S // cell):
            col = (232, 230, 224) if (r + c) % 2 == 0 else (188, 206, 214)
            d.rectangle([c * cell + 2, r * cell + 2, (c + 1) * cell - 2, (r + 1) * cell - 2], fill=col)
    arr = np.asarray(img, dtype=np.float32) + RNG.normal(0, 4.0, (S, S, 3))
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(OUT / "tile_albedo.png")
    rough = np.full((S, S), 75.0, dtype=np.float32) + RNG.normal(0, 8.0, (S, S))
    Image.fromarray(np.clip(rough, 0, 255).astype(np.uint8)).save(OUT / "tile_rough.png")
    _norm_from_h(128 + RNG.normal(0, 6.0, (S, S)), 1.5).save(OUT / "tile_normal.png")


def make_concrete():
    S = 512
    fine = RNG.normal(0, 12.0, (S, S))
    mid = np.asarray(Image.fromarray(RNG.integers(0, 255, (32, 32), dtype=np.uint8)).resize((S, S), Image.BICUBIC), dtype=np.float32) - 128.0
    rgb = np.stack([168 + fine * 0.4 + mid * 0.2, 166 + fine * 0.4 + mid * 0.2, 162 + fine * 0.4 + mid * 0.2], axis=-1)
    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(OUT / "concrete_albedo.png")
    Image.fromarray(np.clip(200 + fine * 0.5, 0, 255).astype(np.uint8)).save(OUT / "concrete_rough.png")
    _norm_from_h(128 + fine * 0.8 + mid * 0.3, 2.0).save(OUT / "concrete_normal.png")


def make_brick():
    S = 512
    img = Image.new("RGB", (S, S), (186, 178, 168))
    d = ImageDraw.Draw(img)
    h = np.full((S, S), 80.0, dtype=np.float32)
    bh, bw = 32, 64
    for r in range(S // bh):
        off = 32 if r % 2 else 0
        for c in range(-1, S // bw + 1):
            x0, y0 = c * bw + off + 2, r * bh + 2
            tint = int(RNG.integers(-18, 18))
            col = (min(255, max(0, 176 + tint)), min(255, max(0, 92 + tint // 2)), min(255, max(0, 68 + tint // 3)))
            d.rectangle([x0, y0, x0 + bw - 4, y0 + bh - 4], fill=col)
            h[max(0, y0):min(S, y0 + bh - 4), max(0, x0):min(S, x0 + bw - 4)] = 190.0
    arr = np.asarray(img, dtype=np.float32) + RNG.normal(0, 6.0, (S, S, 3))
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save(OUT / "brick_albedo.png")
    Image.fromarray(np.clip(215 + RNG.normal(0, 10.0, (S, S)), 0, 255).astype(np.uint8)).save(OUT / "brick_rough.png")
    _norm_from_h(h + RNG.normal(0, 5.0, (S, S)), 2.2).save(OUT / "brick_normal.png")


def make_sign(name, top_txt, sub_txt, bg, fg, accent):
    W, H = 1024, 320
    img = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(img)
    d.rectangle([12, 12, W - 12, H - 12], outline=accent, width=14)
    try:
        f_big = ImageFont.truetype(r"C:\Windows\Fonts\impact.ttf", 104)
        f_sub = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 48)
    except Exception:
        f_big = ImageFont.load_default()
        f_sub = ImageFont.load_default()
    d.text((W // 2, 124), top_txt, fill=fg, font=f_big, anchor="mm")
    d.text((W // 2, 240), sub_txt, fill=accent, font=f_sub, anchor="mm")
    img.save(OUT / name)


def make_contact_shadow():
    S = 256
    yy, xx = np.mgrid[-1:1:complex(S), -1:1:complex(S)]
    r = np.sqrt((xx / 0.85) ** 2 + (yy / 0.85) ** 2)
    alpha = np.clip(np.maximum(0.0, 1.0 - r) ** 1.8 * 170.0, 0, 170).astype(np.uint8)
    rgba = np.zeros((S, S, 4), dtype=np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2], rgba[..., 3] = 24, 18, 36, alpha
    Image.fromarray(rgba).save(OUT / "contact_shadow.png")


if __name__ == "__main__":
    make_tiles()
    make_concrete()
    make_brick()
    make_contact_shadow()
    make_sign("sign_market.png", "SUPERMARKET", "25C PUDDING SALE", (20, 68, 92), (255, 255, 255), (255, 208, 48))
    make_sign("sign_promo.png", "10 BARCODES", "= 1,000 MILES", (156, 36, 48), (255, 255, 255), (255, 214, 72))
    make_sign("sign_checkout.png", "CHECKOUT 1", "EXPRESS LANE", (34, 96, 62), (255, 255, 255), (242, 210, 68))
    make_sign("sign_garage.png", "GARAGE", "300 BAGS STACKED", (68, 52, 42), (255, 232, 192), (242, 162, 42))
    make_sign("sign_foodbank.png", "FOOD BANK", "DONATION DROP-OFF", (28, 88, 128), (255, 255, 255), (120, 232, 152))
    print("Generated all Ep9 PBR textures & signs ->", OUT)
