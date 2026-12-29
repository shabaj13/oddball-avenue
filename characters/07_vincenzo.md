# Character Reference Sheet — Vincenzo (`CHAR-07`, 1911 Louvre Edition)

> **Series:** Oddball Avenue  
> **Episode Debut:** Episode 7 — *The Man Who Stole the Mona Lisa by Walking Out the Front Door*  
> **Role:** Standalone Historical Guest — Polite, Nervous, Absurdly Overconfident 1911 Museum Handyman  
> **Canonical Reference Sheet:** [`../assets/characters/OA_CHAR_07_Vincenzo_Ref_v1.png`](../assets/characters/OA_CHAR_07_Vincenzo_Ref_v1.png)  
> **Phase Status:** LOCKED for 3D Hybrid `Cast3D` v3 Pipeline

---

## 1. Exact Physical Appearance

- **Head Shape:** Round minimalist white Oddball Avenue cartoon head (`#FFFFFF`) with soft cool blue-gray cel shadow (`#DCE3EB`) along lower jaw, rounded ears, no nose in front/3/4 views.
- **Hair:** Dark espresso wavy curls (`#2B1D16`) peeking neatly along sides and nape beneath his cap.
- **Facial Hair (Signature Feature):** Thick sculpted 1911 dark espresso **curled handlebar mustache** (`#2B1D16`) framing the upper lip cleanly—tilts subtly with dialogue expressions and drops slightly when shocked.
- **Headwear (Signature Permanent Feature):** Dark sepia-brown **1911 flat/newsboy painter's cap** (`#3A2B24`) worn slightly jaunty forward with a short peaked visor and stitched crown button.
- **Eyes & Brows:** Glossy black pill/oval eyes (`#111111`) for resting/acting beats; wide white circular eyes with tiny dot pupils strictly for `shocked`/`panic`/`surprised`. Slightly expressive arched dark brows.
- **Mouth:** Crisp black linework (`#111111`), tucked naturally beneath the handlebar mustache; opens cleanly during dialogue lip-sync with white upper teeth and coral-pink tongue (`#E06C75`).
- **Hands:** Stylized minimalist white cartoon mitten-palm hands with rounded thumbs.

---

## 2. Clothing & Locked Color Palette

| Item | Description | Primary Hex | Shadow / Accent Hex |
| :--- | :--- | :--- | :--- |
| **Flat Cap** | 1911 newsboy/painter's peaked cap worn forward | `#3A2B24` | `#241A15` (visor/underside) |
| **Hair & Mustache** | Dark espresso side curls + curled handlebar mustache | `#2B1D16` | `#1A110C` (ink edge) |
| **Painter's Smock** | Canvas white/cream knee-hip smock apron with front pocket + paintbrush/pencil | `#F4F1E8` | `#D8D1C0` (straps/pocket shadow) |
| **Work Shirt** | Pale slate-blue cotton long-sleeve shirt with subtle cuffs | `#6B8BA4` | `#4E697F` (cuffs/collar) |
| **Trousers** | Dark sepia-brown wool work pants | `#3E322C` | `#2A211D` (shadow) |
| **Footwear** | Dark brown lace-up leather work boots | `#4B3629` | `#241811` (sole) |
| **Head / Hands** | Pure white minimalist cartoon fill | `#FFFFFF` | `#DCE3EB` (cool cel shadow) |
| **Paintbrush Accent** | Wooden brush handle peeking from apron pocket | `#C88A3B` | `#E62E2D` (paint tip) |

**Color Lock Rule:** Cream canvas painter's smock over slate-blue shirt + dark espresso handlebar mustache + brown 1911 flat cap is Vincenzo's unbreakable visual signature.

---

## 3. Personality & Behavior

