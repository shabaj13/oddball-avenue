# Oddball Avenue — Official Character Bible (Phase 3)

> **Tagline:** *Big Personalities. Ridiculous Situations.*  
> **Target Audience:** United States (American English)  
> **Format:** 2D Cartoon Comedy, Adventure, Mystery (YouTube Shorts & 6–10 min Long-Form)  
> **Production Stack (Active v2.4.1):** **2D/2.5D cartoon character cards inside inked 3D Blender 5.3.1 worlds** (`tools/ricks_kit_template/` + `tools/ricks_cli.py`). Characters stay flat graphic 2D cutouts; only the environment/props are 3D. *(Legacy 2D puppet / Remotion notes below remain as design reference.)*  
> **Status:** **Locked Identity + Active 2D-in-3D Hybrid Standard** — Preserve approved character sheets across all episodes.  
> **Golden Rule:** Never change a character's clothing, colors, hair, facial structure, accessories, or proportions between scenes.

---

## 1. Global Visual Style DNA

| Rule | Locked Specification |
| :--- | :--- |
| **Art Style** | Clean minimalist 2D vector cartoon animation with crisp flat cel shading |
| **Head Design** | Round pure white heads (`#FFFFFF`) with soft cool blue-gray cel shadow (`#DCE3EB`) along lower jaw, ears, and neck |
| **Outlines** | Bold, uniform solid ink-black exterior outlines (`#111111`); slightly thinner interior fold/seam lines |
| **Eyes & Brows** | Solid glossy black oval/pill eyes (`#111111`) paired with thick expressive floating black eyebrows; wide white circular eyes with tiny black pupils reserved strictly for **extreme shock** |
| **Nose Rule** | **No nose in front / 3/4 views.** Clean rounded cheek silhouette in pure side profile |
| **Mouth Interior** | Dark interior (`#1A1A1A`), crisp white upper teeth (`#FFFFFF`), muted coral-pink tongue (`#E06C75`) |
| **Hands** | Minimalist white cartoon hands (4 rounded fingers + thumb) with cool gray palm shadow (`#DCE3EB`) |
| **Environments** | Detailed colorful **3D Blender worlds** (ink-outlined geometry, PBR/painted textures, cinematic lighting) contrasting cleanly against flat minimalist white-headed 2D character cards *(legacy: 2D American cartoon backgrounds)* |
| **Forbidden Styles** | No photorealistic 3D *humans/characters*, no soft airbrush gradients on faces, no anime eyes, no thick sketchy outlines *(3D worlds + props ARE approved and active under `RULES.md` `v2.4.1`)* |

---

## 2. Cast Lineup & Scale Chart Prompt (Image Generation)

Using the 6 approved turnaround reference sheets from `assets/characters/`, use this exact prompt to generate `OA_CHAR_LINEUP_ScaleChart_v1.png`:

```text
Clean 2D flat vector animation lineup and height scale chart of the six approved characters from Oddball Avenue standing side-by-side in a neutral front-facing pose on a pure white background (#FFFFFF) with faint horizontal height gridlines. Uniform bold black outlines (#111111), round white heads, consistent proportions. Ordered left to right:

Timmy (shortest, ~3.0 heads tall, green hoodie, khaki pants, tan messy hair, freckles, green sneakers, cheerful smile).

Lexi (~3.2 heads tall, purple zip-up jacket over dark shirt, black ponytail with purple tie, dark pants, purple sneakers, confident smirk, hand on hip).

Jack Miller (~3.25 heads tall, open blue zip-up jacket over orange crew-neck shirt, dark brown tousled hair, dark slate pants, blue sneakers, relaxed slight smile).

Bobby Brown (~3.25 heads tall, red hoodie, orange backward cap, dark pants, red sneakers, annoyed furrow).

Richie Rich (~3.35 heads tall, purple tailored suit, white dress shirt, thick gold chain with medallion, dark sunglasses, slicked dark hair, smug grin).

Mr. Zero (tallest, ~3.5 heads tall, long black coat, white shirt, red necktie, slicked dark hair, calm thin smile).

No shadows, no background clutter, no text watermarks. Match the exact outfits, colors, and facial designs from the uploaded approved reference sheets.
```

