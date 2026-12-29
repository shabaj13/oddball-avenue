# Oddball Avenue — Series Format & Episode Architecture (Phase 5)

> **Tagline:** *Big Personalities. Ridiculous Situations.*  
> **Target Audience:** United States (American English)  
> **Rating / Tone:** Clean, smart, high-energy comedy-mystery (TV-Y7 / PG broad appeal — witty enough for teens & adults, safe enough for families)  
> **Formats:** YouTube Shorts (30–60s, `9:16`) & Long-Form Episodes (6–10 min, `16:9`)  
> **Production Stack (Active v2.4.1):** Blender 5.3.1 3D-world + 2D dual-card hybrid (`tools/ricks_kit_template/` + `tools/ricks_cli.py`) + AI VO/SFX + Post Subtitles (`Lilita One`). *(Legacy Phase 5 Remotion/2D notes retained for historical reference.)*  
> **Status:** **Updated for Active True-Story Shorts Slate & 2D-in-3D Pipeline**

---

## 1. Series Premise & Tone Engine

- **Logline:** On one suspiciously chaotic block in coastal Oddball City, sarcastic straight-man **Jack Miller** and his unpredictable crew—hothead **Bobby**, clumsy wildcard **Timmy**, fearless strategist **Lexi**, and smug billionaire rival **Richie Rich**—constantly stumble into ridiculous neighborhood disasters orchestrated behind the scenes by the impeccably polite **Mr. Zero**.
- **The Secret Sauce (Comedy + Light Mystery):**
  - Every episode starts with a **relatable American everyday problem** (broken ice machine, bad parking spot, jammed vending machine, lost toaster).
  - Within 60 seconds, big personalities escalate it into an **absurd mini-crisis**.
  - Beneath the comedy sits a **clever, mysterious thread** tied to Mr. Zero and Oddball City's strange technology/landmarks.
- **Comedy Guardrails:**
  - Punch *up* at egos (Richie), overreactions (Bobby), and villain monologues (Mr. Zero)—never mean-spirited.
  - Timmy's clumsiness always comes from genuine good intentions.
  - Lexi solves problems with brains; Jack survives them with sarcasm.

---

## 2. Dual-Format Episode Templates

### A. YouTube Shorts / Reels Blueprint (`9:16` Vertical · 35–55 Seconds)

Built for **85%+ retention** and immediate US feed hook speed:

