import {type Sfx, cue} from '../../engine/audio/sfx_api';
import {LINE_BOUNDS, PANIC_T, SHOT_REAL} from './timeline';

export const SFX: Sfx[] = [
  cue(SHOT_REAL.vincenzo_unhook, 'oddball_ep7_monalisa/sfx/whip.wav', 'Whip to Vincenzo at Mona Lisa frame', 0.22),
  cue(9.65, 'oddball_ep7_monalisa/sfx/frame_clack.wav', 'Vincenzo unhooks Mona Lisa cleanly off pegs', 0.30),
  cue(SHOT_REAL.richie_security, 'oddball_ep7_monalisa/sfx/whip.wav', 'Whip to Curator Richie flexing security', 0.22),
  cue(SHOT_REAL.door_locked, 'oddball_ep7_monalisa/sfx/whip.wav', 'Whip to locked museum exit door', 0.22),
  cue(SHOT_REAL.timmy_unlock + 0.35, 'oddball_ep7_monalisa/sfx/door_unlock.wav', 'Timmy unlocks heavy exit door with brass key', 0.32),
  cue(SHOT_REAL.empty_frame, 'oddball_ep7_monalisa/sfx/ding.wav', 'Deadpan reveal of empty frame BRB sticky note', 0.20),
  cue(PANIC_T, 'oddball_ep7_monalisa/sfx/scratch.wav', 'Record scratch stop right as Richie panics', 0.30),
  cue(SHOT_REAL.closet_payoff, 'oddball_ep7_monalisa/sfx/whip.wav', 'Whip cut to Vincenzo closet payoff', 0.24),
  cue(38.10, 'oddball_ep7_monalisa/sfx/shutter.wav', 'Tourist camera flash on empty wall', 0.22),
  cue(38.95, 'oddball_ep7_monalisa/sfx/shutter.wav', 'Second tourist camera flash', 0.20),
  cue(LINE_BOUNDS['09_jack3'][1] + 0.05, 'oddball_ep7_monalisa/sfx/boom.wav', 'Final deadpan sting', 0.25),
];