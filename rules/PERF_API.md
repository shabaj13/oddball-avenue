# PERF_API — Acting, Timing, Channel Stagger & Camera API (`story.js` / `motion.js`)

Normative API contract for `StyleRicksClipskit` × Oddball Avenue (`RULES.md` `v2.4.1` — `D6`, `D10`, `E2`, `E6`).

---

## 1. Global Timebase

```js
export const FPS = 30; // Single source of truth (set 60 for new masters)
```
All acting helpers accept **seconds (`tSec = f / FPS`)**, never hardcoded 30 fps frame numbers, so switching `30 ↔ 60 fps` preserves exact real-world timing.

---

## 2. Channel Staggering (`D10`)

Real acting arrives asynchronously (overlapping action). Apply `staggerCurve(tSec, t0, channel)` instead of snapping all channels on the same frame:

| Channel | Arrival Lag (`@30 fps`) | Arrival Duration (`s`) | Overshoot |
|---|---:|---:|---:|
| `eyes` / `look` | `0.000 s` (`0 f`) | `0.067 s` (`2 f`) | `0%` |
| `brows` | `0.033 s` (`1 f`) | `0.117 s` (`3–4 f`) | `6%` |
| `mouth` / `jaw` | on phoneme (`0 f`) | `0.050 s` grid | `0%` |
| `headTilt` | `0.067 s` (`2 f`) | `0.217 s` (`5–8 f`) | `9%` |
| `arm` | `0.100 s` (`3 f`) | `0.333 s` (`8–12 f`) | `8%` |
| `body` / `lean` | `0.133 s` (`4 f`) | `0.467 s` (`12–16 f`) | `5%` |

---

## 3. Core Helpers in `motion.js`

- **`idle(tSec, seed, charH = 1.7)`** → `{ bob, tilt, headTilt }`
  - `bob = 0.004 * charH * sin(2π * 0.27 * tSec + phase)` (`0.8%` peak-to-peak breathing).
  - Deterministic per-character seed; logged in `render.json → seeds`.
- **`blinkAt(tSec, seed, { suppress = false } = {})`** → `0 | 0.5 | 1`
  - Global-time period **`2.0–4.0 s`**, duration **`0.09–0.11 s`**, **`15%` double-blink chance**.
  - Pass `suppress: true` for **±2 frames around expression hard-changes** and **during shock holds**.
  - **Never reset phase at shot cuts.**
- **`hop(tSec, t0, charH = 1.7, dur = 0.42)`** → `{ y, squash }`
  - `3–6 f` anticipation (`squash > 0`), parabolic rise to **`0.08 * charH`**, `6–10 f` damped spring landing.
- **`walk(tSec, t0, speed = 1.0, stride = 0.72, legLenPx = 255)`** → `{ dist, phase, swingPx, liftPx }`
  - Root X/Z translation **MUST** use `dist` (`t * speed`) tied to `stride` so planted feet do not skate.
- **`lookAt(actorPos, targetPos, { maxTiltDeg = 12, yaw = 0 } = {})`** → `{ look, lookY, headTilt }`
  - Projects 3D world target `[x, y, z]` into card space relative to actor head height.
- **`pointAt(actorPos, targetPos, side = 1)`** → `'point' | 'holdUp' | 'up'` (plus blended `{a, b, t}` quantized to `0.125`).
- **`qStep(t, step = 0.125)`** → quantized blend step (`8` steps) for card caching.

---

## 4. Lip-Sync as Jaw-Open Delta (`D6`)

Pass `talk` in `[0, 1]` quantized to **`0.25` (`4–5` levels)** on a **`0.05 s` grid**, derived from `timing.json` phonemes/syllables (not raw RMS audio amplitude):
- `talk = 0` → native expression mouth untouched.
- `talk > 0` → opens the **expression's own mouth** (e.g., `grin` widens vertically, `smirk` splits open, `frown` turns into talking grimace, `neutral` opens into rounded oval).

---

## 5. Reactors & Stage Axis (`E6`, `D10`)

- Hero actions land within **`±1 frame`** of the content word (`E2`).
- Reactors land **`+2` to `+8` frames** after the hero action word (`+0.067..0.267 s`).
- Lock a per-shot stage axis: clamp orbiting camera yaw to **`±60°`** around the stage axis so screen-left/right actors never swap unpredictably.

---

## 6. v2.5 Composite & Multi-View API (`motion.js` / `character_ext.js`)

- **`setView(facingDeg, camPos, charPos)`** → `{ bucket: 'V0'|'V1L'|'V1R'|'V2L'|'V2R'|'V3L'|'V3R'|'V4', showFace: boolean, relDeg: number }`
  - Computes horizontal `wrap180(facingDeg - camDirDeg)`. Sets `showFace = false` for `V3L`, `V3R`, and `V4`.
- **`setPose(name, phase = 0)`** → `{ legs, armL, armR, leanDeg, headTiltDeg, weight }`
  - Looks up any of the `26+` full-body poses from `FULL_BODY_POSES` (with `blendFullPose(a, b, t, steps = 4)`).
- **`setBodyLanguage(name, tSec, t0)`** → `{ pose, expr, weight, headTilt, blinkScale, breathHz, stagger }`
  - Applies one of the `10` named presets (`confident`, `shy`, `angry`, `scared`, `tired`, `smug`, `thinking`, `sneaky`, `proud`, `defeated`) across all channels using `D10` stagger curves (`eyes 2f → brows 4f → head 6f → arm 10f → weight 14f`).
- **Logging (`render.json`):** `views_exported[]`, `face_views_exported[]`, `expressions_used[]`, `card_count{}`, `blend_steps` (`4`), `back_view_scale` (`0.75`), `face_tint_map{}`, and `body_language_used[]`.
