# Oddball Avenue × Ricks-Style Shorts — RULES

- **Version:** `2.4.1`
- **Last verified:** `2026-12-29`
- **Supersedes:** `v2.4.0` (removed `G6–G17` look rules & `I9` checkpoint rule per user request; kept `G1–G5` and `D1–D11`)
- **Scope:** Normative rules only (`MUST` / `SHOULD` / `NEVER` / `MAY`). Thresholds live in [`METRICS.md`](METRICS.md). Commands live in [`RUNBOOK.md`](RUNBOOK.md). Pre-ship gate lives in [`CHECKLIST.md`](CHECKLIST.md). Character specs are split into [`CAST_SPEC.md`](CAST_SPEC.md), [`PERF_API.md`](PERF_API.md), and [`ART_DIRECTION.md`](ART_DIRECTION.md).
- **Change & Retirement Policy:** Additions append the next free ID in the section. Retired rules keep their ID and are marked **`RETIRED`** — `NEVER` renumber, `NEVER` reuse.
- **Zero-Approximation Policy:** `~`, *"about"*, and *"roughly"* are forbidden in Sections `A–K`. Subjective craft guidance lives strictly in **Aesthetics Notes**.

---

## Tags & Conflict Precedence

| Tag | Meaning |
|---|---|
| `MUST` | Ship-blocking. Fails `gate.ps1` / `gate.sh`. |
| `SHOULD` | Deviation allowed only with written reason in `render.json → notes[]`. |
| `NEVER` | Hard prohibition. |
| `MAY` | Optional, discretionary. |

If two rules conflict on a tight shot or render, **higher priority wins** — break the lower row, never the higher row:

1. **Legal, Brand Safety & Secrets (`J*`)** — never broken.
2. **Face Legibility & Caption Readability (`D3`, `D4`, `F6`, `G5`)** — never crop a face or bury text under Shorts UI.
3. **Voice Intelligibility & Loudness (`C*`, `D6`)** — break SFX density or music lift before breaking clear speech.
4. **Story Structure & Hook (`A*`, `B*`, `H*`)** — protect hook clarity and twist timing.
5. **Zero Penetration & Grounding (`D7`, `D8`, `F9`)** — never ship floating/intersecting cards or props.
6. **Motion Continuity & Pacing (`E*`, `F1–F5`, `F10`)** — shorten a shot or swap a transition before parking dead.
7. **Look Density & Aesthetics Notes (`G*`, bottom section)** — break last.

---

## A. Idea, Title & Fact Integrity

- **A1 `MUST`** Tell a **story**: one named person, one clever trick or loophole, and one twist.
- **A2 `NEVER`** Ship a generic explainer, listicle, *"did you know"*, or school-lesson framing.
- **A3 `SHOULD`** Stay inside proven lanes: cons, gambling, lotteries, betting, heists, loopholes, scams, fortunes, or old tech/psychology with a named person and trick.
- **A4 `MUST`** Write **3 candidate titles** using hit patterns (*"The X That Did Something Impossible"*, *"Why Perfect X Doesn't Work"*, *"The Rule Nobody Expected"*, *"Why [Group] Did [Odd Thing]"*, *"The X That Breaks a Law"*). Ship the strongest and log all 3 in `render.json`.
- **A5 `MUST`** Name the **hero** within the first **15.0 s** and establish one **named recurring story object** that appears in both the hook and the payoff.
- **A6 `MUST`** Attribute contested or legal claims in-script (*"according to court records"*, *"according to [publication]"*). `NEVER` state an allegation unsupported by the cited source.
- **A7 `MUST`** Search YouTube for copycats before scripting. If saturated, pick a fresher angle or another story. Record `search_date` and the top **3 competing titles** in `render.json`.
- **A8 `MUST`** Record every factual claim in **`sources.json`** (`claim, source_type, url, access_date, quote`).

---

## B. Script & TTS Safety

