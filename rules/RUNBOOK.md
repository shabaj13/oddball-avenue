# Oddball Avenue × Ricks-Style Shorts — RUNBOOK (`v2.4.1`)

- **Normative rules:** [`RULES.md`](RULES.md) (`v2.4.1`) · **Thresholds:** [`METRICS.md`](METRICS.md) · **Ship gate:** [`CHECKLIST.md`](CHECKLIST.md) · **Cast:** [`CAST_SPEC.md`](CAST_SPEC.md) · **Perf API:** [`PERF_API.md`](PERF_API.md) · **Wrapper:** [`RICKS_SAFE_SKILL_WRAPPER.md`](RICKS_SAFE_SKILL_WRAPPER.md) · **ID map:** [`MAPPING_V1_V2.md`](MAPPING_V1_V2.md)

---

## 0 · How to Use This File

Every step uses the house shape: **`Fixes / Use / Not / Do / Check / Cost / Rules / Gate`**.
- Step IDs (`S1–S39`) are stable. Cite them in commit messages, `render.json → notes[]`, and `qa_report.json`.
- Steps run in order. A gate failure stops the line — fix, re-run, then continue.
- `NEVER` rules cannot be waived. Deviations from a `SHOULD` rule go in `render.json → notes[]` with the step ID.

### Blocking Gates
| Gate | Meaning | Blocks |
|---|---|---|
| **`D2`** | Original cast design approved + `design_sheet_hash` logged | Any shot build (`S12+`) |
| **`I1` (`gate.ps1 -Strict`)** | Automated `qa_report.json` exit `0` | Ship |
| **`I6`** | Phone review at `1×` with sound passed | Ship |
| **`J5`** | Secrets scan clean (no keys, `.env`, or raw voice committed) | Commit |
| **Check Stills** | Mid-shot / keyframe stills visually inspected | Full render |

### Existing vs. Planned Tools in This Repo
- **Live & runnable today:** `tools/qa/gate.ps1`, `tools/qa/gate.sh`, `qa_gate.py`, `qa_script.py`, `qa_timing.py`, `qa_audio.py`, `qa_look.py`, `qa_captions.py`, `qa_still.py`, `motion/qa_motion.py` (+ `motion/motion.py`), `export.mjs` (`--pose-sheet`).
- **Planned / manual for now:** `qa_cast.py`, `tools/proxy.sh`, automatic `cam_log.json` / `perf_log.json` emitters (handled via Blender check stills, `cache_manifest.json`, and `qa_still.py --frames-json`).

---

## Phase 1 · Setup (`S1–S2`)

### S1 — Project scaffold
```text
Fixes  : ad-hoc folder, missing manifest, untraceable renders
Use    : start of every video (after confirming 3D vs 2D per K1)
Not    : never skip
Do     : create project dir with script.txt, timing/words.json, voice.mp3,
         captions.ass, shots.json, render.json, sources.json, assets.json,
         work/stills/, work/qa/, blender/data/cards/, blender/data/tex/
Check  : folders & schema files exist (from rules/schemas/*.example.json)
Cost   : free
Rules  : I2, I5, K1
Gate   : preflight of gate.ps1
```

### S2 — Seeds & `render.json`
```text
Fixes  : non-reproducible renders, silent drift between runs
Use    : before any generation
Not    : never
Do     : generate project_seed (16 hex chars); write render.json:
         { version: "2.4.1", project_seed, git_commit, kit_version,
           fps: 30 (60 for new high-fps masters), luma_override: null, notes: [] }
         derive per-shot seeds via hash(project_seed, shot_id, element)
         zero Math.random() in set-building code
Check  : no Math.random() in set/export scripts; seeds present in render.json
Cost   : free
Rules  : I2, I3, RICKS_SAFE_SKILL_WRAPPER §4
Gate   : seeds present in render.json
```

---

## Phase 2 · Story (`S3–S6`)

