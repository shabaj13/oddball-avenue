# CAST_SPEC — Oddball Avenue Character Proportions, Poses & Expressions

Normative spec for `StyleRicksClipskit` × Oddball Avenue characters (`RULES.md` `v2.4.1` — `D1–D11`).
Every parameter lists explicit **units** (`px@card`, `m`, `deg`, `s`, `normalized`, `frames@fps`). Global `FPS` is defined once in `motion.js` (`30` active Blender standard, `60` optional future target).

---

## 1. Body Proportions & Unit Contract

| Parameter | Adult Value | Kid Value | Units | Notes |
|---|---:|---:|---|---|
| `BW` (half torso width) | `66` | `62` | `px@card` | Full torso width = `2 × BW` |
| `BH` (torso height) | `225` | `170` | `px@card` | Superellipse pill |
| `LL` (leg length) | `255` | `175` | `px@card` | From `bodyBot` to foot sole |
| Head `rx` / `ry` | `102` / `95` | `102` / `95` | `px@card` | Superellipse bean head |
| Head-torso overlap | `>= 20% ry` | `>= 20% ry` | `px@card` | Prevents gap at `±12°` tilt |
| `headTilt` pivot | `hcy + ry × 0.95` | `hcy + ry × 0.95` | `px@card` | Relative to `ry`, **never** fixed `+90 px` |
| `headTilt` clamp | `[-12, +12]` | `[-12, +12]` | `deg` | Prevents neck separation |
| Brow inset clamp | `>= 10` | `>= 10` | `px@card` | Keeps raised shock brows inside outline |
| Walk leg swing (`sw`) | `0.10 × LL` | `0.10 × LL` | `px@card` | `10%` of `LL` (previously fixed `10 px`) |
| Walk leg lift (`up`) | `0.13 × LL` | `0.13 × LL` | `px@card` | `13%` of `LL` (`8–15%` range) |
| Idle breathing bob | `0.008 × charH` | `0.008 × charH` | `m` | `0.6–1.2%` peak-to-peak at `0.25–0.30 Hz` |
| Hop height | `0.08 × charH` | `0.08 × charH` | `m` | `6–10%` of character height + anticipation/settle |
| Contact shadow radius | `0.9 × BW` | `0.9 × BW` | `m` (scaled) | Soft radial ellipse at feet anchor |
| Ink outline width | `11–12` | `11–12` | `px@card` | Matches `~0.9–1.1%` frame width (`ART_DIRECTION.md`) |

---

## 2. Stance Variety (Age & Personality)

| `stance` | Torso lean | Head drop | Limb feel | Typical use |
|---|---:|---:|---|---|
| `upright` | `0 deg` | `0 px@card` | neutral | Default adults & kids |
| `stooped` | `+6 deg` forward | `+14 px@card` | compressed shoulders | Elders, tired clerks, sneaky thieves |
| `proud` | `-4 deg` chest-up | `-6 px@card` | wider posture | Authority figures, smug villains |

---

## 3. Arm Poses & Depth Layering (`12` Built-in)

Every arm is a 3-point quadratic curve `[shoulder, elbow, hand]`. Continuous blends `{a, b, t}` **MUST** quantize `t` to `0.125` (`8` steps) for deterministic card caching.

- **Behind torso (`back`):** `hang`, `hip`, `wave`, `up`, `point` (+ index finger), `holdUp`, `staff`, `thumb` (+ thumbs-up).
- **In front of torso (`front`):** `hold`, `chin`, `mouth`, `cross`.
- **Attached hand props (`D5`):** `umbrella`, `noodleCup`, `envelope`, `bill`, `cash`, `cigar` — allowed inside card only when held by hand; free-standing/world props remain 3D.

---

## 4. Facial Expressions (`21` Presets + Independent Brow Override)

Core `16`: `neutral`, `grin`, `beam`, `smile`, `smugsmile`, `smirk`, `sly`, `bored`, `sleepy`, `stern`, `angry`, `shock`, `nervous` (2-frame animated sweat drop), `think`, `laugh`, `wink`.

Required story beats (`5` added in `v2.3.0`):
- `confused` — asymmetric brows + tilted slight frown (for `"Wait…?"` beat, `B2`).
- `deadpan` — flat lids, level brows, tiny horizontal mouth (comedy beat, `B4`).
- `wince` — squeezed `chev` eyes + grimace (pain/impact beat).
- `awe` — wide rings + high arched brows + soft open smile (payoff, `H3`).
- `determined` — focused angled brows + tight confident line (twist setup).

**Brow override:** `opts.brows = [[inDropL, outDropL, archL], [inDropR, outDropR, archR]]` decouples brows from the eye preset.

**Glasses rule (`D1`):** Lens alpha `<= 0.25`; frame sits **below** the brow line; hats/hair never lower brows.

---

## 5. Sit Pose Constraint (`D8`)

`pose: 'sit'` accepts `seatHeight` (`m`) and aligns the feet/hip anchor to the 3D seat. Because billboarded 2D cards cannot show true side-profile legs over a chair edge, **3D seats MUST face the camera** (frontal/±25° shots only).

---

## 6. Pose-Sheet Regression

Every change to `toon.js` or `CAST_SPEC.md` requires regenerating and reviewing the hashed regression contact sheet (`12 arm poses × 21 expressions`, adult + kid) via `node export.mjs --pose-sheet`.

---

## 7. Additive Spec v2.5 — Wardrobe, Hair, Emotion Marks, Full-Body Poses & Body Language

Implemented in [`tools/ricks_kit_template/web/character_ext.js`](../tools/ricks_kit_template/web/character_ext.js) and gated in [`tools/qa/qa_cast.py`](../tools/qa/qa_cast.py).