- **Core Traits:** Polite, shifty, quietly stubborn, comically underprepared—pulls off the heist of the century purely by acting like a mildly annoyed plumber.
- **Default Posture:** Subtle hunched forward sneak lean (`+0.06` pitch), quick cautious side-eye glances left and right.
- **Signature Gestures:** Casually holding/tucking the unframed **Mona Lisa**, waving politely with an awkward grin to security, nervous sweat wipes, proud chest-out closet pose.
- **Behavioral Triggers:** Locked doors, museum guards asking questions, anyone commenting on his suspiciously flat rectangular smock bulge.

---

## 4. Facial Expressions (Canonical + Variations)

1. **NEUTRAL / POLITE:** Calm pill eyes, gentle nervous-polite smile beneath handlebar mustache.
2. **SUSPICIOUS / SNEAKY:** Narrowed pill eyes darting sideways, raised right brow.
3. **NERVOUS / SWEATING:** Slight wavy frown, sweat drop on temple, darting eyes.
4. **SHOCKED / CAUGHT:** Wide white eyes, tiny pupils, sky-high brows, round open mouth under mustache.
5. **SMUG / PROUD:** Half-lidded smirk, tilted chin (used for the final apartment-closet payoff!).
6. **TALKING:** Expressive lip-sync opening clearly beneath the mustache curve.

---

## 5. Body Proportions & Silhouette

- **Height Ratio:** **~3.18 head-heights** (`heightScale: 0.96` — compact, agile, slightly shorter than Jack, taller than Timmy).
- **Build:** Lean-average shoulders (`0.96×`), slightly flared smock hem, brown lace-up boots.
- **Silhouette Signature:** Peaked forward flat cap + curled handlebar mustache sides + flared painter's smock + paintbrush sticking out of chest pocket. Instantly distinct from Bobby, Jack, Richie, Timmy, Lexi, and Mr. Zero!

---

## 6. Voice Characteristics

- **Engine:** Offline **Kokoro v1.0 ONNX** (American/warm accent tone)
- **Delivery:** Calm, polite, slightly sheepish urgency—like a handyman trying *really* hard not to sound suspicious while casually carrying a masterpiece.
- **Sample Dialogue:**
  - *"Step one: look bored. Step two: just unhook it like it's a dentist poster."*
  - *"Uh… excuse me, this exit door is locked. Help a guy out?"*
  - *"I'm keeping it in my closet for two years. Easy."*

---

## 7. Visual Reference Generation Prompt

```text
Minimalist 2D/2.5D vector cartoon character illustration of Vincenzo, a 1911 Italian museum handyman in Oddball Avenue style. Pure white round head (#FFFFFF) with subtle cool blue-gray cel shading (#DCE3EB), no nose in front view, small rounded ears, glossy black pill eyes, thick dark espresso curled handlebar mustache (#2B1D16), wearing a dark sepia-brown 1911 flat/newsboy peaked cap (#3A2B24) worn forward with dark wavy curls peeking beneath. Wearing a cream-white canvas painter's smock apron (#F4F1E8) with a front pocket holding a tiny wooden paintbrush (#C88A3B) over a slate-blue cotton long-sleeve work shirt (#6B8BA4), dark sepia-brown wool trousers (#3E322C), and brown leather lace-up boots (#4B3629). Thick crisp black ink outlines (#111111), flat cel shading, ~3.18 heads tall proportions.
```

---

## 8. Consistency Checklist

- [ ] Forward peaked dark brown 1911 flat cap (`#3A2B24`) worn in every shot.
- [ ] Curled dark espresso handlebar mustache (`#2B1D16`) visible and unobstructed by mouth lip-sync.
- [ ] Cream canvas painter's smock (`#F4F1E8`) over slate-blue sleeves (`#6B8BA4`) with front pocket + paintbrush.
- [ ] Dark brown trousers (`#3E322C`) and lace-up work boots (`#4B3629`).
- [ ] Pure white round head (`#FFFFFF`), NO nose in front/3/4 view, thick `#111111` ink outlines.
