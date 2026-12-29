import {type Sfx, cue, cameraSfx} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';

export const SFX: Sfx[] = [
  ...cameraSfx({whip: 'whoosh', kick: 'thud', v: 0.22}),
  cue(R.hook + 0.35, 'car_horn', 'Car crooked across both yellow spaces in crane-down hook', 0.24),
  cue(R.richie + 0.45, 'coins', 'Richie boasts he bought both parking meters as coins drop', 0.24),
  cue(R.boil + 0.35, 'boing', 'Bobby shakes in rage declaring he is the calmest guy', 0.23),
  cue(R.timmy + 2.35, 'riser', 'Toaster shifts to intense glowing cyan as Timmy says it is glowing', 0.25),
  cue(R.payoff + 0.18, 'ding', 'Lexi crosses arms smugly with Called it punchline', 0.26),
];