---

## 3. Master Cast Index & Phase 3 Locked Specs

Ordered shortest to tallest:

| ID | Character | Role | Height Ratio | Core Hex Lock | Reference Sheet | Canonical Artwork |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CHAR-03` | **Timmy** | The Clumsy Wildcard | `~3.0 heads` (shortest) | Green `#1FA84F`, Khaki `#C2A679`, Hair `#B68D5C` | [03_timmy.md](characters/03_timmy.md) | [OA_CHAR_03_Timmy_Ref_v1.jpg](assets/characters/OA_CHAR_03_Timmy_Ref_v1.jpg) |
| `CHAR-05` | **Lexi** | The Fearless Strategist | `~3.2 heads` | Plum `#6E1FA8`, Pants `#2D303A`, Hair `#1A1A1F` | [05_lexi.md](characters/05_lexi.md) | [OA_CHAR_05_Lexi_Ref_v1.jpg](assets/characters/OA_CHAR_05_Lexi_Ref_v1.jpg) |
| `CHAR-01` | **Jack Miller** | The Sarcastic Straight-Man | `~3.25 heads` | Blue `#0077E6`, Orange `#FF6B00`, Slate `#3B4248`, Hair `#4A3525` | [01_jack_miller.md](characters/01_jack_miller.md) | [OA_CHAR_01_JackMiller_Ref_v1.jpg](assets/characters/OA_CHAR_01_JackMiller_Ref_v1.jpg) |
| `CHAR-02` | **Bobby Brown** | The Dramatic Hothead | `~3.25 heads` | Red `#E62E2D`, Cap `#F27D16`, Pants `#2F353B` | [02_bobby_brown.md](characters/02_bobby_brown.md) | [OA_CHAR_02_BobbyBrown_Ref_v1.jpg](assets/characters/OA_CHAR_02_BobbyBrown_Ref_v1.jpg) |
| `CHAR-04` | **Richie Rich** | The Arrogant Show-Off | `~3.35 heads` | Royal Purple `#6A28C6`, Gold `#F2B705`, Hair `#141414` | [04_richie_rich.md](characters/04_richie_rich.md) | [OA_CHAR_04_RichieRich_Ref_v1.jpg](assets/characters/OA_CHAR_04_RichieRich_Ref_v1.jpg) |
| `CHAR-06` | **Mr. Zero** | The Smooth Mastermind | `~3.5 heads` (tallest) | Obsidian `#18191C`, Red Tie `#D61F26`, Trousers `#3A3D42` | [06_mr_zero.md](characters/06_mr_zero.md) | [OA_CHAR_06_MrZero_Ref_v1.jpg](assets/characters/OA_CHAR_06_MrZero_Ref_v1.jpg) |
| `CHAR-07` | **Vincenzo (1911)** | Historical Guest (Ep7 Louvre Handyman) | `~3.18 heads` | Smock `#F4F1E8`, Shirt `#6B8BA4`, Cap `#3A2B24`, Mustache `#2B1D16` | [07_vincenzo.md](characters/07_vincenzo.md) | [OA_CHAR_07_Vincenzo_Ref_v1.png](assets/characters/OA_CHAR_07_Vincenzo_Ref_v1.png) |

---

## 4. Voice Identity & Signature Catchphrases

