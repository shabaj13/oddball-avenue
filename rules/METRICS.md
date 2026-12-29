# Oddball Avenue × Ricks-Style Shorts — METRICS

- **Version:** `2.4.1`
- **Last verified:** `2026-12-29`
- **Policy:** Zero `~` approximations in QA thresholds. Every gated metric has an exact tool and pass/hard-reject bound.

---

## 1. Automated Gate Matrix (`tools/qa/qa_gate.py`)

| Rule ID | Metric | Measurement Tool | Target (Pass) | Hard Reject (`--strict`) |
|---|---|---|---|---|
| **B1** | Word count | `qa_script.py` | `150 – 240 words` | `< 140` or `> 250` |
| **B1** | Timed script duration | `qa_timing.py` (`words.json`) | `40.0 – 65.0 s` | `< 38.0 s` or `> 65.5 s` |
| **B1** | Speech pace | `qa_timing.py` | `3.7 ± 0.3 w/s` (`3.4–4.0`) | `< 3.0` or `> 4.3 w/s` |
| **B2** | Hook words & timing | `qa_timing.py` (sentence 1) | `9–14 words`, `≤ 3.2 s` | `> 3.5 s` |
| **B5** | Banned phrases | `qa_script.py` (regex) | `0` hits | `≥ 1` hit |
| **B6** | Words per line | `qa_script.py` | `≤ 18 words/line` | `> 22 words/line` |
| **B6** | Unflagged homographs | `qa_script.py` | `0` warnings | `≥ 1` in `--strict` |
| **B9** | Joke count / cadence | `qa_timing.py` (`shots.json`) | `≥ 3` jokes, `1 per 8–12 s` | `< 3` jokes |
| **H4** | Twist placement | `qa_timing.py` (`render.json`/`shots.json`) | `60% – 75%` of runtime | `< 50%` or `> 85%` |
| **C3** | Voice pitch range | TTS / Praat → `render.json` | `9 – 14 semitones` | `< 7 st` or monotone `> 6.0 s` |
| **C4** | Voice pre-master | `ffmpeg ebur128` on voice stem | `−16.0 ± 0.5 LUFS`, `LRA 5–6 LU` | `LRA < 3` or `> 8 LU` |
| **C5** | Music bed ratio | `ffmpeg ebur128` on bed stem | `−36.0 ± 1.0 LUFS` (`−6 dB` duck) | `> −30 LUFS` |
| **C7** | Final MP4 integrated LUFS | `qa_audio.py` | `−14.0 ± 0.5 LUFS` | `< −15.5` or `> −13.0 LUFS` |
| **C7** | Final MP4 short-term max | `qa_audio.py` | `≤ −11.0 LUFS` | `> −10.0 LUFS` |
| **C7** | Final MP4 true peak | `qa_audio.py` | `≤ −2.0 dBTP` | `> −1.0 dBTP` |
| **C7** | Ending tail fade | `qa_audio.py` (last `50 ms`) | `≤ −20 dBFS` | `> −18 dBFS` |
| **C10** | SFX density | `render.json` (`sfx_count`) | `8 ± 2` hits / `10 s` | `< 4` or `> 12` / `10 s` |
| **D3** | Face luminance (`p98`) | `qa_look.py` | `≥ 235 / 255` | `< 220 / 255` |
| **D4** | 3+ chars in frame runtime | `shots.json` duration-weighted | `≥ 25.0%` runtime | `< 20.0%` |
| **D4/F7** | Min face height (9:16) | `shots.json` | hero `≥ 8%`, extras `≥ 6%` | `< 6%` |
| **D8/F9** | Collisions & cam bounds | `collision_check.ts` / bounds scan | `0` hits | `≥ 1` hit |
| **E2** | Mandatory layers | `shots.json` (`B+F+G+(A|D)`, `A≥60%`) | `100%` shots compliant | missing `B`, `F`, or `G` |
| **E3** | Visual events per shot | `shots.json` | `2–4` events/shot (`±1 f` sync) | `0` events in any shot |
| **E5** | Camera moving % *(floor)* | `motion.py` | `≥ 83.0%` | informational floor |
| **E5** | Anything moving % *(QA pass)* | `qa_motion.py` | `≥ 95.0%` | `< 95.0%` |
| **E5** | Local (non-camera) moving % | `qa_motion.py` | `≥ 91.0%` | `< 91.0%` |
| **E5** | Dead frames % | `qa_motion.py` | `≤ 4.5%` | `> 4.5%` |
| **E5** | Longest dead stretch | `qa_motion.py` | `≤ 0.70 s` | `> 0.70 s` |
| **E5** | Avg moving area % | `qa_motion.py` | `≥ 30.0%` | `< 30.0%` |
| **F2** | Composition change cadence | `qa_motion.py` (`d8 > 0.9`) | `≤ 2.20 s` / event | `> 2.20 s` / event |
| **F2** | Hard cuts | `qa_motion.py` | `≤ 2` cuts | `> 2` cuts |
| **F5** | Speed whip cadence | `shots.json` | `≤ 1` / `10 s` | `> 1` / `10 s` |
| **F6** | Safe zone & caption band | `qa_captions.py` + `qa_still.py` | `x: 8–88%`, `y: 1250–1400` | outside bounds |
| **F8** | White flash / strobe | `qa_look.py` | `0–1` (payoff), `0` in `<1s`, `≤3 Hz` | flash in `<1s` or `>3 Hz` |
| **G1** | Mean frame luma | `qa_look.py` (excl. captions) | `0.58–0.70` *(or `luma_override`)* | `< 0.45` or `> 0.78` |
| **G2** | Hue families | `qa_look.py` | `4–5` families | `< 3` families |
| **G4** | In-world 3D signs | `shots.json` | `3–6` signs (`≤4` words, `≥3%` H) | `< 2` signs |
| **G5** | Caption sync & overflow | `qa_captions.py` | `≤ 2` words, `±80 ms`, `x: 8–88%` | `> 80 ms` drift |
| **I4** | Frozen frames & jump | `qa_still.py` + `motion.py` | `0` frozen, `≤ 2%` width jump | `≥ 1` frozen frame |