- **B1 `MUST`** Script length **150–240 words**. **Hard gate:** timed duration **40.0–65.0 s** measured from `words.json` (never estimated from script). Pace target **3.7 ± 0.3 words/s**. If timed audio exceeds `65.0 s`, cut a sentence — `NEVER` time-stretch or speed up TTS to fit. *(Note: legacy Ep7 ~40 s cut has 107 words at 2.69 w/s and is grandfathered as non-passing until rewritten; all new episodes must hit 150–240 words.)*
- **B2 `MUST`** Hook (sentence 1) = **9–14 words**, fully spoken by **`0:03.2`**. Uses action + absurd detail, paradox, *"you"* challenge, or rule-legend, passing triple hook (context, lean, snapback). Zero greetings or *"imagine"*.
- **B3 `MUST`** Skeleton in order: Hook → *"You see,"* context → mockery in short quoted jokes → time-marker escalation → *"Wait…?"* beat → twist → *"You see,"* + everyday analogy → final physical callback image. Ending cuts **`0.3 s` after the last spoken word**.
- **B4 `MUST`** **Quoted jokes:** **≤ 8 words** each, voiced with a distinct speaker preset or pitch shift so mockery reads as separate people.
- **B5 `MUST`** **Banned phrases (`NEVER`):** *"In this video"*, *"Let's dive in"*, *"mind-blowing"*, *"you won't believe"*, *"part 2"*, *"like and subscribe"*, *"comment below"*, *"follow for more"*, *"here's the kicker"*, or any CTA / end card. Enforced by `qa_script.py`.
- **B6 `MUST`** **TTS-safe writing:** no ambiguous homographs (*lead, wind, read, live, tear, bass, bow, minute, close, does*) without unambiguous context/phonetic rewrite; write numbers as **digits**; no parentheses, no semicolons, no mid-sentence em-dashes; **one sentence per line**, **max 18 words per line**.
- **B7 `MUST`** Every line contains an **actable verb** or visible story object. `NEVER` place two consecutive abstract sentences.
- **B8 `SHOULD`** Present tense throughout; address *"you"* where natural inside the story.
- **B9 `MUST`** **Joke density:** minimum **3 hyperbolic jokes** per video, **1 per 8–12 s** measured against `words.json`.
- **B10 `MUST`** **Specific numbers:** use concrete, non-round numbers (*"39 feet"*, *"47 scratches"*). `NEVER` vague fillers (*"many"*, *"a lot"*, *"a long distance"*).
- **B11 `MUST`** **Line-to-shot mapping:** one `4–6 s` script line = **one story beat** subdivided into **2–3 camera compositions** so composition change stays `≤ 2.2 s` (`F2`).
- **B12 `MAY`** Mark **1 stressed word per sentence** and **1 short shouted line at the twist** using the TTS engine's supported markup tags.

---

## C. Voice, Music & Audio

- **C1 `MUST`** **One locked voice per video:** one approved `voice_id` + `model` + settings JSON. A new script = a new render from that same `voice_id` and settings. `NEVER` swap voice mid-video, and `NEVER` change `voice_id`/settings between videos without re-approval. Log `voice_id`, `model`, and SHA-256 of settings JSON in `render.json`.
- **C2 `MUST`** Tighten pauses with **silence-only trimming** (`tighten_voice.py`). `NEVER` clip a word onset or tail. `NEVER` time-stretch speech.
- **C3 `MUST`** Expressive delivery: log TTS/Praat pitch range in `render.json` (**9–14 semitones**). Monotone run **`> 6.0 s`** = fail.
- **C4 `MUST`** Compress voice (**2.5:1**, threshold **−18 dB**, attack **5 ms**, release **100 ms**) → short-term loudness variation **5–6 LU** (BS.1770, 3 s window) at **−16.0 ± 0.5 LUFS** pre-master (`TP ≤ −2.0 dBTP`).
- **C5 `MUST`** Music bed: **lyric-free**, real licensed file, **new track every video**, starts **≤ 0.3 s** (no intro), **−36.0 ± 1.0 LUFS** baseline with sidechain ducking **−6 dB** extra under speech, **0.3–0.5 s crossfade** + **+2 dB lift** at the twist, **0.3 s fade-out** at video end (`0.3 s` after last word, zero hard-stop click).
- **C6 `MUST`** SFX level & placement: **real licensed files only for shipped masters** (no code-synthesized beeps; legacy `audio/sfx_lib.py` is deprecated/draft-only). **−28 LUFS** (`−12 dB` relative to voice), ducked **−4 dB** under speech. `NEVER` overlap a stressed syllable; **0 SFX in the final 0.5 s**.
- **C7 `MUST`** Measure loudness on the **final muxed MP4** (not stems): **−14.0 ± 0.5 LUFS** integrated, short-term max **≤ −11.0 LUFS**, true peak **≤ −2.0 dBTP**. Video ends **`0.3 s`** after the last spoken word (consistent with `B3`).
- **C8 `MUST`** Record every music track, SFX file, and font in **`assets.json`** (`name, type, source_url, license, license_date`). Keep `assets.json` tracked in git. Credit CC-BY tracks in description.
- **C9 `MUST`** First use of any voice requires an **approved sample** (log `voice_approval_date` in `render.json`). Listen to the first and last **0.5 s** of every trimmed voice file to verify zero clipped syllables.
- **C10 `MUST`** **SFX density budget:** **8 ± 2 hits per 10 s** (`6–10` per `10 s`), budgeted as **1 action-locked hit per story action + 1 whoosh per scene change + 1–2 accents per joke**.