| Character | Voice Identity (American English) | Signature Catchphrases |
| :--- | :--- | :--- |
| **Jack Miller** | Mid-range American baritone; dry, relaxed, crisp comedic timing | *"Yeah, that tracks."* / *"I'm not saying it's a bad plan—I'm saying I'm standing behind a wall."* |
| **Bobby Brown** | Raspy, punchy American tenor; fast to escalate in volume | *"Are you kidding me right now?!"* / *"I'm calm! I'm the calmest guy on this entire block!"* |
| **Timmy** | Bright, youthful American voice; upbeat, earnest, completely literal | *"Oh! I thought that was a snack!"* / *"Good news! It stopped beeping. Bad news... it's glowing."* |
| **Richie Rich** | Smooth, polished American baritone with slight condescending flair | *"Do you even know who pays the Wi-Fi bill in this zip code?"* / *"Relax, it's tax-deductible."* |
| **Lexi** | Crisp, confident American alto; deadpan, sharp delivery | *"Called it."* / *"Move. You're blocking the exit and my brain cells."* |
| **Mr. Zero** | Low, measured American bass; calm, unhurried, unsettlingly polite | *"Everything is proceeding right on schedule."* / *"Oddball City always overpays for convenience."* |

---

## 5. Anti-Confusion Visual Distinction Matrix

- **Richie Rich vs. Lexi (Both Purple):** Richie wears a tailored royal purple suit + purple trousers + open-collar white shirt + gold medallion chain + sunglasses + black dress shoes. Lexi wears a plum purple bomber jacket + dark top + dark cuffed pants + purple sneakers + black ponytail with purple tie + right-wrist smartwatch.
- **Jack Miller vs. Bobby Brown vs. Timmy (Casual Tops):** Jack = open blue zip-up jacket over orange tee + unrolled slate jeans. Bobby = red pullover hoodie + white strings + backwards orange cap with hair tuft + rolled cuffs + clenched fists. Timmy = green pullover hoodie + white strings + sandy hair + cheek freckles + rolled khaki pants.
- **Mr. Zero vs. Richie Rich (Dark Hair & Formalwear):** Mr. Zero = tallest, knee-length black coat + crimson tie + slicked hair + no sunglasses. Richie = hip-length royal purple suit + no tie + sunglasses + gold medallion chain.

---

## 6. Antigravity Asset Naming Convention

```text
assets/characters/
├── OA_CHAR_01_JackMiller_Ref_v1.jpg    # Canonical uploaded sheet (rename to .png only if re-exported as PNG)
├── OA_CHAR_02_BobbyBrown_Ref_v1.jpg
├── OA_CHAR_03_Timmy_Ref_v1.jpg
├── OA_CHAR_04_RichieRich_Ref_v1.jpg
├── OA_CHAR_05_Lexi_Ref_v1.jpg
├── OA_CHAR_06_MrZero_Ref_v1.jpg
└── OA_CHAR_LINEUP_ScaleChart_v1.png    # Pending generation via Section 2 prompt
```

---

## 7. v2 Differentiated Silhouette, Personality Rig & Prop Performer Standard

Built in `studio/src/engine/chars/` without altering locked Phase 3 colors, outfits, head designs, or accessories. Validated turnaround & QA sheets live in `demos/char_upgrade/`.

### 7.1 Controlled Silhouette Variation (`profiles.ts` + `Cast3D.tsx`)
| Character | Height Scale | Body & Shoulder Profile | Signature Silhouette Details | Reference Sheet |
| :--- | :--- | :--- | :--- | :--- |
| **Timmy** (`CHAR-03`) | `0.90` (`~3.0h`) | Compact rounded torso, biggest head ratio, shortest legs | Spiky sandy hair tufts, visible cheek freckles, hoodie back bump, green sneakers w/ white trim | [REF_Timmy_v2.png](demos/char_upgrade/REF_Timmy_v2.png) |
| **Bobby Brown** (`CHAR-02`) | `0.97` (`~3.25h`) | Broad stocky torso (`1.08×`), thicker arms/hands | Angled backwards orange cap brim, rounded front snapback hair tuft, hoodie back bump, chunky red sneakers | [REF_BobbyBrown_v2.png](demos/char_upgrade/REF_BobbyBrown_v2.png) |
| **Jack Miller** (`CHAR-01`) | `1.00` (`~3.25h`) | Leaner relaxed torso (`0.96×`), gentle slouch | Tousled side-swept brown hair, open blue zip jacket over orange tee, side ears, blue sneakers | [REF_JackMiller_v2.png](demos/char_upgrade/REF_JackMiller_v2.png) |
| **Richie Rich** (`CHAR-04`) | `1.06` (`~3.35h`) | Tallest Ep6 cast, broad tailored shoulder pads (`1.15×`), longest legs | Pompadour wave, gold medallion + back chain loop, left-wrist gold watch, pocket square, sunglasses w/ gold temples that **lift UP onto forehead on shock** | [REF_RichieRich_v2.png](demos/char_upgrade/REF_RichieRich_v2.png) |

