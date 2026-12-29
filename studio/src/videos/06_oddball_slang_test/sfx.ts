import {type Sfx, cue, cameraSfx} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';

export const SFX: Sfx[] = [
  ...cameraSfx({whip: 'whoosh', kick: 'thud', v: 0.22}),
  cue(R.hook + 0.35, 'car_horn', 'Car crooked across both yellow spaces in crane-down hook', 0.24),
  cue(R.richie + 0.45, 'coins', 'Richie boasts he bought both meters as coins drop', 0.24),
  cue(R.boil + 0.35, 'boing', 'Bobby shakes in rage screaming he is tweaking', 0.23),
  cue(R.timmy + (R.payoff - R.timmy) * 0.48, 'riser', 'Toaster glows bright cyan as Timmy says it is low-key glowing', 0.25),
  cue(R.payoff + 0.18, 'ding', 'Lexi crosses arms smugly with Skill issue Literally called it', 0.26),
];
