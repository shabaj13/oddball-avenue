# ART_DIRECTION — 2D-in-3D Parity, Reflections, Caching & Reproducibility

Normative visual-integration spec for `StyleRicksClipskit` × Oddball Avenue (`RULES.md` `v2.4.1` — `D3`, `D5`, `D7`, `D11`, `G1–G5`).

---

## 1. Ink-Weight Parity (`D11`)

- 2D character outline: **`11–12 px`** on a `960 px` reference width (`≈ 1.25%` of card width).
- 3D world props: use **screen-space line art** (Blender Line Art / Freestyle) at **`0.9–1.1%` of frame width**, or distance-compensate Solidify modifier thickness per shot so far props do not turn wispy compared to foreground cards.

---

## 2. AgX White-Face Calibration (`D3`)

- Filmic `AgX` compresses highlights; **never assume** `Emission = 1.28` reads `>= 235/255`.
- Always verify projected face luminance on stills using `qa_look.py` (`D3: white_face_p98_luminance >= 235/255`), raising card emission (`1.6–2.0`) or applying white-only post-AgX glow (`screen`, `0.4`).

---

## 3. Card Grounding & Fake-Mirror Wet Reflections (`D7`)

- **Real cards:** pivot strictly at **feet anchor** (`anchorX, anchorY`), **`visible_shadow = False`**.
- **Contact shadow:** soft alpha-gradient ellipse mesh (`contact_shadow.png`, `radius = 0.9 × BW`, `depthWrite = false`, `visible_shadow = False`) parented to feet anchor at `y = 0.012`.
- **Glossy puddle reflection fix:** main-camera-billboarded vertical cards appear edge-on to a floor reflection ray. Therefore:
  1. Exclude real cards from glossy rays (`ShaderNodeLightPath → Is Glossy Ray → Transparent BSDF`).
  2. Spawn a paired **mirrored duplicate card** below the floor (`y = -a['y']`, flipped vertically around feet, billboarded to the main camera, tinted slightly cooler/softer `0.65` emission) so wet puddles show crisp inverted faces at every camera angle.
- **DoF rule:** lock focus distance to the hero face plane; keep cards sharp (or clamp aperture `f-stop >= 4.0` when background extras are visible) so emissive extras never dissolve into glowing white blobs.
- **Elevation clamp:** keep camera pitch within **`±15°`** when faces are visible; card vertical tilt-to-camera is clamped to **`±12°`** around the feet anchor.

---

## 4. Card Resolution, Trim & Split Caching (`D11`)

- Trim every exported card to its **content bounding box + 8% margin** (no massive empty `960×1600` padding).
- Export per-card metadata in `frames.json`: `{ id, who, x, y, z, s, anchorX, anchorY, cardW, cardH, pxPerMetre, faceBox }`.
- Render character canvas at **`>= 1.1×` max on-screen character height** (`>= 1250 px` tall for `F6` macro shots).
- **WebP encoding:** quality **`>= 90`** (default `0.95`, or lossless PNG) to avoid halo ringing on thick ink outlines; inspect alpha edges on macro crop.
- **Split cache architecture (production):** separate body card (pose, blend `t`, squash, `headTilt`, `stance`) from face overlay card (`~380×300 px`: expression, brows, `look`, `lookY`, `blink`, `talk`) so lip-sync changes hit the body cache `~95%+`.
- **Cache key:** `sha256(toon_js_hash + cast_spec_hash + kit_version + browser_version + pose_json)`.
- **Browser pinning:** pin Playwright's bundled Chromium or log exact `browser_version` in `render.json` and `cache_manifest.json` so auto-updates never silently alter anti-aliasing or font metrics.
- **Pruning:** name cards by hash prefix, track in `cache_manifest.json`, and prune unreferenced files when creating a new project.
- **Crowd pool (`D4`):** pre-render `6–10` minimal background variants (`2–3` idle frames each), varied by palette/hat and logged for `D2` originality.

---

## 5. Palette Signature Logging (`D2`)

Log every cast member's hex signature (`{ who: { top, hatCol, accent, uniqueHue } }`) inside `render.json → cast_palette` so originality across episodes is machine-auditable.
