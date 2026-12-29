# Oddball Avenue — Official Character Bible (Phase 3)

> **Tagline:** *Big Personalities. Ridiculous Situations.*  
> **Target Audience:** United States (American English)  
> **Format:** 2D Cartoon Comedy, Adventure, Mystery (YouTube Shorts & 6–10 min Long-Form)  
> **Production Stack:** Image Generation (2D Assets) + Antigravity (Orchestration, Shot Lists, Timing, Tracking) + 2D Rigging/Motion Editor (CapCut / After Effects / Puppet Tool) + AI VO/SFX + Post Subtitles  
> **Status:** **Phase 3 Complete** — Character Bible Locked for 2D Puppet & Layer-Separated Pipeline  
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
| **Environments** | Detailed colorful 2D American cartoon backgrounds contrasting cleanly against minimalist white-headed characters |
| **Forbidden Styles** | No 3D CGI, no photorealistic textures, no soft airbrush gradients, no anime eyes, no thick sketchy outlines |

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
