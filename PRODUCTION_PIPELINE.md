# Oddball Avenue — Revised 2D Puppet Production Pipeline

> **Tagline:** *Big Personalities. Ridiculous Situations.*  
> **Pipeline Goal:** True 2D cartoon acting—separated characters, real squash-and-stretch bounce, expression & mouth swaps, parallax background motion, layered AI voiceover/SFX/music, and crisp **post-production subtitles** (never baked into image frames).
>
> **Canonical Rules v2.2.0:** [`rules/RULES.md`](rules/RULES.md) · [`rules/METRICS.md`](rules/METRICS.md) · [`rules/RUNBOOK.md`](rules/RUNBOOK.md) · [`rules/CHECKLIST.md`](rules/CHECKLIST.md) · [`rules/MAPPING_V1_V2.md`](rules/MAPPING_V1_V2.md) · Unified Gate: [`tools/qa/gate.ps1`](tools/qa/gate.ps1) / [`tools/qa/gate.sh`](tools/qa/gate.sh).

---

## 1. Revised Production Stack Responsibilities

| Layer | Tool / Owner | Exact Responsibility |
| :--- | :--- | :--- |
| **1. Character & Background Assets** | Image Generation + `assets/` | Generate and maintain flat 2D turnarounds, isolated character poses, swappable expression/mouth heads, isolated props, and clean background plates (`ENV-01`–`ENV-06`). Regenerate new angles/props on demand while locking Phase 3–4 colors and outlines. |
| **2. Orchestration & Tracking** | **Antigravity** | Author scripts, scene breakdowns, shot lists, frame/timecode timing sheets (mouth swaps, bounce beats, camera moves, SFX triggers), and asset status tracking per episode. |
| **3. 2D Rigging & Motion** | **CapCut Keyframes / After Effects / 2D Puppet Tool** | Composite isolated character layers over separated background plates. Animate **bounce**, **squash-and-stretch**, **entry/exit slides**, **camera pan-and-zoom**, and **mouth/expression swaps** synced to speech so characters act dynamically. |
| **4. Voice, Audio & Subtitles** | Timeline Audio + Post Captions | Layer AI Voiceover (`VO`), snappy cartoon `SFX`, and ducked music bed on the edit timeline. Add stylized animated subtitles **strictly in post** (zero text baked into generated frames). |

---

## 2. Layer Architecture (No Static Slides!)

Every active shot is built from **4 distinct visual layers** (bottom to top) plus **3 audio tracks**:

```text
VISUAL STACK (Top → Bottom)
├── [POST] Subtitles / Captions Layer      (Added in editor/CapCut/AE — NEVER baked into art)
├── [L4]   Isolated Foreground Props       (Glowing snack bar, toaster, gold scooter, etc.)
├── [L3]   Character Puppet / Head Swaps   (Transparent PNG body + swappable expression/mouth states)
├── [L2]   Secondary Characters            (Scaled via Phase 3 head-height ratios)
└── [L1]   Clean Background Plate          (Phase 4 ENV plate; slight scale/pan for parallax)

AUDIO STACK
├── [A1]   AI Voiceover (Dialogue)         (Per-character American English voices, leveled -6 dB)
├── [A2]   Cartoon SFX                     (Pops, whooshes, boings, footsteps, sting hits)
└── [A3]   Background Music Bed            (Upbeat light comedic/mystery score, ducked -18 dB under VO)
```

---

## 3. 2D Acting & Motion Standards (CapCut / After Effects / Puppet Tool)

To guarantee characters feel alive rather than static cutouts:

1. **Talking Bounce & Squash-and-Stretch:**
   - Every time a character starts a line or hits an emphasis word, apply a subtle **105% vertical / 96% horizontal stretch → settle to 100%** (`0.12s–0.18s` ease-out) anchored at the feet/hips.
   - Anchor point **MUST sit at the bottom of the shoes** (full-body shots) or **waist** (medium shots) so squash-and-stretch stays planted on the sidewalk/floor rather than floating.