---

## D. Characters, Cast & Face Acting

- **D1 `MUST`** Locked graphic style: round white head, thick dark-brown brush outline (`5–7%` head width, heavier at bottom), pear body, chunky limbs, expressive eyes, thick arched brows, wide D-grin / frowns, hats worn on the crown.
- **D2 `MUST`** **Original cast every video:** side-by-side originality check against existing channel casts (never match palette, hats, or silhouette). Log `design_sheet_hash` and approval date before building shots.
- **D3 `MUST`** **Pure white faces:** unlit cards unaffected by scene lights, fog, mist, or color grades. Face luminance **≥ 235/255** on sampled stills. White-only face glow (`screen`, opacity `0.4`) is applied **after** grading. *(Cards in the camera focus plane stay razor-sharp; background depth blurs naturally.)*
- **D4 `MUST`** **Extras & layered blocking:** **≥ 3 characters with faces fully in frame** in **≥ 25% of total runtime** (duration-weighted, counted from `shots.json`). Layering: **1 foreground reactor, hero mid-ground, extras background**. Every visible face **≥ 6% of frame height** (hero face **≥ 8%**).
- **D5 `MUST`** **Three strict asset categories:**
  1. **2D character cards** (characters **plus character-attached hand props** such as umbrella/mug/cash/envelope and character-attached FX such as sweat drop, blush, anger vein — matching world ink weight and palette per [`ART_DIRECTION.md`](ART_DIRECTION.md)).
  2. **3D world geometry with ink outline** (all free-standing/world props, coins, bills, smoke, dust, sparkles, signs, labels, flash rings, and all in-world text).
  3. **Screen-space 2D overlay** (captions **only**).
- **D6 `MUST`** **Face mechanics (all times in seconds, global-time phase — never reset on cuts):**
  - Blink every **2.0–4.0 s**, duration **0.09–0.11 s**, **15%** double-blink chance; suppressed **±2 frames** around expression hard-changes and during shock holds. `NEVER` both eyes closed **> 0.3 s**.
  - Lip-sync applies a **jaw-open delta** to the expression's native mouth (preserving `grin`, `smirk`, `frown`, etc.), quantized to **`4–5` openness levels on a `0.05 s` grid**, driven from `timing.json` — zero idle mouth movement.
  - Brows visible in **every** emotional state, clamped **≥ 10 px inside the head outline** (never clipped by shock lift or glasses frame).
  - **`lookAt(worldTarget)`** drives horizontal `look`, vertical `lookY`, and eye→head lag so the **eye-line** points at the active story object/speaker — except **1 direct-to-camera beat in the hook** and **1 at the payoff**.
- **D7 `MUST`** **Card grounding, shadows, billboard pivot & wet reflections:**
  - Every card pivots at its **feet anchor** (`anchorX, anchorY`), **never** the card center.
  - Set `visible_shadow = False` on card planes (no rectangular slab shadows). Pair every character with a **soft radial contact-shadow ellipse** under the feet (`radius = 0.9 × BW`, `depthWrite = false`, `visible_shadow = False`) and a **4–6 px** subtle separation shadow on overlap.
  - On reflective wet/polished floors, exclude real cards from glossy rays (`Light Path → Is Glossy Ray → Transparent`) and place a **mirrored duplicate card below the floor** (negative vertical scale, billboarded to main camera) so puddle reflections show full faces instead of edge-on slivers.
  - Clamp camera elevation to **±15°** when faces are on screen (or tilt card to camera clamped to **±12°** pivoted at feet anchor). Exclude cards from heavy DoF blur or focus squarely on the hero face plane.
