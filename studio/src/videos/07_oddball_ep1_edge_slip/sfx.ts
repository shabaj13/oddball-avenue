import {type Sfx, cue, cameraSfx} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';

export const SFX: Sfx[] = [
  ...cameraSfx({whip: 'whoosh', kick: 'thud', v: 0.22}),
  cue(R.shot1 + 0.4, 'car_horn', 'Armored Van blares horn racing behind Jack in alley', 0.23),
  cue(R.shot3 + 3.1, 'boing', 'Jack leaps cleanly over green parking meter', 0.23),
  cue(R.shot4 + 2.2, 'impact', 'Steel security shutter slams shut behind Jack', 0.26),
  cue(R.shot5 + 2.3, 'swish', 'Comic-ink FFFT-POP Door-Slip Dodge between van bumper and wall', 0.25),
  cue(R.shot7 + 0.35, 'pop', 'Jack sticks yellow TIP PLS sticky note onto Bobby cap brim', 0.23),
  cue(R.shot7 + 3.3, 'riser', 'Zero-Point receipt ignites cyan inside diner dusk glow', 0.25),
  cue(R.shot8 + 0.25, 'ding', 'Crimson tracking eyes snap open on hovering Zero Drone', 0.27),
];
