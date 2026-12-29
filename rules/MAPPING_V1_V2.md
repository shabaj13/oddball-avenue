# Rule ID Mapping (`StyleRicksClipskit v1` → Oddball `v2.1.0`)

Fixed mapping correcting the typos noted in review (`v1 F32 → D9` instead of `F8`; `v1 E23 → E2` instead of `E4`).

| `v1` Rule | `v2.1.0` ID(s) | Notes |
|---|---|---|
| `A1–A4` | `A1–A4` | Preserved; `A4` adds copycat tracking in `A7` |
| `B5` | `B2` | Hook tightened to `9–14` words, `≤ 3.2 s` |
| `B6` | `B3, B5, B7, B8` | Split into skeleton, banned phrases, actability, tense |
| `B7` | `B8, B9, B10` | Added min 3 jokes, `1 / 8–12 s`, non-round numbers |
| `B8` | `B1` | Timed `40–65 s` hard gate overrides word count |
| `B9` | `B7, H2` | Actable clauses + physical explanations |
| `B10` | `B3, H3` | Consistent `0.3 s` post-word tail cut |
| `B11` | `B12, C3` | Pitch range `9–14 st` + stress markup |
| `C12` | `C1, C9` | Fixed: locked `voice_id`/settings (not frozen `.wav`) |
| `C13` | `C2` | Silence-only trim, zero time-stretch |
| `C14` | `C4` | `2.5:1`, `−16 LUFS` pre-master, `5–6 LU` |
| `C15` | `C5` | `−36 LUFS`, `−6 dB` duck, `+2 dB` twist lift |
| `C16` | `C6, C10` | `8 ± 2 / 10 s` + stressed-syllable protection |
| `C17` | `C7` | Final MP4 `−14.0 LUFS`, `−2.0 dBTP`, `S max ≤ −11` |
| `D18` | `D1` | Locked `rick.js` visual style |
| `D19` | `D2` | Originality check + `design_sheet_hash` |
| `D20` | `D3` | Pure white face `≥ 235/255`, unlit |
| `D21` | `D4` | Duration-weighted `≥ 3` faces in `≥ 25%` runtime |
| `D22` | `D3` | White-only glow post-grade (`screen 0.4`) |
| `D22b` | `D5` | Added 3rd category: screen-space 2D = captions only |
| `E23` | `E1, E2` | `shots.json` word-locked timeline |
| `E24` | `E2, E6` | Mandates `B + F + G + (A|D)`, `A ≥ 60%`, staggered `D` |
| `E25` | `E3, E7` | Per-shot `2–4` events; novelty `0.8–1.4 s` |
| `E26` | `E4` | No procedural syllable wiggle |
| `E27` | `E3, B7` | Visual coverage of content nouns/verbs |
| `F28` | `F1, F3, E5` | `83%` camera floor vs. `95%` combined QA pass |
| `F29` | `F2, F5, F10` | `≤ 2.2 s` comp change, `≤ 2` hard cuts, twist rule |
| `F30` | `F5, F10` | Rotating transitions, max `2×` repeat |
| `F31` | `F7` | Scale ladder (face `%` + prop `MACRO`) |
| `F32` | `D9` | No body-part-only / hat-only / cropped-face frames |
| `F33` | `F8` | Single flash reserved strictly for twist/payoff |
| `G34` | `G1` | Mean luma `0.58–0.70` (or logged `luma_override`) |
| `G35` | `G2` | `4–5` hue families, unique hero accent |
| `G36` | `G3` | Dense inked 3D sets |
| `G37` | `G4` | `3–6` signs, `≤ 4` words, `≥ 3%` frame height |
| `G38` | `G5` | `Lilita One`, `y: 1250–1350`, `x: 8–88%`, `±80 ms` |
| `H39` | `H1` | Mid-action frame 0 + beat 2 by `2.5 s` |
| `H40` | `H2` | Physical *"You see,"* explanation |
| `H41` | `H3, H4` | Spectacle payoff + twist at `60–75%` |
| `I42–I48` | `I1–I8` | Local render, `gate.ps1`/`gate.sh`, `render.json`, phone review |
| `I49–I50` | `G3, C5, C8` | Sets first + fresh music log |
| `I51` | `F9` | Camera bounds scan (`collision_check.ts`) |
| *(new)* | `A5–A8, B4–B6, B11–B12, C8–C9, D6–D8, F4, F6, I7–I8, J1–J6, K1–K3` | New `v2.1.0` rules |