2. **Mouth & Expression Swapping:**
   - Alternate between **Closed/Neutral Mouth** and **Open/Talking Mouth** on stressed syllables (~4–6 swaps/sec during active speech) and cut cleanly to **Shocked / Angry / Laughing / Smirk** faces right on emotional pivots (e.g., Richie's sunglasses flipping up on the exact `boing` SFX frame!).
   - Add occasional **2-frame blink** or **1–2° head tilt** during listening beats so idle characters never freeze like statues.
3. **Parallax Pan-and-Zoom:**
   - Move the background plate (`L1`) at **0.6×–0.8×** the speed/scale of foreground characters (`L3`/`L4`) during camera push-ins or truck pans to create crisp 2D animation depth.
4. **Zero Baked Text Rule:**
   - Never ask image generation for speech bubbles or subtitles. Export clean frames/cutouts, then style bold American YouTube captions in post so Shorts (`9:16`) and Long-Form (`16:9`) can share clean art with different safe-zone layouts.

---

## 4. Antigravity Reusable Shot List, Timing Sheet & Asset Tracker Template

Copy this block into `episodes/<episode_id>_production.md` for every new Short or Long-Form episode:

```markdown
# Production Sheet — [EPISODE_ID: Title]

- **Format:** `9:16 Short` / `16:9 Long-Form`
- **Target Runtime:** `00:XX`
- **Status:** `Scripting` | `Asset Gen` | `2D Rigging` | `Audio & Subtitles` | `Final QA`

## Asset Tracker
| Asset ID | Type | Description | Source / Status |
| :--- | :--- | :--- | :--- |
| `BG-01` | Location Plate | Clean `ENV-XX` plate | `READY` (`assets/locations/...`) |
| `CHAR-XX-POSE` | Character Cutout | Transparent pose cutout | `PENDING` / `READY` |
| `CHAR-XX-MOUTH` | Expression Swap | Neutral / Talking / Shocked head | `PENDING` / `READY` |
| `PROP-01` | Isolated Prop | Transparent prop PNG | `PENDING` / `READY` |

## Scene & Timing Sheet
| Shot | Timecode | BG | Characters & Scale | Acting / Motion Cues (Rigging) | Expression / Mouth Swaps | VO Line & SFX | Post Subtitle Text |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SH01` | `0:00.0–0:03.5` | `ENV-01` | Bobby (`1.0×`), Scooter (`L4`) | Slide in left, fist bounce x2, 108% push-in | `ANGRY` ↔ `TALKING` (`0.2s` swaps) | `VO_Bobby_L01` + `SFX_Pop` | `He parked across TWO spaces!` |
```

---

## 5. Character & Prop Cutout Generation Guidelines

When generating **new poses, angles, mouth/expression swaps, or isolated props** for 2D rigging:
- Request **plain solid pure white (`#FFFFFF`) or solid chroma-green (`#00FF00`) flat studio background with zero floor shadow** so background removal / alpha keying in CapCut, After Effects, or Photoshop takes one click.
- Note: Use **solid chroma-green (`#00FF00`)** (with zero green spill!) whenever generating **white-headed characters**, because pure white backgrounds blend into `#FFFFFF` cartoon heads and hands! For green-hoodie **Timmy**, use **solid chroma-magenta (`#FF00FF`)** or **neutral mid-blue (`#3388FF`)** instead so his green hoodie (`#1FA84F`) keys cleanly!
- Keep **exact Phase 3 hex codes, thick `#111111` ink outlines, head-to-body ratios, and zero-nose front geometry**.

---

## 6. Automated Audio, Lip-Sync & Post-Subtitle Engine (`audio/`)

Oddball Avenue ships with a zero-API-key 48 kHz Python audio & lip-sync toolkit under [`audio/`](audio/):

| Module | Purpose | Key Outputs |
| :--- | :--- | :--- |
| [`audio/tts_gen.py`](audio/tts_gen.py) | Multi-voice American English TTS (`edge-tts`) with silence trim, RMS normalization, optional voice FX (`pa`, `deep`, `robot`), `WordBoundary` timestamps, SRT export, and **30 fps RMS + viseme lip-sync streams** | Per-line `.wav`, `dialogue_meta.json` (`envelope30fps` + `visemes30fps`: `closed`, `small`, `open`, `wide`, `round`, `teeth`), and post-production `.srt` via `export_srt()` |
| [`audio/sfx_lib.py`](audio/sfx_lib.py) | **[DEPRECATED / draft-only per `RULES.md` C6]** Procedural 48 kHz scratch SFX & music beds (use real licensed files for shipping) | `whip`, `boom`, `sparkle_ding`, `flame_blast`, `record_scratch`, `jackpot`, `door_slam`, `stamp_hit`, `pen_tick`, `phone_buzz`, `camera_shutter`, `pizzicato_bed`, `doc_pulse_bed` |
| [`audio/mix_master.py`](audio/mix_master.py) | Timeline bus mixer with automatic sidechain ducking, hard music cutoffs (`silence_ranges`), and EBU R128 mastering | Broadcast-ready stereo `.wav` mastered to **`-14 LUFS`** (`-1.5 dBTP`) |

### Locked Character Voice Presets (`ODDBALL_VOICES`)
Built directly into `tts_gen.py` so simply passing `"speaker": "jack"` (or `bobby`, `timmy`, `richie`, `lexi`, `mr_zero`) selects the matching American voice, rate, pitch, and FX:
- `jack` → `en-US-AndrewNeural` (`+4%`, `+0Hz`)
- `bobby` → `en-US-RogerNeural` (`+12%`, `+4Hz`)
- `timmy` → `en-US-EricNeural` (`+6%`, `+10Hz`)
- `richie` → `en-US-BrianNeural` (`-2%`, `+2Hz`)
- `lexi` → `en-US-AriaNeural` (`+3%`, `-2Hz`)
- `mr_zero` → `en-US-ChristopherNeural` (`-8%`, `-12Hz`, `fx="deep"`)

---

## 7. Permanent Episode Production Rules

1. **Always Ask 3D vs. 2D First:** Before starting production on any new episode or Short, **explicitly ask the user whether to build the video in Full 3D (`studio/src/oddball_v7/` pipeline) or 2D**—never assume one format without confirming first.
2. **New Character Introduction Standard:** Whenever a story introduces a new character, create their full locked specification sheet in `characters/` (following the 8-section template: appearance, hex palette, personality, expressions, proportions, American English voice preset in `ODDBALL_VOICES`, visual reference prompt, and consistency checklist), generate & save their canonical turnaround artwork in `assets/characters/`, and build their reusable rig (3D or 2D matching the chosen format) before animating.
3. **New Location Introduction Standard:** Whenever a story introduces a new location, create its standalone location reference sheet in `locations/` (landmarks, locked hex palette, lighting states, prop/comedy hooks, background prompt, consistency checklist), save its clean background plate in `assets/locations/` (2D) or build its reusable 3D environment module (3D), and update `WORLD_BIBLE.md`.
4. **Master Render & Safe-Zone Standards:** Export at `1080×1920` (`9:16` Shorts) or `1920×1080` (`16:9` Long-Form), `30 fps`, **Rec.709 limited-range (`yuv420p`, `bt709`, `color_range=tv`)**, **`8–12 Mbps`**, `-15 to -14 LUFS` stereo audio (`LRA <= 6 LU`, gentle ramp-ins on loud alarms, zero dead air before title stings), keeping both a clean caption-free master (`*_Clean.mp4` + sidecar `.srt`) and a safe-zone captioned release (`68–76%` height below shoes, `<= 80%` width, natural clause breaks with no speaker-prefix clutter).
5. **Original Vector Locations (Never Use Static Raster Pictures):** Build every 2D location natively as an animated multi-plane SVG component in `studio/src/oddball_2d/locations/`—plus a dedicated `1080×1920` portrait variant (`*BgVertical2D`) for `9:16` Shorts—with crisp lighter background ink (`#18202B`), live screens/lights, and infinite zoom sharpness.
6. **True Portrait `9:16` Blocking (Zero `16:9` Pan-and-Crop):** Never pan across a `16:9` character lineup in `9:16`. Frame `4-cast` wide shots cleanly inside `0..1080`, use symmetric `2-shots`, and center solo close-ups (`1.8x–2.8x`) at `x=540` with zero sliced neighbor faces or arms at screen edges.
7. **Word-Synced Acting & Unbroken Prop Continuity:** Anchor every prop reveal, action, room callout, and lighting shift to exact `WordBoundary` frames in `dialogue_meta.json`. Never show duplicate props before they are introduced, never vanish held props mid-scene (visibly set them on furniture/consoles), never float props without a character holding them, and maintain continuous breathing, blinking, eye darts, and 6-shape lip-sync on every shot.
8. **3D Hybrid Engine Standards (2D-IK Cast in 3D Worlds, Locked American English):** Default language/voices remain **American English** (`ODDBALL_VOICES` in `audio/tts_gen.py`, targeted for the USA Shorts audience). When building in the 3D hybrid engine (`studio/src/engine/` + `charparts.ts` with `jack`, `bobby`, `timmy`, `richie`, `lexi`, `mrzero`), always set `STORE_FX = false` outside the grocery interior, prefix camera target props cleanly (`car:0`, `prop:<name>`, `arms:<who>`), keep close-up cameras clear of `FAR_Z = 22.0` walls and parked cars along `+z`, offset held props beside the speaker's chest/hand rather than overlapping their eyes, and target `near_zero (<0.3) = 0.0%` motion via continuous `crane`/`arc`/`dolly` camera moves and 2-bone IK pose transitions.
9. **True Audio-Driven Lip-Sync (`WORDS` Phoneme Lock):** `rig.tsx` (`speechViseme`) reads exact word `[text, startSec, endSec]` windows directly from `@story/timeline` `WORDS` rather than random frame hashing. Mouths **must snap closed (`vis = 'M'`) during every silent pause or non-speaking gap**, and `talk: true` must only be assigned to the character currently speaking in that exact beat.
10. **Zero Empty-Void `9:16` Framing & Word-Locked Acting:** Never pull cameras back into distant wide shots where characters shrink to tiny dots surrounded by >30% empty floor or sky. Fill **50–75% of the portrait frame** with active speakers (`MCU`/`MS` with `push >= 1.05`) and nearby foreground/midground 3D machinery/props; cut tightly every `2–4s` onto the exact prop or physical gag named in that line (no static idle standing while talking about action).

---

## 8. Reusable v2 Hybrid Animation System (`studio/src/engine/`)

Built and validated on **Episode 6 (`19_ep6_smart_toaster`)** as the reusable baseline for all future 2D/2.5D-character-in-3D-world episodes. Existing Phase 3 character identities, hex palettes, silhouettes, and earlier pipelines remain intact.

### 8.1 Character Performance, Gesture Library & Idle Life
- **Module:** `studio/src/engine/chars/performance.ts`
- **Core API:** `evalPerformance(beats, t, opts)` blends `PerfBeat` entries (`expr`, `gesture`, `lean`, `head`, `gaze`, `sweat`, `emphasis`, `blend`) with `backOut`/`sm01` easing on top of continuous breathing, weight shifting, micro-sways, `autoBlink()`, gaze darts, and volume-preserving `squashCurve()`.
- **17 Reusable Gestures (`GESTURES`):** `idle`, `point`, `pointLeft`, `shrug`, `raiseBoth`, `crossArms`, `holdRight`, `holdLeft`, `showReceipt`, `frustrated`, `question`, `celebrate`, `confident`, `shockRecoil`, `slamTable`, `facepalm`, `wave`.
- **16 Expression States (`PerfExpr`):** Includes `neutral`, `deadpan`, `smirk`, `smug`, `happy`, `laughing`, `excited`, `confused`, `suspicious`, `nervous`, `panic`, `angry`, `rage`, `dazed`, `blink`, `halfblink` — driven alongside word-locked mouth shapes (lip-sync remains active even during `angry`/`rage`).
- **Held Props Pattern:** Pass dynamic props (`receiptInLeft`/`receiptTex`, `phoneInLeft`/`phoneTex`, `goldCardInRight`, `coffeeInRight`) through `Cast3D` so characters physically present story items during dialogue beats. *(Note: `Cast3D.tsx` currently lives in `studio/src/videos/19_ep6_smart_toaster/` and should be promoted to `studio/src/engine/chars/` once a second episode adopts it.)*

### 8.2 Cinematic Camera Preset & Shot Sequencer
- **Module:** `studio/src/engine/camera/presets.ts`
- **Core API:** `evalShotSequence(shots, rt, impacts)` evaluates declarative `ShotDef[]` cuts with `eio`/`sm01` interpolation, push-in/pull-back/dolly (`move`), look-at drift (`pan`), `fov`/`fovEnd`, comedic `roll`, `rackFrom`/`rackDur` focus shifts, `whipIn` transitions, `handheldDrift`, and damped `impactShake`.
- **10 `9:16` Vertical Presets (`PRESET_RIG`):** `establishing`, `medium`, `closeup`, `extremeCloseup`, `insert`, `ots`, `reaction`, `twoShot`, `lowAngle`, `highAngle`.

### 8.3 VFX Layer Extensions & Post-Outline Safety
- **Module:** `studio/src/engine/fx/VfxLayer.tsx` (preserves `DustMotes`, `SteamWisps`, `SmokePuffBurst`, `ImpactPopBurst`, `SunShafts`).
- **New Reusable Components:**
  - `CartoonSmokePlume`: Multi-puff curling billboard smoke using `makeCartoonCloudTex()` (uniform bright soft radial lobes with zero hard ring cutoff or dark lower center so `spriteMaterial.color` handles all hot→cool tinting cleanly). Supports looping mode or one-shot burst (`tStart`, `burstDur`, `burstStagger`).
  - `SparkBurst`: Gravity-arcing radial sparks (`octahedronGeometry`). **Mandatory rule:** All transparent FX meshes in scenes with screen-space ink outlines must set `depthWrite={false}` and skip rendering when `opacity <= 0.01`, otherwise invisible faded geometry still draws black silhouette outlines.
  - `ScreenAlertPulse`: Soft additive pulsing glow for electronic errors and button feedback.

### 8.4 Per-Episode AO Override (`props.json`)
- Default `LOOK_PREM.ao` (`strength: 1.0, radius: 0.9, gain: 6`) can create dark smudges behind characters/props on tight indoor close-ups.
- Override cleanly **per episode** without touching shared `look.ts` by passing `--props=src\videos\<ep>\props.json`:
  ```json
  {"exp":"ao=0.28+aor=0.22+macro=0.03+ground=0.06"}
  ```
- On Windows PowerShell 5.1, always use a file path (`--props=...\props.json`) rather than inline JSON strings to avoid quote stripping.

### 8.5 Lighting, Material & Blender 5.3.1 Asset Workflow
- Use `NO_GLOBAL_LIGHTS = true` with `'golden'` HDRI IBL (`IBL_INTENSITY = 0.62`) and a **single calibrated lighting rig** per set (`hemisphereLight`, single `2048×2048` shadow-casting key `directionalLight`, cool rim light, and practical fill `pointLight`s).
- Sculpt hero props in **Blender 5.3.1** (`C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`), verify bases sit flush at `Z=0.000`, export `.glb` under `studio/public/<episode>/models/`, and place via `GlbAsset` with matching `ContactShadow` quads.
- Pair waxed PBR floors (`roughnessMap`/`bumpMap`) and clearcoated Formica countertops with toon-shaded walls/characters to maintain crisp 2D-in-3D separation.

### 8.6 Offline Audio, SFX & Mastering Workflow
- **Offline TTS & Alignment:** When `edge-tts` is unreachable, synthesize voices locally with **Kokoro v1.0 ONNX** (`kokoro-v1.0.onnx` + `voices-v1.0.bin`) and align word timings locally with **`faster-whisper`**.
- **Procedural 48 kHz SFX (DEPRECATED for shipping):** Per `RULES.md` `v2.4.1` (`C6`), shipped masters must use real licensed SFX files logged in `assets.json`. Legacy procedural cues under `studio/public/<episode>/sfx/` (e.g., `toaster_beep.wav`, `toast_pop.wav`, `payment_chime.wav`, `vibrate_hum.wav`, `smoke_hiss.wav`, `receipt_flick.wav`, `diner_ambience.wav`) are draft/legacy only.
- **Mastering:** Run `python src/engine/tools/audio_master.py <raw.mp4> <out_master.mp4>` for voice clarity EQ, gentle compression, Rec.709 limited-range H.264 (`yuv420p`, `bt709`, `color_range=tv`, `crf=17`), and `-14.0 LUFS` loudness normalization. *(Note: FFmpeg `loudnorm` currently outputs AAC at `96000 Hz` stereo unless `aresample=48000` is appended to the filter chain.)*
- **Caption Spacing:** `CAPTIONS_V2` in `studio/src/engine/render/Video.tsx` uses `columnGap: 36 * k` for clean mobile readability without word crowding.
- **Mandatory Per-Shot Collision Check (Zero Penetration Gate):** Every episode must populate its `solids.ts` with exact world-space bounding boxes derived from Blender GLB accessors + shared layout constants (single source of truth imported by both `set.tsx` and the checker). Run the per-frame checker across **every shot** before rendering stills or full MP4s:
  `npx tsx --tsconfig src/videos/<id>/tsconfig.json src/videos/<id>/collision_check.ts`
  Must exit `0` (`0 hits` across prop–prop, char–solid, carried prop–solid, char–char, floor sink, seat sink, and camera–solid) before any render ships.
- **Clean Natural Dialogue (No Forced Slang):** Write crisp, natural American English dialogue without forced slang preset lists. Keep body motion smooth during lip-sync (no syllable-driven body squash/stretch or high-frequency head/hand jitter).
