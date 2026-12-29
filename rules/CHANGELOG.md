# Oddball Avenue × Ricks-Style Shorts — CHANGELOG

## `2.4.1` — `2026-12-29`
- Removed the `v2.2.0` look rules **`G6–G17`**, **`I9`**, and the `@itsmadeatnight` ladder note from `RULES.md`, `METRICS.md`, `CHECKLIST.md`, and reverted the `G7`/`G13`/`G15`/`G16` checks in `tools/qa/qa_look.py`. Original **`G1–G5`** and all **`D1–D11`** character rules remain intact.
- Upgraded `RUNBOOK.md` to the full `S1–S39` house-template workflow (`v2.4.1`), aligned with canonical Oddball IDs, `RICKS_SAFE_SKILL_WRAPPER.md`, and real repo tools (marking planned-only scripts honestly).

## `2.4.0` — `2026-12-29`
- Adopted highest-ROI `CAST_SPEC v2.0` & `PERF_API v2.0` upgrades while fixing all 8 spec bugs (`HALF_W=66 / W=132`, `NECK_OVERLAP=0.28·ry`, asymmetric `squash [-0.06, +0.12]`, seconds-based stagger, `0.012 m` face-card offset avoiding z-fighting, `0.40·LL` zero-slip walk stride `≈ 0.266 m` adult, blink suppression restricted to `snap`/`shock`, single canonical Oddball Rule IDs).
- Split character export into **hash-named `body` card (`EXPORT_SCALE=1.87`, `~1253 px` tall) + transparent `face` overlay card**, dramatically raising body cache hit rate.
- Added **`react()`**, **`say()`** (`jaw=0` on gaps `≥ 0.06 s`), **cross-depth-set arm blend guard** (`2-frame` swap at `t=0.5`), **6-pair pose-sheet blend strip**, **`awe` brow-ring clearance fix**, and camera-distance-compensated ink scaling.

## `2.3.0` — `2026-12-29`
- Resolved character-rig & `RULES v2` contradictions (`D5` attached hand props/FX allowed in-card, `D6` global-time `2–4 s` blink + jaw-open delta lip-sync + `lookAt` eye/head lag, `D7` feet-anchor pivot + `visible_shadow=False` + contact-shadow ellipse + glossy-ray-excluded mirrored puddle cards + elevation/DoF guards, `D8` `sit` frontal constraint, `D9` face occlusion + 6% downscale legibility).
- Added **`D10`** (channel staggering, anticipation/settle, `ry × 0.95` head pivot, `±12°` clamp, `±60°` stage axis) and **`D11`** (ink-weight parity `0.9–1.1%` frame width, tight-trimmed card resolution `≥ 1.1×` on-screen, `0.125` blend quantization, WebP `≥ 90`, browser pinning, cache stats, hashed pose-sheet regression).
- Split character documentation into **`CAST_SPEC.md`**, **`PERF_API.md`**, and **`ART_DIRECTION.md`**.
- Upgraded `test_5s_neon_street` rig/motion/exporter/Blender integration (with `work/v22_backup/` preserved) and upgraded `tools/qa/qa_still.py` with downscale legibility + optional `faceBox` occlusion checks.

## `2.2.0` — `2026-12-29`
- Promoted the 10-step `@itsmadeatnight` look stack + Oddball FX/iGPU lessons into formal rules **`G6–G17`** (modular architecture, procedural PBR/bump/roughness maps, emissive practicals w/ `30–50%` dark windows, baked zero-shadow pools + Intel Iris Xe shadow-pool safety, depth mist/`FogExp2`, wet/clearcoat reflections, instanced/shared-mesh particles, selective HDR bloom keeping signs sharp, motion blur OFF for dialogue, `AgX`/`ACES` grade w/ `p5 ≥ 0.06` shadow floor, 2D-in-3D violet shadow separation, and transparent FX `depthWrite=false` outline safety).
- Added **`I9`**: incremental one-layer-at-a-time checkpoint & undo-only-last-regression workflow.
- Upgraded `tools/qa/qa_look.py` with automated **`G7` detail energy**, **`G13` blown-out highlight clipping**, **`G15` crushed-black `p5` floor**, and **`G16` `p95/p5` contrast ratio** checks.

## `2.1.0` — `2026-12-29`
- Merged strongest operational rules from the user-supplied `RULES v2` review while fixing its 6 internal typos (`E4` *"roughly"*, `B15` vs `C12` ending, `B8` vs `F4` line-to-shot, `v1 F32 → D9`, `qa_motion` vs `collision_check`, and keeping `assets.json` tracked in git).
- Added `MAY` tag, `RETIRED`-ID policy, `A7–A8` (`sources.json` + copycat log), `B9–B12` (joke density, specific numbers, line-to-beat, stress markup), `C9–C10` (voice approval + `8 ± 2 / 10 s` SFX budget), `E6–E7` (staggered reactors + `0.8–1.4 s` novelty), `F10` (transition repeat cap + twist cut ban), `G4` (`≤ 4` words, `≥ 3%` height), `H4` (`60–75%` twist window), `J6` (living-person likeness), and `saves, subs_gained` analytics columns.
- Added [`MAPPING_V1_V2.md`](MAPPING_V1_V2.md) and [`schemas/sources.example.json`](schemas/sources.example.json).
- Added runnable [`tools/qa/qa_script.py`](../tools/qa/qa_script.py) and [`tools/qa/qa_timing.py`](../tools/qa/qa_timing.py) wired into `qa_gate.py`, `gate.ps1`, and `gate.sh`; upgraded `qa_captions.py` with `x: 8–88%` width bounds.

## `2.0.0` — `2026-12-29`
- Split monolithic 51-rule `RULEBOOK.md` into `RULES.md`, `METRICS.md`, `RUNBOOK.md`, `CHECKLIST.md` with flat IDs (`A1–K3`), fixed all 8 core contradictions, added `tools/qa/` suite.