- **D8 `MUST`** **Zero penetration & sitting constraint:** cards and carried props `NEVER` intersect solid 3D props without an occlusion mask or valid contact offset (verified by `collision_check` before render). In `pose: 'sit'`, align hips via `seatHeight` and keep seats facing camera (no side-view billboard sitting).
- **D9 `MUST`** **No body-part-only or occluded-face frames:** `NEVER` frame feet, legs, torso, or hat alone without a face or named story object. Automated `qa_still.py` checks both **face-region occlusion** (when `faceBox` metadata is present) and **downscale legibility at `6%` frame height**.
- **D10 `MUST`** **Channel staggering & anticipation/settle (see [`PERF_API.md`](PERF_API.md)):**
  - Never snap every channel on the same frame. Default arrival lag & overshoot: **eyes `2 f` (0%)**, **brows `3–4 f` (5–8%)**, **mouth on phoneme (0%)**, **head tilt `5–8 f` (8–10%)**, **arm pose `8–12 f` (6–10%)**, **body lean/weight `12–16 f` (4–6%)**.
  - Shocks & hops require **3–6 f anticipation** + **6–10 f damped spring settle**. Clamp `headTilt` to **±12°** with **≥ 20% `ry` head–torso overlap** (pivot at `hcy + ry × 0.95`, never fixed px).
  - Lock a per-shot stage axis (camera yaw **±60°**) so orbiting never swaps screen-left/right actors.
- **D11 `MUST`** **Ink-weight parity, trimmed card resolution & reproducible caching:**
  - Match 3D prop outlines (screen-space Line Art / distance-compensated Solidify at **`0.9–1.1%` frame width**) to 2D card outline weight.
  - Trim exported cards to **content bounding box + 8% margin**, export `{anchorX, anchorY, cardW, cardH, pxPerMetre, faceBox}`, render at **≥ 1.1× max on-screen character height** (`≥ 1250 px` for macro shots), quantize blend `t` to **`0.125` (`8` steps)**, use **WebP quality ≥ 90 / lossless**, and log `browser_version` + `cache stats` + `palette signature` + `toon.js` hash + `seeds` in `render.json`.
  - Commit a hashed **pose-sheet regression** (`12 arm poses × 21 expressions`) whenever `toon.js` changes.

---

## E. Motion & Per-Shot Visual Budget

- **E1 `MUST`** Author a word-locked **`shots.json`** manifest before rendering (schema: [`schemas/shots.example.json`](schemas/shots.example.json)).
- **E2 `MUST`** **Mandatory layers per shot (≥ 4 of 7 total):**
  - **Always required:** **B** (face acting) + **F** (living environment) + **G** (parallax) + **at least one of A** (story action) **or D** (reactors).
  - **A (story action)** required in **≥ 60% of shots**.
  - **Optional additive:** **C** (body idle), **E** (3D props/FX).
  - `NEVER` carry a shot on camera motion alone.
- **E3 `MUST`** **Per-shot visual-event budget:** **2–4 distinct visual events per shot**, each onset landing within **±1 frame** of a content word. Every content noun/verb is either shown or covered by the shot's main action.
- **E4 `NEVER`** Procedural filler (beat-pulsed syllable nods, rhythmic hops, or wiggle-as-acting).
- **E5 `MUST`** **Design floor vs. QA pass mark:** Camera moving **≥ 83%** of frames = **camera design floor**; **≥ 95%** *"anything moving"* = **combined QA pass mark** (all 7 layers).
- **E6 `MUST`** **Non-simultaneous reactors:** every shot with **2+ characters** includes **≥ 1 reactor beat (Layer D)** staggered **not simultaneously** with the hero's main action (e.g., `+4` to `+7` frames lag).
- **E7 `SHOULD`** **Novelty cadence:** start a new action, prop move, entrance, or FX beat every **`0.8–1.4 s`**.

---

## F. Camera, Transitions, Safe Zones & Scale Ladder