| Timestamp | Beat | Goal | Visual / Editing Rule |
| :--- | :--- | :--- | :--- |
| **0:00–0:03** | **Scroll-Stop Hook** | Drop directly into peak absurdity or bold conflict | Extreme expression close-up (Bobby yell, Timmy holding glowing object, Richie shocked w/ shades flipped up) |
| **0:03–0:12** | **Setup** | Establish the ridiculous rule or mistake in 1–2 punchy lines | Fast shot-reverse-shot, bold centered captions |
| **0:12–0:30** | **Escalation** | Two quick personality clashes (e.g., Richie flexes → Bobby explodes → Timmy makes it worse) | Dynamic camera zoom-ins + snappy American SFX |
| **0:30–0:42** | **Twist / Reveal** | Lexi drops the deadpan truth OR Mr. Zero steps in calmly | Quick dramatic music drop + reaction beat |
| **0:42–0:50** | **Punchline + Loop Tag** | Short razor-sharp closer (Jack's dry line or visual gag) | Clean cut right on the laugh—optional seamless loop back to 0:00 |

### B. Long-Form Episode Blueprint (`16:9` Widescreen · 6–10 Minutes)

Built like a tight streaming animated sitcom episode:

| Section | Time Target | Story Function | Key Cast Beat |
| :--- | :--- | :--- | :--- |
| **Cold Open** | `0:00–0:45` | Instant comedy hook + tiny mystery teaser | Show an absurd moment in progress before title sting |
| **Title Sting** | `0:45–0:50` | Crisp 5-second *Oddball Avenue* logo beat | Snappy upbeat brass/synth sting |
| **Act 1: Everyday Problem** | `0:50–2:30` | Normal Oddball City hangout goes sideways | Set up A-plot (everyday goal) + introduce Mr. Zero clue |
| **Act 2: Ridiculous Escalation** | `2:30–5:45` | Terrible plan #1 fails → Richie/Bobby clash → Timmy triggers twist | Move across 2–3 locked locations (`ENV-01`–`ENV-06`) |
| **Act 3: Climax & Smart Save** | `5:45–8:00` | High-stakes goofy showdown inside Harbor or Lab | Lexi's plan + Timmy's accidental assist saves the day |
| **Resolution + Tag** | `8:00–9:00` | Comedy cooldown at Diner + tiny Season Mystery clue | Jack's dry closing line; Mr. Zero calmly smiles in shadow |

---

## 3. Running Gags & Continuity Bank

Reuse these across episodes so viewers feel rewarded for binge-watching:

1. **The Broken Mall Ice Machine (`ENV-02`):** Always has a yellow sticky note (`ICE BROKE AGAIN`). Nobody knows who keeps writing them.
2. **Richie's Gold Scooter Parking (`ENV-01` / `ENV-02` / `ENV-05`):** Parked crookedly across two spots—instant Bobby trigger.
3. **Bobby's Denial:** *"I'm calm! I'm the calmest guy on this entire block!"* shouted at maximum volume.
4. **Timmy's "Snacks":** Timmy briefly mistakes suspicious glowing items or mystery gadgets for food.
5. **Richie's Flip-Up Shades:** His sunglasses **only** flip up onto his forehead during extreme comedic shock.
6. **Mr. Zero's Euphemisms:** Never admits stealing—always calls it *"relocating an investment"* or *"convenience optimization."*

---

## 4. Season 1 Episode Slate (8 Concepts + Overarching Mystery)

**Season 1 Mystery Thread:** *Why is Mr. Zero quietly collecting seemingly worthless everyday objects (a toaster, a jammed vending coil, a broken ice machine valve, a humming rock) from Oddball City?*

### Actual Shipped Shorts Slate (True-Story Lane — `RULES.md` `A1–A3`)
| Ep | Title | Pipeline | Status / Deliverables |
| :--- | :--- | :--- | :--- |
| **Ep7** | **The Man Who Stole the Mona Lisa** (*1911 Louvre Heist*) | Remotion V1–V7 + Blender Ricks Kit V1–V3 | `episodes/OA_Ep7_MonaLisaHeist_RicksKit_Blender_V3_9x16.mp4` (`V2` preserved) |
| **Ep8** | **The Great Emu War** | Remotion V1–V3 | `episodes/OA_Ep8_EmuWar_V3_9x16.mp4` |

*(Original fictional Season 1 concept slate below is preserved for long-form / future development.)*

| Ep | Working Title | Primary Locations | Lead Cast | One-Line Logline |
| :--- | :--- | :--- | :--- | :--- |
| **S01E01** | **The Toaster Heist** *(Pilot)* | `ENV-01` → `ENV-04` | Jack, Timmy, Lexi, Bobby | After Timmy accidentally trades Jack's toaster to Mr. Zero, the crew infiltrates an ultra-high-security lab just to make breakfast. |
| **S01E02** | **Two Parking Spaces** | `ENV-02` → `ENV-06` | Bobby, Richie, Jack | Richie buys the entire Mega-Mall parking lot to protect his gold scooter—sending Bobby into historic levels of "being calm." |
| **S01E03** | **The Ice Machine Incident** | `ENV-02` → `ENV-03` | Jack, Lexi, Richie | The crew tracks down why the mall ice machine never works and discovers it's wired directly to Oddball Harbor's generator. |
| **S01E04** | **Snack Attack at Pier 0** | `ENV-06` → `ENV-03` | Timmy, Bobby, Mr. Zero | Timmy kicks a jammed diner vending machine and unlocks a glowing blue "energy snack" that Mr. Zero desperately wants back. |
| **S01E05** | **Tax-Deductible Disaster** | `ENV-05` → `ENV-01` | Richie, Lexi, Jack | Richie challenges the crew to a charity scooter race through Oddball Avenue—and secretly buys every shortcut on the map. |
| **S01E06** | **Everything Is On Schedule** | `ENV-06` → `ENV-04` | Lexi, Mr. Zero, Jack | Lexi notices Mr. Zero visiting the Odd Corner Diner at the exact same second every Tuesday—and catches him hiding a blueprint under his napkin. |
| **S01E07** | **Richie Moves Next Door** | `ENV-05` → `ENV-01` | Richie, Bobby, Timmy | When Rich Manor's fountain floods, Richie camps on Oddball Avenue for 24 hours—and somehow turns a sleepover into a neighborhood emergency. |
| **S01E08** | **Zero Hour on Oddball Ave** *(Finale)* | `ENV-03` → `ENV-04` → `ENV-01` | Full Cast | Mr. Zero finally activates his mysterious harbor contraption built from "worthless" city parts—and only Timmy's clumsiness can stop it. |

---

## 5. Revised 2D Puppet & Motion Production Pipeline

See [PRODUCTION_PIPELINE.md](PRODUCTION_PIPELINE.md) for the complete operational workflow, timing sheet template, and layer-separation checklist.

```mermaid
flowchart LR
    S["1. Script & Beat Sheet\n(Antigravity)"] --> B["2. Shot List & Timing Sheet\n(Mouth/Expr Cues + Asset Map)"]
    B --> A["3. 2D Layer Generation\n(Cutout Poses, Mouths, Props, Clean Plates)"]
    A --> R["4. 2D Rigging & Motion Editor\n(Separate BG + Bounce/Squash-Stretch/Swaps)"]
    R --> V["5. Timeline Audio & Post Captions\n(AI VO + SFX + Music + Post Subtitles)"]
    V --> E["6. Final Master Export\n(16:9 YouTube + 9:16 Shorts)"]
```

### Standard Episode Asset Naming Convention
```text
OA_S01E01_ShotList_Timing_v1.md        # Antigravity orchestration & timing sheet
OA_S01E01_ASSET_Jack_Neutral_Cutout.png # Isolated transparent character pose
OA_S01E01_EXPR_Jack_TalkingOpen.png    # Isolated head/mouth swap state
OA_S01E01_PROP_GlowingSnack_v1.png     # Isolated prop layer
OA_S01E01_SC01_SH01_Anim_v1.mp4        # Rendered 2D motion shot (no baked subtitles)
OA_S01E01_VO_Jack_L01.wav              # AI voiceover line audio
OA_S01E01_FINAL_16x9_v1.mp4            # Master YouTube episode (with post subtitles)
OA_S01E01_SHORT01_9x16_v1.mp4          # Cutdown YouTube Short / Reel
```

### 2D Rigging & Acting Rules
- **Never bake subtitles into generated image frames or raw character renders.** Always add captions in post on the timeline.
- **Separate character layers from background plates** so characters can bounce, lean, squash-and-stretch, slide into frame, and scale cleanly during camera pan-and-zooms.
- **Swap mouth & expression states** (`NEUTRAL`, `TALKING`, `HAPPY`, `ANGRY`, `SHOCKED`, `LAUGHING`) synced to AI voiceover syllables so characters act instead of sitting as static slides.
- For every **long-form episode (6–10 min)**, script **2–3 built-in 40-second self-contained comedy moments** so you automatically extract 2–3 viral YouTube Shorts per episode.

---

## 6. Pre-Publish Quality & Retention Checklist

- [ ] **First 3 Seconds Hook:** Strong visual/audio tension with zero slow logo intro before the joke.
- [ ] **Visual Consistency:** Every character matches locked Phase 3 colors, proportions, and accessories.
- [ ] **Clean Separation:** Pure white heads pop clearly against Phase 4 backgrounds.
- [ ] **Audio Punch:** Crisp American English dialogue leveled evenly, snappy SFX hits on physical gags/expressions, upbeat background music ducked cleanly under speech.
- [ ] **Shorts Repurposing:** At least 2 standalone vertical punchline cuts extracted cleanly per long-form episode.
