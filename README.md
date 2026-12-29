# Oddball Avenue

Vertical `9:16` animated comedy Shorts (`1080×1920`, `30 fps`, optional `60 fps` target) combining **2D Ricks-style unlit character cards** inside **inked 3D Blender 5.3.1 EEVEE worlds**.

---

## Active Pipeline (Blender 5.3.1 EEVEE + `tools/ricks_kit_template/`)

1. **Shared template:** [`tools/ricks_kit_template/`](tools/ricks_kit_template/) — single canonical copy of `build.py`, `export.mjs`, `web/{export.html, export_page.js, motion.js}`, and `parts/{a_lib.py, b_props.py, c_fx.py, e_cards_cam.py, f_drive.py}`.
2. **Unified CLI entrypoint:** [`tools/ricks_cli.py`](tools/ricks_cli.py)
   ```powershell
   python tools/ricks_cli.py export <project_dir>
   python tools/ricks_cli.py proxy  <project_dir> --frames 0-89
   python tools/ricks_cli.py render <project_dir> --frames 0-89 --resume
   python tools/ricks_cli.py mux    <project_dir> --out episodes/<name>.mp4
   python tools/ricks_cli.py qa     <project_dir> --video episodes/<name>.mp4 [--strict]
   ```
3. **Active rules & docs (`v2.4.1`):**
   - [`rules/RULES.md`](rules/RULES.md) — canonical normative rules (`A1–K3`)
   - [`rules/RUNBOOK.md`](rules/RUNBOOK.md) — `S1–S39` step-by-step workflow
   - [`rules/METRICS.md`](rules/METRICS.md) — automated QA thresholds & Kill List
   - [`rules/CHECKLIST.md`](rules/CHECKLIST.md) — pre-ship automated + human gate
   - [`rules/CAST_SPEC.md`](rules/CAST_SPEC.md) · [`rules/PERF_API.md`](rules/PERF_API.md) · [`rules/ART_DIRECTION.md`](rules/ART_DIRECTION.md)
   - [`rules/RICKS_SAFE_SKILL_WRAPPER.md`](rules/RICKS_SAFE_SKILL_WRAPPER.md) — overrides for external set-building skills
4. **Automated QA suite:** [`tools/qa/`](tools/qa/) (`gate.ps1`, `gate.sh`, `qa_gate.py`, `motion/qa_motion.py`, `qa_audio.py`, `qa_look.py`, `qa_still.py`, `qa_captions.py`, `qa_script.py`, `qa_timing.py`, `test_smoke.py`).

## Repository Layout

| Path | Status | Purpose |
|---|---|---|
| `episodes/` | Active deliverables | Versioned final MP4s (`_v2`, `_v3`, … never overwrite) & contact sheets |
| `mona_lisa_ricks_kit/` | Active (Ep7 Blender) | *The Mona Lisa Heist* Blender Ricks-kit project |
| `test_5s_neon_street/` | Reference test | 5 s rain-soaked neon street look test (`V22`, `V24`) |
| `test_3s_busy_day/` | Reference test | 3 s sunlit bakery/coffee plaza test (`V241`, `G1 = 0.659`) |
| `test_3s_hurdle_race/` | Reference test | 3 s sunlit stadium hurdle race test (`V241`, `100%` motion, `51.1%` area) |
| `morning_garden_short/` | Incomplete WIP | Has stills + card manifest; full frames not yet rendered |
| `tools/ricks_kit_template/` | Active shared kit | Canonical Blender Ricks-kit template (no more copy-pasting core files) |
| `tools/qa/` | Active QA gate | Multi-domain gate + bundled `motion/qa_motion.py` + `test_smoke.py` |
| `rules/` | Canonical docs | `v2.4.1` rulebook, runbook, metrics, specs, schemas |
| `audio/` | Legacy / draft-only | Procedural TTS/SFX helpers (shipping Shorts require real licensed files per `C8`/`C10`) |
| `studio/` | Legacy Remotion stack | Earlier Three.js/Remotion pipeline (Ep1–Ep8 Remotion masters) |
| `logs/uploads.csv` | Analytics log | Track 24 h / 72 h YouTube Shorts metrics (`1` changed variable/upload) |

## Requirements
- **Blender 5.3.1** (`C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`)
- **Node.js 22+** + `playwright-core` (MS Edge / Chromium)
- **Python 3.10+** (`numpy`, `pillow`)
- **FFmpeg / FFprobe** on `PATH`

## Running Smoke Tests
```powershell
python "d:\Oddball Avenue\tools\qa\test_smoke.py"
```