### S3 — Story selection & copycat check
```text
Fixes  : explainer-itis, saturated topics, unverifiable stories
Use    : before scripting
Not    : never skip
Do     : pick 1 named person + 1 clever trick/loophole + 1 twist (A1–A2)
         search YouTube for copycats (A7); log date + top 3 competing titles
Check  : hero named, trick 1 sentence, real reversal, copycat check logged
Cost   : low
Rules  : A1, A2, A7
Gate   : copycat check logged in render.json
```

### S4 — Script
```text
Fixes  : weak hook, unactable lines, banned phrases, CTA endings
Use    : after S3
Not    : before verifying sources (S5 runs alongside)
Do     : write script.txt (B1–B12):
         - 150–240 words, 40–65 s timed (verified in S9)
         - hook 9–14 words, complete by 3.2 s
         - 1 sentence/line, <= 18 words/line, digits for numbers
         - present tense, specific non-round numbers, >= 3 jokes (1 / 8–12 s)
         - hero named <= 15 s; recurring named story object
         - quoted mocks <= 8 words; no banned phrases; physical callback ending
Check  : python "d:\Oddball Avenue\tools\qa\qa_script.py" script.txt → exit 0
Cost   : medium
Rules  : B1–B12, K2
Gate   : qa_script.py green
```

### S5 — Source verification & legal flag
```text
Fixes  : unverifiable claims, legal/advertiser exposure
Use    : alongside S4
Not    : never
Do     : log every claim in sources.json (claim, source_type, url, date, quote)
         no operational fraud how-to (J1); no living-person likeness risk (J6)
         set monetization_flag (true for con/scam/gambling/heist, J4)
Check  : sources.json non-empty; monetization_flag set in render.json
Cost   : low–medium
Rules  : A8, J1, J4, J6
Gate   : sources.json complete
```

### S6 — Title candidates
```text
Fixes  : weak packaging
Use    : after script locks
Not    : before S3–S4
Do     : write 3 hit-pattern titles; log all 3 in render.json; choose strongest
Check  : 3 candidate_titles logged
Cost   : free
Rules  : A4
Gate   : candidate_titles logged
```

---

## Phase 3 · Voice & Timing (`S7–S10`)

### S7 — TTS render
```text
Fixes  : voice swaps, mismatched settings
Use    : after S4 locks
Not    : before first-use voice approval (C9)
Do     : render full script with 1 approved voice_id + model + settings set
         log voice_id, voice_model, voice_settings_sha256 in render.json
Check  : single voice across entire video; settings hash logged
Cost   : low
Rules  : C1, C9, B12
Gate   : voice lock confirmed
```

### S8 — Tighten (silence-only)
```text
Fixes  : breath gaps, dead air, clipped words
Use    : after S7
Not    : never replace script trimming with speed-up
Do     : python tools/tighten_voice.py voice.mp3 voice_tight.wav
         listen to first 0.5 s and last 0.5 s
Check  : zero clipped words; duration matches word count
Cost   : low
Rules  : C2
Gate   : ear-check
```

### S9 — Timing extraction
```text
Fixes  : caption drift, off-word action beats
Use    : after S8
Not    : before S8
Do     : python tools/timing.py voice_tight.wav script.txt --out work
         python "d:\Oddball Avenue\tools\qa\qa_timing.py" work/words.json --script script.txt
Check  : 40–65 s, 3.7 ± 0.3 w/s, hook <= 3.2 s, twist at 60–75%
Cost   : low
Rules  : B1, B2, H4
Gate   : qa_timing.py green
```

### S10 — Voice compression & pre-master
```text
Fixes  : uneven loudness, clipping, monotone delivery
Use    : after S9
Not    : before timing locks
Do     : compress 2.5:1 (-18 dB thr, 5 ms atk, 100 ms rel)
         normalize voice stem to -16.0 ± 0.5 LUFS, LRA 5–6 LU, TP <= -2 dBTP
         pitch range 9–14 st; monotone run <= 6 s
Check  : ffmpeg ebur128 on voice stem matches targets
Cost   : low
Rules  : C3, C4
Gate   : voice pre-master targets green
```