- **F1 `MUST`** One continuous camera per room/set. Fast eased arrival (**0.3–0.6 s**) → slow continuous drift. `NEVER` park stationary.
- **F2 `MUST`** **New composition every ≤ 2.2 s** via camera moves (not cuts). **Hard cuts ≤ 2 per video**, strictly on word onsets.
- **F3 `MUST`** **Roll:** **±1–3°** during **slow drift only** — `NEVER` during fast arrival glides. *(Overridden to `0°` on Ep7 Remotion masters per `K3`.)*
- **F4 `MUST`** **No direction reversal within 0.4 s**, and `NEVER` start and end a shot/glide on the identical composition.
- **F5 `MUST`** **Transition limits:** max **1 speed whip per 10 s**; rotate through moving dissolve, pull-back reveal, tilt-up, follow object, orbit, foreground wipe, push-through, iris, speed whip, cutaway.
- **F6 `MUST`** **9:16 Safe Zones (`1080×1920`):**
  - Faces & essential story objects inside **`x: 8%–88%`**, **`y: 6%–72%`**.
  - **Caption band reserved:** **`y: 1250–1400 px`** (`65%–73%`), horizontal bounds **`x: 8%–88%`**.
  - **Shorts UI dead zones (`NEVER` essential content):** bottom **22%** (`y > 1498 px`) and right **12%** (`x > 950 px`).
- **F7 `MUST`** **Scale ladder (checked from `shots.json`):**
  - Character shots measured by **face % of frame height**: `CU` `25%–55%`, `MS` `12%–24%`, `WS` `6%–11%`, `EWS` `< 6%` (**prohibited** with characters).
  - Prop-only insert shots measured by **prop % of frame height**: `MACRO` **`≥ 45%`**.
  - `NEVER` two consecutive `MS` shots. Hit **≥ 3 scale levels per 15 s**.
- **F8 `MUST`** **Flash & photosensitivity safety:** **0–1 white flash per video**, reserved **strictly for the twist/payoff** (literal light source only). **0 flashes in first `1.0 s`**. `NEVER` strobe **`> 3 Hz`**.
- **F9 `MUST`** **Keyframe containment:** clamp every camera key inside walls and ceiling, verified by `collision_check.ts` (Remotion) or set-bounds scan (Blender) before rendering — **0 out-of-bounds frames**. *(Note: `qa_motion.py` checks optical flow & cuts, not wall bounds.)*
- **F10 `MUST`** **Transition variety & twist rule:** `NEVER` repeat the same transition type **> 2 times** in one video. `NEVER` use a hard cut on the twist if the twist coincides with a music shift — use a rotating camera/dissolve transition.

---

## G. Look, Color, Sets & Captions

- **G1 `MUST`** **Mean luma** (composited frame excluding caption band, sRGB `0–1`, mid-shot stills): **`0.58–0.70`**. Reject any frame **`< 0.45`** or **`> 0.78`**. *(Moody/night episodes require an explicit logged `luma_override` in `render.json`.)*
- **G2 `MUST`** **4–5 distinct hue families per frame.** Hero's accent hue must be **unique in frame**. Background immediately behind any face must be **darker or more saturated** than the face.
- **G3 `MUST`** **Sets are the main attraction:** real architecture & trim, textured ground + clutter, props in every corner, living elements, mist/depth/DoF, story-driven light/weather. Compare side-by-side against `rules/ref/good/` and `rules/ref/bad/`.
- **G4 `MUST`** **3–6 in-world 3D signs** per video, auto-fitted inside borders, **≤ 4 words per sign**, letter height **≥ 3% of frame height** at reading distance.
- **G5 `MUST`** **Captions:** **1–2 words**, **Lilita One**, white fill, `9 px` black outline, centered at **`y: 1250–1350`** (inside `1250–1400` band), **`x: 8%–88%`**, `88→100%` pop in `70 ms`, sync **`±80 ms`**. Screen-space 2D = captions only.

---

## H. Structure & Beats