### 7.1 Limb Wardrobe Default (`D1a`)
- Full-coverage default unless a story explicitly calls for bare arms/legs: **`sleeve_full` + `pants_full` + `shoes`** (optional: `sleeve_short`, `pants_short`, `boots`).
- Clothing fills draw **inside** the `11.5 U` brush limb outline — never double-stroked.
- Colors derive from the character's palette signature (no duplicate primary outfits in the same scene).

### 7.2 Hair Library
- **Short:** `short_crop`, `buzz`, `side_part`, `messy_short`
- **Medium:** `bob`, `shoulder`, `wavy_medium`
- **Long:** `long_straight`, `long_wavy`, `ponytail`, `braid`
- **Up:** `bun`, `top_knot`, `pixie`
- **Textured:** `curly`, `afro`, `spiky`, `mohawk`
- **Facial (drawn on face card, never body card):** `mustache`, `beard_short`, `beard_full`, `stubble`
- **Constraints:** hair fringe bottom `<= browTop - 6 U`; hair never overlaps face fill below the brow line; back-of-head hair card **required** for `V3L`/`V3R`/`V4`; hats stay on crown (`brim bottom <= eyeTop - 12 U`).

### 7.3 Emotion Marks & Optional Capped Tint (`D2a` — Conflict 2 Resolved: Option A)
- **Default:** Face stays **pure white** (`>= 235/255`); emotion renders via colored **in-card marks**: `angry` (red temple anger vein), `scared` (blue 2-frame sweat drop), `sick` (green cheek patches), `embarrassed` (pink blush strokes), `tired` (under-eye grey strokes), `laugh` (pink blush + happy chevrons), `shock` (white eye rings + dot pupils, no tint).
- **Optional tint (strictly capped):** Allowed only for `angry` (`#FFE5E5`), `scared` (`#E8EEF5`), `sick` (`#E8F0E0`), `embarrassed` (`#FDE8EC`), `tired` (`#EDEDED`) — **saturation `<= 20%`**, **`p05` luminance `>= 235/255`**, logged in `render.json → face_tint_map`.

### 7.4 Full-Body Pose Library (`26` Poses)
- **Stationary:** `stand`, `sit`, `crouch`, `kneel`, `lean_wall`, `lean_forward`, `slouch`
- **Locomotion:** `walk`, `run`, `tiptoe`, `sneak`, `jump`
- **Gesture:** `point`, `wave`, `beckon`, `shrug`, `thumbs_up`, `chin_think`, `hand_hip`, `arms_cross`, `facepalm`, `stretch`
- **Interaction:** `hold`, `hold_up`, `hold_over_shoulder`, `push`, `pull`, `open_door`
- Each pose maps `{ legs, armL, armR, leanDeg, headTiltDeg, weight }`. Cross-category blends step through `stand` at `t = 0.5`; blend `t` quantizes to **`4` steps** (`0, 0.33, 0.66, 1`) when multi-view caching is active (`8` steps single-view).

### 7.5 Body Language Presets (`10` Composites)
`confident`, `shy`, `angry`, `scared`, `tired`, `smug`, `thinking`, `sneaky`, `proud`, `defeated` — applied via `setBodyLanguage(tSec, t0, name)` with `D10` channel staggering (`eyes 2f → brows 4f → head 6f → arm 10f → weight 14f`).

---

## 8. Multi-View Card System (Conflict 1 Resolved: Option A)

Flat billboard cards swap drawn views based on horizontal angle `rel = wrap180(facingDeg - camDirDeg)`:

| Bucket | Angle (`|rel|`) | View | Face Card |
|---|---|---|---|
| `V0` | `0°–22.5°` | Front | Visible |
| `V1L` / `V1R` | `22.5°–67.5°` | 3/4 front | Visible |
| `V2L` / `V2R` | `67.5°–112.5°` | Side profile | Visible |
| `V3L` / `V3R` | `112.5°–157.5°` | 3/4 back | **Hidden** (back-of-head hair only) |
| `V4` | `157.5°–180°` | Back | **Hidden** (back-of-head hair only) |

- Card pivot stays at the **feet anchor**; billboard still yaws to face the camera.
- **§8.5 Export default:** Full multi-view (**all 8 body views + 5 face views**) is the default unless a video declares a subset. Per-shot `views_used` still filters within the video to cut unnecessary states.
- **§8.9 Card budget & mitigations:** Target **`≤ 1,500` total cards** and **`≤ 25 min` export time** per video (advisory warnings in `qa_cast.py`). Automatic mitigations:
  - **M1:** Quantize blend `t` to **`4` steps** (`0, 0.33, 0.66, 1`).
  - **M2:** Filter face cards to `expressions_used` declared in `shots.json` / `render.json`.
  - **M3:** Back-view LOD (`V3L`, `V3R`, `V4` at **`0.75×`** scale).
  - **M4:** Per-shot `views_used` union filtering.
  - **M5:** Symmetric 3/4 card mirroring (`V1L`/`V1R`) when hair/props are symmetric.
  - **M6:** Cross-video hash cache keyed by `(toonHash, specHash, pose, view, kind, browserVersion, kitVersion, exportScale)`.
- **§8.10 LOD:** `V3L`, `V3R`, `V4` body cards export at **`0.75×` scale** (`~940 px` tall); front/3/4/side views (`V0–V2`) export at **`1.0×` scale** (`~1253 px` tall).
- Log `views_exported`, `face_views_exported`, `expressions_used`, `card_count`, `blend_steps`, `back_view_scale`, `face_tint_map`, and `body_language_used` in `render.json`.