---

## Phase 4 · Cast (`S11–S13`)

### S11 — Cast design sheet
```text
Fixes  : recycled cast, brand collision
Use    : before any shot build
Not    : never build first and approve later
Do     : design original cast in <slug>_cast.js (D1–D2); check side-by-side
         against prior casts; log cast_palette + design_sheet_hash + date
Check  : D2 approval recorded; unique hero accent hue
Cost   : medium
Rules  : D1, D2
Gate   : D2 — blocks S12+
```

### S12 — Rig build (`toon.js` v2.4.x)
```text
Fixes  : wrong proportions, neck gap, cross-set arm clip, lip-sync wiping expr
Use    : after S11 approval
Not    : before approval
Do     : patch/build toon.js per CAST_SPEC.md:
         - ADULT { HALF_W: 66 (W: 132), BH: 225, LL: 255, H: 670 } U
         - KID   { HALF_W: 62 (W: 124), BH: 170, LL: 175, H: 535 } U
         - HEAD  { rx: 102, ry: 95 } U; NECK_OVERLAP = 0.28 * ry (26.6 U)
         - true neck-joint pivot (0, bodyTop); headTilt clamped ±12°
         - asymmetric squash ∈ [-0.06, +0.12]
         - 21 expressions, brow override, brow inset >= 10 U, look/lookY
         - jaw-open delta lip-sync; global-time blink 2–4 s / 0.09–0.11 s
         - 12 arms, qStep(0.125), cross-depth-set swap at t=0.5
         - split rendering layers ('body' | 'face')
Check  : node --check toon.js; visual check of neck/brow/depth order
Cost   : medium
Rules  : D1, D3, D5, D6, D10, D11
Gate   : rig checks clean
```

### S13 — Pose-sheet regression
```text
Fixes  : silent regressions across episodes
Use    : after S12 and after every toon.js change
Not    : never skip on a new cast
Do     : node export.mjs --pose-sheet data
         emits 12 arms × 21 exprs + 6-pair blend strip (incl. hip<->hold)
         log SHA-256 hash in render.json
Check  : inspect grid + blend_strip_check; zero brow clip / torso clip
Cost   : low
Rules  : D11, CAST_SPEC §6
Gate   : pose_sheet_hash logged
```

---

## Phase 5 · Set Building (`S14–S23` — Wrapper Domain)

Precedence: **`RULES.md` (`v2.4.1`) > [`RICKS_SAFE_SKILL_WRAPPER.md`](RICKS_SAFE_SKILL_WRAPPER.md) > external skill**.
*(Note: `G6–G17` and `I9` were removed in `v2.4.1`. Follow `G1–G5`, `D3`, `D7`, and wrapper §5.)*

- **S14 — Set blockout:** `1 unit = 1 m` (adult `1.75 m`); camera flight corridor, hero face `≥ 8%` H, safe area `x: 8–88%`, `y: 6–72%`, stage axis `±60°`. Gate: corridor stills.
- **S15 — Architecture & trim:** seeded procedural modular buildings/rooms; no cloned neighbors. Gate: stills.
- **S16 — Ground & surface:** real-world texture scale; contact-shadow ellipses bound at feet (`D7`); world props 3D inked (`D5`). Gate: scale/grounding stills.
- **S17 — Props & clutter:** `3–6` corner props minimum; zero face occlusion `> 15%` (`D9`). Gate: stills.
- **S18 — Signs (`G4`):** `3–6` in-world 3D signs/video, `≤ 4` words, letter height `≥ 3%` H, zero logos (`J2`). Gate: stills.
- **S19 — Living environment (`E2`, `E7`):** dust/steam/flicker/crowd/sway in every shot so `local moving ≥ 91%`. Gate: `qa_motion.py`.
- **S20 — Lighting (`G1`, `G2`):** strong readable key + saturated hues (`4–5` hue families); mean luma **`0.58–0.70`** (or logged `luma_override` for moody/night tests). Gate: `qa_look.py`.
- **S21 — Sky & atmosphere:** depth haze matched to horizon; exclude unlit cards from fog/mist tint (`D3`). Gate: stills with cards.
- **S22 — Ink outlines:** match 3D prop outline weight visually to 2D card ink (`D11`). Gate: mixed still inspection.
- **S23 — Pre-card world grade:** linear → selective bloom (cards masked/calibrated) → `AgX`/`ACES` → grade → cards → white-only face glow (`screen 0.4`) → sRGB; verify **`white_face_p98 ≥ 235/255`** (`D3`). Gate: `qa_look.py`.

