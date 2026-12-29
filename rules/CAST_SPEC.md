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
