"""Oddball Avenue legacy audio utilities (TTS, draft SFX, and -14 LUFS mastering).

NOTE (`RULES.md` v2.4.1, Rule C6): Procedural SFX generation (`sfx_lib.py`) is
**DEPRECATED / draft-only**. Shipped masters must use real licensed audio files
logged in `assets.json` and muxed via `tools/ricks_cli.py mux`.
"""

from .tts_gen import (
    ODDBALL_VOICES,
    PRESET_VOICES,
    export_srt,
    generate_batch,
    synthesize_line,
)
from .mix_master import mix_to_master
from . import sfx_lib

__all__ = [
    "ODDBALL_VOICES",
    "PRESET_VOICES",
    "export_srt",
    "generate_batch",
    "synthesize_line",
    "mix_to_master",
    "sfx_lib",
]