---

## 2. Proxy Render Spec (`I5`)
`540 × 960` (`--scale 0.5`), `12 fps` draft / `30 fps` final motion check, **captions OFF**, **motion blur OFF**, `BLENDER_WORKBENCH` (Blender) or `--scale=0.5 --crf=28 --muted` (Remotion).

---

## 3. Scale Ladder (9:16 Frame Height %)

| Level | Metric | Range |
|---|---|---|
| `MACRO` | Named prop height | `≥ 45%` |
| `CU` | Face height | `25% – 55%` |
| `MS` | Face height | `12% – 24%` (never 2 consecutive) |
| `WS` | Face height | `6% – 11%` |
| `EWS` | Face height | `< 6%` (**prohibited** with characters) |

---

## 4. Kill List (Failures We Do Not Repeat)

| Date | Rule ID | What Failed | Root Cause | Permanent Fix |
|---|---|---|---|---|
| `2026-12-26` | `E4` | Ep7 syllable squash/shake jitter | High-frequency `speakSq` / `talkPulse` / `headNod` | Removed syllable squash; calmed `performance.ts` & `profiles.ts` |
| `2026-12-26` | `D8` | Ep7 ladder/door collisions & missing legs | Hardcoded positions disconnected from bounds | Single-source `EP7_LAYOUT` + mandatory `collision_check.ts` |
| `2026-12-29` | `I4` | RicksKit V1 EEVEE frozen `f0631–f0898` | Secondary point-lamp shadow overflow on Intel Iris Xe | `L.use_shadow = False`, `shadow_pool_size = '1024'`, frozen-frame scan |
| `2026-12-29` | `G1 / F2` | RicksKit V2 `mean_luma=0.337`, `d8=6.82s` | Deep crimson + AgX + vignette lowered brightness & histogram delta | Add logged `luma_override` or brighten post-grade + verify `d8` |
| `2026-12-29` | `G3` | V2 `lh_hood` picture lamp vertical | `g_cyl` rotated on Y instead of Z | Orient horizontal hood `(0, 0, P2)` |
