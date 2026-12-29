import {type Sfx, cue, cameraSfx} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';

export const SFX: Sfx[] = [
  ...cameraSfx({whip: 'whoosh', kick: 'thud', v: 0.22}),
  cue(R.shot1 + 0.35, 'car_horn', 'Armored Van blares horn racing behind Jack in alley', 0.23),
  cue(R.shot3 + 3.0, 'boing', 'Jack vaults cleanly over green parking meter', 0.23),
  cue(R.shot4 + 2.1, 'impact', 'Steel security shutter slams shut behind Jack', 0.26),
  cue(R.shot6 + 2.3, 'swish', 'Comic-ink FFFT-POP Door-Slip Edge-Turn between van and wall', 0.25),
  cue(R.shot8 + 0.35, 'pop', 'Jack sticks yellow TIP PLS note onto Bobby cap brim', 0.23),
  cue(R.shot8 + 3.0, 'riser', 'Receipt sparks neon cyan under Odd Corner Diner awning', 0.25),
  cue(R.shot9 + 0.15, 'ding', 'Full-size Zero-Point Asset #04 tracking alert locks on', 0.27),
];
