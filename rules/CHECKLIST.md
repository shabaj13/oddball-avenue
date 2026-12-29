# Oddball Avenue × Ricks-Style Shorts — PRE-SHIP CHECKLIST (`v2.4.1`)

- **Gate:** Automated items verified by `tools/qa/gate.ps1 -Strict` (or `gate.sh --strict`) → `qa_report.json` (`exit 0`).

## Automated Checks
- [ ] `B1` `150–240 words`, timed `40.0–65.0 s`, pace `3.7 ± 0.3 w/s`
- [ ] `B2` Hook `9–14 words`, spoken by `0:03.2`
- [ ] `B5` `0` banned phrases (`qa_script.py`)
- [ ] `B6` `≤ 18` words/line, `0` unflagged homographs, digits used
- [ ] `H4` Twist at `60%–75%` of runtime; *"Wait…?"* precedes it by `3–6 s`
- [ ] `C7` Final MP4: `−14.0 ± 0.5 LUFS`, `S max ≤ −11.0 LUFS`, `TP ≤ −2.0 dBTP`, tail `≤ −20 dBFS`
- [ ] `C10` `8 ± 2` SFX hits per `10 s`, `0` in last `0.5 s`, `0` on stressed syllables
- [ ] `D3` Face luminance `p98 ≥ 235/255`
- [ ] `D4` `≥ 3` faces in frame across `≥ 25%` runtime (`shots.json`)
- [ ] `D8 / F9` `0` collisions, `0` camera wall/ceiling escapes (`collision_check` exit `0`)
- [ ] `E2` Every shot has `B + F + G + (A|D)`; `A ≥ 60%` of shots
- [ ] `E3` `2–4` word-synced visual events per shot
- [ ] `E5` `qa_motion.py`: anything moving `≥ 95%`, local `≥ 91%`, dead `≤ 4.5%`, longest dead `≤ 0.7 s`, moving area `≥ 30%`, comp change `≤ 2.2 s`, hard cuts `≤ 2`
- [ ] `F6` Captions inside `y: 1250–1400`, `x: 8–88%`; faces `x: 8–88%, y: 6–72%`
- [ ] `F8` `0–1` white flash (payoff only), `0` in first `1.0 s`, strobe `≤ 3 Hz`
- [ ] `G1` Mean luma `0.58–0.70` (or logged `luma_override`), no frame `< 0.45` / `> 0.78`
- [ ] `G2` `4–5` hue families per frame
- [ ] `G4` `3–6` in-world 3D signs (`≤ 4` words, `≥ 3%` frame height)
- [ ] `G5` `≤ 2` words/caption, `±80 ms` sync, zero overflow
- [ ] `I2` `render.json`, `shots.json`, `assets.json`, `sources.json` complete (hashes, seeds, licences, copycat search)
- [ ] `I4` `0` frozen frames; no unintended cam jump `> 2%` width

## Human Review Gate
- [ ] `A1–A8` Story (person + trick + twist), 3 titles logged, copycat search done, public-record facts verified
- [ ] `B9–B10` `≥ 3` jokes (`1 / 8–12 s`), specific non-round numbers, quoted mocks `≤ 8` words with distinct voices
- [ ] `C9` First-use voice approved; first & last `0.5 s` listened to after trim
- [ ] `D1–D2 / D6–D9` Original cast approved, blinks `2–4 s`, silent mouths closed, brows visible, grounded shadows, zero body-part/hat-only frames
- [ ] `E6 / F10` Staggered non-simultaneous reactor beats; no transition repeated `> 2×`; no hard cut on music-shift twist
- [ ] `G3` Set compared side-by-side against `rules/ref/good/` & `rules/ref/bad/`
- [ ] `I5` Versioned filename (`_v2`, `_v3`); prior shipped master + proxy intact
- [ ] `I6` **Watched at `1×` with sound on a real phone**
- [ ] `J1–J6` No enabling fraud details, no logos, no unconsented voice clone, no unauthorized living-person likeness, `monetization_flag` set, zero secrets committed
