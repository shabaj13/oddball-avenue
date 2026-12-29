# Oddball Avenue — Official World Building Bible (Phase 4)

> **Setting:** Oddball City, USA (Fictional Sunny Coastal-Suburban American City)  
> **Tagline:** *Big Personalities. Ridiculous Situations.*  
> **Production Stack:** Image Generation (2D Location Plates) + Antigravity (Orchestration) + 2D Rigging/Motion Editor (CapCut / After Effects / Puppet Tool)  
> **Status:** **Phase 4 Complete** — All 6 Clean Background Plates Generated & Ready for Character Compositing  
> **Core Rule:** Minimalist white-headed characters (`#FFFFFF` with `#111111` outlines) must **pop clearly** against detailed, colorful, slightly softer-lined 2D American cartoon environments.

---

## 1. Environmental Art Direction DNA

| Rule | Locked Specification |
| :--- | :--- |
| **Style** | Detailed, vibrant 2D flat vector American cartoon background art (modern Saturday-morning / streaming comedy aesthetic) |
| **Line Weight Hierarchy** | Characters use **bold thick black ink outlines (`#111111`)**. Backgrounds use **slightly thinner, softer dark slate/tinted outlines** (`#2C323B` or hue-shifted shadows) so characters never blend into the scenery |
| **Color Separation** | Avoid placing pure white walls directly behind character heads in medium/close-up shots. Use warm creams, teals, bricks, sunlit blues, amber glows, or cool evening indigos to frame white heads crisply |
| **Lighting Modes** | Maintain consistent 3 reusable lighting states per location: **Daytime** (default bright sunny), **Golden Hour / Sunset** (warm comedic drama), and **Night / Mystery** (cool blue/teal shadows with warm practical lamps/neon) |
| **Forbidden Styles** | No photorealistic textures, no 3D CGI render sheen, no lens-flare spam, no cluttered illegible text/watermarks |
| **US Cultural Grounding** | American street signs, fire hydrants, yellow curbs, mailboxes, parking meters, classic diners, suburban strip-mall energy, coastal boardwalk/harbor |

---

## 2. Oddball City Geography & Layout

```mermaid
flowchart LR
    RICH["05. Rich Manor Estate\n(Upper Hills)"] --> AVE["01. Oddball Avenue\n(Central Neighborhood Block)"]
    AVE --> DINER["06. Odd Corner Diner\n(Block Hangout & Vending Machine)"]
    AVE --> MALL["02. Oddball Mega-Mall\n(Food Court & Arcade)"]
    AVE --> HARBOR["03. Oddball Harbor & Pier\n(Docks & Harbor Generator)"]
    HARBOR --> LAB["04. Mr. Zero's Secret Lab\n(Underground Beneath Pier 0)"]
```

- **The Vibe:** Everything looks like a completely normal, cheerful American coastal-suburban town—right up until you look five seconds closer and notice suspicious warning signs, overpriced gold parking spots, a humming harbor generator, or a toaster sitting inside a high-security vault.
- **Scale Continuity:** Sidewalk curbs, doorways, diner booths, and mall kiosks are scaled to the **3.0–3.5 head-height cast** so **Timmy** feels slightly smaller beside **Mr. Zero** in every location.

---

## 3. Master Location Index & Antigravity Asset Naming Convention

| ID | Location | Narrative Role | Primary Mood / Palette | Reference Sheet | Generated Background |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ENV-01` | **Oddball Avenue (Main Block)** | Home base, openings, street comedy | Sunny sky blue, warm brick, teal trim, asphalt | [01_oddball_avenue_street.md](locations/01_oddball_avenue_street.md) | [OA_ENV_01_MainBlock_Day_v1.jpg](assets/locations/OA_ENV_01_MainBlock_Day_v1.jpg) |
| `ENV-02` | **Oddball Mega-Mall & Food Court** | Hangouts, Richie flexes, broken ice machine | Bright cream, coral, retro mall teal, checkered floor | [02_oddball_mega_mall.md](locations/02_oddball_mega_mall.md) | [OA_ENV_02_MegaMall_Day_v1.jpg](assets/locations/OA_ENV_02_MegaMall_Day_v1.jpg) |
| `ENV-03` | **Oddball Harbor & Pier** | Mystery set-pieces, chases, harbor generator | Coastal blue, weathered timber, safety yellow, red cranes | [03_harbor_and_pier.md](locations/03_harbor_and_pier.md) | [OA_ENV_03_HarborPier_Day_v1.jpg](assets/locations/OA_ENV_03_HarborPier_Day_v1.jpg) |
| `ENV-04` | **Mr. Zero's Secret Lab** | Villain reveals, gadgets, toaster-heist gags | Cool obsidian slate, steel teal, crimson accent lights | [04_mr_zero_secret_lab.md](locations/04_mr_zero_secret_lab.md) | [OA_ENV_04_ZeroLab_Interior_v1.jpg](assets/locations/OA_ENV_04_ZeroLab_Interior_v1.jpg) |
| `ENV-05` | **Rich Manor Estate** | Absurd wealth gags, golf carts, gold scooter | Marble cream, manicured emerald, royal gold, deep plum | [05_rich_manor_estate.md](locations/05_rich_manor_estate.md) | [OA_ENV_05_RichManor_Ext_v1.jpg](assets/locations/OA_ENV_05_RichManor_Ext_v1.jpg) |
| `ENV-06` | **Odd Corner Diner** | Character banter, booth debates, vending machine | Cherry red booths, mint checker tile, warm neon amber | [06_odd_corner_diner.md](locations/06_odd_corner_diner.md) | [OA_ENV_06_CornerDiner_Int_v1.jpg](assets/locations/OA_ENV_06_CornerDiner_Int_v1.jpg) |

---

## 4. Cast-to-Location Anchor Rules

- **Jack Miller:** Most at home on **Oddball Avenue** and in the **Corner Diner** corner booth.
- **Bobby Brown:** Regularly furious in the **Mega-Mall parking lot** (gold scooter incidents) and outside the **Corner Diner vending machine**.
- **Timmy:** Magnet for the **Harbor**, **Diner vending machine**, and accidentally wandering into **Mr. Zero's Secret Lab**.
- **Richie Rich:** Anchored to **Rich Manor** and flexing in the **Mega-Mall Food Court**.
- **Lexi:** Spots clues everywhere—especially inside the **Secret Lab**, **Harbor Generator room**, and **Mega-Mall service vents**.
- **Mr. Zero:** Appears cleanly in the **Secret Lab**, shadows along **Harbor Pier 0**, and occasionally steps into the **Diner** with unsettling politeness.

---

## 5. Cast-Wide Environment Prompt Suffix (Image Generation)

Append this anchor to every new location, angle, or prop-free background plate prompt so separated 2D character layers composite cleanly:

> *"Detailed colorful 2D vector American cartoon background environment for Oddball Avenue, crisp flat cel shading, slightly thinner softer dark-slate outlines so minimalist white-headed cartoon characters pop clearly against it, vibrant balanced colors, clean uncluttered mid-ground stage area for character placement, no 3D rendering, no photorealistic textures, no illegible text clutter, no watermarks."*