*(Profiles for `lexi` and `mr_zero` are also pre-configured in `profiles.ts`.)*

### 7.2 Individual Personality Rig Profiles (`performance.ts`)
- **Bobby (Red hoodie):** `0.13s` snappy blends, `1.75` overshoot, `1.32×` squash, `0.012` anger micro-tremble, forward lean, aggressive pointing & `headShake`.
- **Jack (Brown-haired):** `0.34s` slow heavy blends, `0.25` overshoot, `0.42×` squash, `0.72×` slow tired blinks, extra side-eye darts, subtle shrugs.
- **Richie (Purple suit):** `0.28s` smooth deliberate glides, `0.55` overshoot, tall lean-back chest-out baseline, sunglasses lift (`+1.0` on `shocked`/`panic`, `-0.35` peek on `confused`), eyebrows lifted above rims (`-13 px`).
- **Timmy (Green hoodie):** `0.15s` bouncy blends, `1.85` overshoot, `1.42×` squash, lively `1.25×` blinks, rapid energetic gestures & prop showcases.

### 7.3 Expression & Gesture Libraries
- **12 Canonical Expressions (+ aliases):** `neutral`, `happy`, `angry`, `sad`, `confused`, `surprised`, `suspicious`, `excited`, `frustrated`, `smug`, `laughing`, `shocked` (plus `deadpan`, `smirk`, `nervous`, `panic`, `rage`, `dazed`, `blink`, `halfblink`). Lip-sync mouth animation remains active during `angry`, `rage`, `frustrated`, and dialogue states.
- **12+ Canonical Gestures (+ aliases):** `point`, `shrug`, `raiseBoth`, `handsOnHips`, `headShake`, `lookAround`, `leanForward`, `leanBack`, `holdPhone`, `showReceipt`, `showObject`, `shockRecoil` (plus `idle`, `pointLeft`, `crossArms`, `holdRight`, `holdLeft`, `frustrated`, `question`, `celebrate`, `confident`, `slamTable`, `facepalm`, `wave`).

### 7.4 Prop Performer System (`studio/src/engine/props/ToasterPerformer.tsx`)
Hero props participate as comedy performers with animated LCD faces (`idle`, `fee`, `angry`, `expired`, `overheat`, `dead`), blinking indicator LEDs, glowing `BagelBtn` press cue, progressive rattle/hop/tilt physics, and escalating `CartoonSmokePlume` emissions.

### 7.5 Silhouette & QA Verification Sheets
- [SILHOUETTE_VS_COLOR_LINEUP.png](demos/char_upgrade/SILHOUETTE_VS_COLOR_LINEUP.png) — pure black silhouette test, neutral full-color lineup, and 4-character interaction check.
- [CHAR_QUALITY_TEST_SHEET.png](demos/char_upgrade/CHAR_QUALITY_TEST_SHEET.png) — close-up rage lip-sync, Richie sunglasses-up shock, Jack deadpan side-eye, and ensemble interaction QA.
- [REF_Vincenzo_v1.png](demos/char_upgrade/REF_Vincenzo_v1.png) — standalone 1911 historical character turnaround & expression sheet (`smockBulge`, `monaLisaInRight`, handlebar mustache, flat peaked cap).