---

## Phase 6 · Cards & Camera (`S24–S27`)

### S24 — Split card export (`body` + `face`)
```text
Fixes  : soft macro shots, wasted canvas padding, cache misses
Use    : after S12–S13
Not    : before pose-sheet check
Do     : node export.mjs data
         - body card: EXPORT_SCALE=1.87 (~1253 px adult height), tight trim + 8%
         - face overlay: transparent, tight trim + 12%
         - WebP q=0.95 (or lossless), hash-named files (body_/face_<sha12>.webp)
         - logs cache_manifest.json (browser_version, toon hash, hit rates, palette)
Check  : cache_manifest.json present; macro crops sharp
Cost   : medium
Rules  : D11, I3
Gate   : manifest complete
```

### S25 — Blender card placement (`e_cards_cam.py` / `f_drive.py`)
```text
Fixes  : floating cards, slab shadows, edge-on puddle slivers, z-fighting
Use    : after S24
Not    : before scene camera exists
Do     : feet-anchor pivot; yaw-only billboard; ±12° tilt clamp;
         face overlay offset +0.012 m along normal (zero z-fighting);
         visible_shadow=False; radial contact-shadow ellipse on floor;
         glossy-ray exclusion + paired mirrored body+face cards below wet road;
         gentle DoF (f/5.0–7.1) focused on hero face plane
Check  : check stills show grounded shoes, inverted faces in puddles, p98 >= 235
Cost   : medium
Rules  : D3, D7, D8
Gate   : check stills + qa_look.py
```

### S26–S27 — Camera flight & bounds (`F1–F10`)
- One continuous flight (`≥ 83%` camera moving floor; `≥ 95%` combined QA pass), eased arrival (`0.3–0.6 s`) → drift (`±1–3°` roll on drift only, `0°` on `K3`), composition change `≤ 2.2 s`, hard cuts `≤ 2` on word onsets, scale ladder (`≥ 3` levels / `15 s`), elevation `±15°` when faces visible, stage axis `±60°`, `0` wall/ceiling escapes (`collision_check` / bounds check).

---

## Phase 7 · Performance (`S28–S30`)

- **S28 — Action timeline (`E1–E3`):** `shots.json` word-locked `2–4` events/shot (`±1 f` hero onset), `B + F + G + (A|D)` mandatory (`A ≥ 60%`).
- **S29 — Performance timeline (`D6`, `D10`):** via `motion.js` (`idle`, `blinkAt`, `walk`, `hop`, `react`, `say`, `lookAt`, `pointAt`, `staggerCurve`); per-character seeds; zero idle mouth movement.
- **S30 — Reactors & crowd (`D4`, `E6`):** `≥ 3` faces in frame across `≥ 25%` runtime; staggered non-simultaneous reactor (`+2–8 f`) in every 2+ char shot; hero face `≥ 8%` H, extras `≥ 6%` H.

---

## Phase 8 · Audio (`S31–S33`)

- **S31 — Music (`C5`, `C6`, `C8`):** fresh lyric-free track, audible `≤ 0.3 s`, `-36 LUFS` bed ducked `-6 dB` under speech, twist crossfade `0.3–0.5 s` (`+2 dB`), licensed in `assets.json`.
- **S32 — SFX (`C10`):** real files, `8 ± 2` hits / `10 s`, `-12 dB` under voice (`-4 dB` duck), none on stressed syllables, none in last `0.5 s`.
- **S33 — Master (`C7`):** final MP4 `-14.0 ± 0.5 LUFS`, short-term max `≤ -11.0 LUFS`, `TP ≤ -2.0 dBTP`, `0.3 s` fade (`tail ≤ -20 dBFS`). Gate: `qa_audio.py`.

