# Oddball Avenue — Revised 2D Puppet Production Pipeline

> **Tagline:** *Big Personalities. Ridiculous Situations.*  
> **Pipeline Goal:** True 2D cartoon acting—separated characters, real squash-and-stretch bounce, expression & mouth swaps, parallax background motion, layered AI voiceover/SFX/music, and crisp **post-production subtitles** (never baked into image frames).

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
| [`audio/sfx_lib.py`](audio/sfx_lib.py) | Zero-asset procedural 48 kHz comedy SFX & music beds | `whip`, `boom`, `sparkle_ding`, `flame_blast`, `record_scratch`, `jackpot`, `door_slam`, `stamp_hit`, `pen_tick`, `phone_buzz`, `camera_shutter`, `pizzicato_bed`, `doc_pulse_bed` |
| [`audio/mix_master.py`](audio/mix_master.py) | Timeline bus mixer with automatic sidechain ducking, hard music cutoffs (`silence_ranges`), and EBU R128 mastering | Broadcast-ready stereo `.wav` mastered to **`-14 LUFS`** (`-1.5 dBTP`) |

### Locked Character Voice Presets (`ODDBALL_VOICES`)
Built directly into `tts_gen.py` so simply passing `"speaker": "jack"` (or `bobby`, `timmy`, `richie`, `lexi`, `mr_zero`) selects the matching American voice, rate, pitch, and FX:
- `jack` → `en-US-AndrewNeural` (`+4%`, `+0Hz`) | Signature Slang: *"low-key"*, *"no shot"*, *"yeah, that tracks"*, *"unreal"*
- `bobby` → `en-US-RogerNeural` (`+12%`, `+4Hz`) | Signature Slang: *"bro"*, *"ain't no way"*, *"deadass"*, *"I'm tweaking!"*
- `timmy` → `en-US-EricNeural` (`+6%`, `+10Hz`) | Signature Slang: *"yo!"*, *"bet!"*, *"fam"*, *"my bad"*
- `richie` → `en-US-BrianNeural` (`-2%`, `+2Hz`) | Signature Slang: *"lightwork"*, *"pocket change"*, *"stay broke"*, *"tax write-off"*
- `lexi` → `en-US-AriaNeural` (`+3%`, `-2Hz`) | Signature Slang: *"literally called it"*, *"skill issue"*, *"delulu"*, *"clocked it"*
- `mr_zero` → `en-US-ChristopherNeural` (`-8%`, `-12Hz`, `fx="deep"`) | Signature Slang: *"business pivot"*, *"non-refundable"*, *"right on schedule"*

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