- **H1 `MUST`** **Frame 0** = hook action already mid-motion, camera already moving fast, **second visual beat by `2.5 s`**. `NEVER` open with a static establishing shot.
- **H2 `MUST`** *"You see,"* explanations stay **physical** (mechanism tour, demonstration, metaphor prop, or flashback reenactment).
- **H3 `MUST`** **Ending = biggest spectacle** (largest set, crowd, or prop reveal), reaction face or ironic sign, cutting **`0.3 s`** after last word.
- **H4 `MUST`** **Twist placement:** twist lands at **`60%–75%` of runtime**. The *"Wait…?"* beat precedes it by **`3.0–6.0 s`**.

---

## I. Process, Reproducibility & QA Gates

- **I1 `MUST`** **No ship without `gate.ps1 -Strict` (or `gate.sh --strict`) exiting `0`**, writing `qa_report.json`.
- **I2 `MUST`** Log **`render.json`**: `episode_id`, `version`, `kit_version`, `git_commit`, `script_hash`, `timed_duration_s`, `voice_id`, `voice_model`, `voice_settings_sha256`, `voice_approval_date`, `design_sheet_hash`, `candidate_titles[]`, `copycat_search_date`, `competing_titles[]`, `music_track`, `music_license`, `music_source_url`, `sfx_count`, `seeds{}`, `proxy_path`, `master_path`, `monetization_flag`, `luma_override`, `notes[]`, `qa_report_path`.
- **I3 `MUST`** **Seed lock** every random generator so re-rendering one shot never silently shifts another.
- **I4 `MUST`** **Motion smoothness:** **30 fps** is the active Blender production standard (matching `tools/ricks_kit_template/` and shipped masters); **60 fps** is an optional target for future masters when GPU budget allows. Motion timing resolution **≤ 20 ms**, no stepped easing segment **`< 3 frames`**, no unintended frame-to-frame camera jump **`> 2%` of frame width**.
- **I5 `MUST`** **Never overwrite or delete a shipped version** (`_v2`, `_v3`, …). Keep the proxy next to the master.
- **I6 `MUST`** **Phone review gate:** watch the final MP4 at **`1×` speed with sound on an actual phone** before upload.
- **I7 `MUST`** **Analytics log (`logs/uploads.csv`):** views `24 h` / `72 h`, `avg_pct_viewed`, `stay_vs_swipe_pct`, `retention_3s_pct`, `likes`, `comments`, `saves`, `subs_gained`. **Change 1 variable per upload**.
- **I8 `MUST`** **Kill List:** log every failed build/upload in [`METRICS.md §5`](METRICS.md) **with the violated `rule_id`**.

---

## J. Legal, Brand Safety & Secrets

- **J1 `NEVER`** Include operational how-to detail enabling real fraud, theft, or illegal activity. Frame strictly as historical/public-record story.
- **J2 `NEVER`** Place real brand logos or registered trademarks in sets, signs, props, or costumes.
- **J3 `NEVER`** Clone the voice of a real identifiable person without documented written consent.
- **J4 `MUST`** Flag con, scam, gambling, and heist topics in `render.json → monetization_flag: true` at script stage.
- **J5 `NEVER`** Commit API keys, `.env`, or raw voiceover files to git. Pre-commit secrets scan required before publishing any kit. Keep `assets.json` (licences) tracked!
- **J6 `NEVER`** Depict the likeness of a real, identifiable living person without a public-figure / public-record basis.

---

## K. Oddball Avenue Per-Episode Overrides (Logged, Not Silent)

- **K1** **Active default pipeline:** Blender 5.3.1 3D-world + 2D dual-card hybrid (`tools/ricks_kit_template/` + `tools/ricks_cli.py`). Remotion/2D pipelines (`studio/`) are legacy/alternate and used only when explicitly requested before starting a new episode.
- **K2** Oddball Avenue default dialogue: clean natural American English (**no forced slang lists**).
- **K3** Oddball Avenue Remotion **Ep7 lock**: `LOCKED_FOV = 48°`, `roll = 0°`, `shake = 0`, `blur = 0`, single-peak curves (`peaks = 1`), `billboardHead = false`, violet-toned shadows (never grey).

---

## Aesthetics Notes (Taste — NOT QA-Gated)
- Warm golden practical keys against cool violet/indigo shadows produce the strongest 2D-in-3D separation.
- A crisp 4-frame reaction beat typically reads funnier than a lingering 12-frame hold.
- Spend spare budget on set architecture, clutter, and weather rather than over-detailing character faces.