---

## Phase 9 · Captions (`S34`)

- `captions.ass`: `1–2` words, **Lilita One**, white fill, `9 px` black outline, centered at `y: 1250–1350`, `x: 8–88%`, `±80 ms` sync (`G5`). Gate: `qa_captions.py`.

---

## Phase 10 · Render, QA & Log (`S35–S39`)

- **S35 — Proxy (`METRICS §2`):** `540×960`, `12 fps`, captions off, motion blur off (`BLENDER_WORKBENCH` or Remotion `--scale=0.5`).
- **S36 — Stills + contact sheet:** render check stills before full sequence; inspect faces, grounding, reflections, safe area, signs. Gate: visual sign-off blocks full render.
- **S37 — Full render + unified QA gate (`I1`):** render `1080×1920` (`--resume`), mux & master, then run:
  ```powershell
  & "d:\Oddball Avenue\tools\qa\gate.ps1" -Video "episodes\<ep>.mp4" -Script "script.txt" -Words "work\words.json" -Captions "work\captions.ass" -Shots "shots.json" -RenderMeta "render.json" -Assets "assets.json" -Sources "sources.json" -Sheet "work\safe_sheet.png" -Out "work\qa_report.json" -Fps 30 -Strict
  ```
  (Bash: `./tools/qa/gate.sh ... --strict`). Must exit `0`.
- **S38 — Phone review (`I6`):** watch final MP4 at `1×` with sound on a real phone (stranger test: name the #1 give-away, fix, re-watch).
- **S39 — Analytics & Kill List (`I7–I8`):** log `24 h` / `72 h` metrics in `logs/uploads.csv` (1 changed variable per upload); log failures with `rule_id` in `METRICS.md §4`.

---

## Quick-Reference Numbers (`RULES.md` `v2.4.1`)

| Item | Value | Rule |
|---|---|---|
| Scale | `383 U = 1 m`; Adult `670 U = 1.75 m`; Kid `535 U` | `CAST_SPEC` |
| Head / neck | `102 × 95 U`; `NECK_OVERLAP = 0.28·ry` (`26.6 U`), pivot `(0, bodyTop)` | `D10` |
| Card export | `1.87×` (`~1253 px` body), split `face` `+0.012 m`, WebP `≥ 0.95` | `D11` |
| Mean luma | `0.58–0.70` (reject `< 0.45` / `> 0.78`, or `luma_override`) | `G1` |
| Hue families | `4–5` per frame; unique hero accent | `G2` |
| Face luma | `≥ 235 / 255` post-grade | `D3` |
| Face sizes | Hero `≥ 8%`, extras `≥ 6%`, `3+` faces `≥ 25%` runtime | `D4` |
| Blink | `2.0–4.0 s` period, `0.09–0.11 s` dur, `15%` double, global clock | `D6` |
| Walk stride | `0.40·LL / 383` (`0.266 m` adult, `0.183 m` kid) | `CAST_SPEC §5` |
| Motion QA | `≥ 95%` moving, `≥ 91%` local, `≤ 4.5%` dead, `≤ 0.7 s`, `≥ 30%` area | `E5` |
| Camera | `≤ 2.2 s` comp change, `≤ 2` hard cuts, `±15°` elev, `±60°` yaw | `F1–F10` |
| Signs / Captions | `3–6` 3D signs (`≤ 4` words); `1–2` word captions `y: 1250–1350` | `G4–G5` |
| Script / Twist | `150–240` words, `40–65 s`, hook `≤ 3.2 s`, twist `60–75%` | `B1–B2, H4` |
| Audio | Voice `-16 LUFS`, bed `-36 LUFS`, SFX `8±2 / 10 s`, master `-14 LUFS / -2 dBTP` | `C1–C10` |
