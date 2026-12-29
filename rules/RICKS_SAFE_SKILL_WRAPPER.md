# RICKS_SAFE_SKILL_WRAPPER.md

Drop this file before or with any `"Make it realistic"` set-building skill file. It overrides the skill wherever the two conflict. Read §0 first.

---

## 0 · How to use
- Load this file first, then the skill file.
- Trigger with **`make set realistic`** — not `make it realistic`.
- Precedence: **`RULES.md` (`v2.4.1`) > this wrapper > the skill**.

## 1 · Precedence
```text
RULES.md (Oddball Avenue v2.4.1)  >  this wrapper  >  the skill
```
- Any gate would be bypassed → stop, report, wait for human. Never proceed past an approval checkpoint.
- Any conflict → follow the higher document and log the deviation in `render.json → notes[]`.
- Any skill instruction to *"follow the method without asking questions"* is suspended at every gate in §7.

## 2 · Scope
- **Set building only:** architecture, ground, props, environment, lighting, atmosphere, materials.
- **Not for:** script, voice, characters, camera flight, captions, timing, delivery, final render.
- Replace any skill game-regression / HTML-handover steps with §7.

## 3 · Trigger
- Use: **`make set realistic`** (one set block per invocation, not the whole video).
- Do not trigger on: `make it realistic`.

## 4 · Determinism (`I3`)
- Every procedural generator, scatter, cloud, or random placement **MUST** use a seeded PRNG (`mulberry32(hash(projectSeed, shotId, elementName))`).
- **No `Math.random()`** anywhere in set-building code.
- Log all seeds in `render.json → seeds{}`. Per-shot seed derivation required.

## 5 · `RICKS_EXPOSURE` (overrides realistic-game exposure numbers)

### 5.1 Brightness (`G1`)
| Time | Typical game skill | Oddball / Ricks target |
|---|---|---|
| Day | `0.35–0.50` | **`0.58–0.70`** |
| Evening | `0.30–0.45` | **`0.58–0.70`** |
| Night | `0.05–0.16` | **`0.58–0.70`** *(or explicit logged `luma_override` in `render.json` for saturated indigo night tests)* |
| Reject | — | any frame **`< 0.45` or `> 0.78`** (unless `luma_override` logged) |

Measurement: mean luma of composited mid-shot still, captions excluded, sRGB `0–1`. Ignore *"black stays black"* / *"half of every object vanishes into black"*.

### 5.2 Saturation (`G2`)
- **4–5** distinct hue families per frame; hero accent hue unique in frame.
- Ignore *"nothing natural above 60% saturation"*. No single-color wash.

### 5.3 Lighting style
- Keep one strong key light for crisp form, while keeping shadow areas readable so frame mean stays in target.

### 5.4 Cards excluded from post (`D3`, `D7`)
- Unlit white face cards **MUST** stay **`>= 235 / 255`** in every sampled still.
- Post order:
  ```text
  linear render → bloom (cards masked) → AgX/ACES tone map → grade (cards masked)
  → composite cards → white-only face glow (screen 0.4) → sRGB
  ```
- Glossy rays: exclude real cards (`Light Path → Is Glossy Ray → Transparent`) and use paired mirrored duplicates below wet floors (`ART_DIRECTION.md`).
- Shadows: `visible_shadow = False` on cards; use soft contact-shadow ellipse (`D7`).
- Fog / mist: exclude cards. DoF: focus hero face plane, keep cards sharp.

### 5.5 Card contact shadow (`D7`)
- Do not use multiply-blob hacks on cards. Use the `D7` radial alpha ellipse mesh parented to feet anchor on the ground plane (`radius = 0.9 × HALF_W`, `depthWrite = false`, `visible_shadow = False`).

## 6 · Architecture Decision (pick explicitly per invocation)
- **Option A — Port to Blender *(Oddball Avenue default)*:** treat the skill as a technique library only; build in Blender 5.3.1 EEVEE (do not build a three.js scene).
- **Option B — three.js:** rebuild world in three.js (requires adapting QA/cam logs).
- **Option C — Hybrid:** generate set pieces externally, import into Blender.

## 7 · Delivery Replacement (replaces HTML handover / FPS targets)
- Local render on PC (`I1`–`I6`).
- Proxy: `540×960`, `12 fps`, captions off, motion blur off (`METRICS.md §2`).
- Mid-shot still + contact sheet inspected before full render.
- `qa_motion.py` PASS + `tools/qa/gate.ps1 -Strict` (or `gate.sh --strict`) exit `0` → `qa_report.json`.
- Versioned outputs (`_v2`, `_v3`, never overwrite).
- `render.json` complete (`seeds`, hashes, `assets.json`, `kit_version`, `browser_version`).
- Watched at `1×` with sound on a real phone (`I6`).
- Output is a rendered MP4 — never an HTML file or *"≥50 fps"* game metric.

## 8 · Asset Pinning (`C8/C10`, `J2`)
- Download and pack locally (no runtime CDN dependencies).
- Log `name`, `source_url`, `licence`, `licence_date`, and hash in `assets.json`.
- No brand logos, known characters, or trademarks (`J2`).

## 9 · Alignment Notes vs. Oddball Avenue `v2.4.1`
- Canonical rule IDs use [`RULES.md`](RULES.md) (`v2.4.1`): `I3` (seeds), `I1` (`gate.ps1`/`gate.sh`), `D2/D3/D7` (cast/faces/grounding), `G1–G2` (luma/hues), `J2` (logos/trademarks).
- Note `G6–G17` and `I9` were removed in `v2.4.1`; only `G1–G5` are active in `RULES.md`.
- Any external PDF copy truncated around upgrade 32 or with corrupted backticks must be replaced with the original full `.md` before kit extraction.

## 10 · Opening Prompt Template
```text
This is an Oddball Avenue project. RULES.md (v2.4.1) governs.
RICKS_SAFE_SKILL_WRAPPER.md governs the skill.
The skill is set-building only.

Architecture: A — port to Blender
Set: [one set block for shot sXX]
Project seed: [hex]

Follow the skill's method for set building only.
Stop at every gate in §7 of the wrapper (cast approval, check stills, gate.ps1 -Strict).
```
