import {type Sfx, cue, cameraSfx} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';

export const SFX: Sfx[] = [
  ...cameraSfx({whip: 'whoosh', kick: null, flash: null, v: 0.24}),
  cue(R.shot1_slam + 0.1, 'impact', '50-ton steel panini press slams safe flat beside Bobby', 0.28),
  cue(R.shot2 + 0.05, 'click', 'Vault PA speaker clicks live as Mr. Zero speaks', 0.22),
  cue(R.shot3b + 0.52, 'buzz_wrong', 'Timmy slams glowing red Bonus Round button', 0.26),
  cue(R.shot5 + 1.65, 'shutter', 'Spinning 3D red laser slices solid gold trophy in half', 0.26),
  cue(R.shot6b + 0.15, 'swish', 'Jack snaps 90 degrees razor-thin into floor seam side-on', 0.25),
  cue(R.shot6c + 0.05, 'impact', '50-ton press slams shut onto vault floor seam', 0.28),
  cue(R.shot7 + 0.15, 'cash', 'Winner chime and illuminated $1,000,000 glass vault rises', 0.26),
  cue(R.shot8_jars + 0.15, 'riser', 'Lexi points at extraction rack with #01-#04 cartoon jars', 0.26),
  cue(R.shot8b_drain + 0.1, 'ding', 'Specimen #04: JACK MILLER drain sequence starts', 0.25),
  cue(R.shot9 + 0.15, 'thud', 'Crimson lock engages as Mr. Zero aims Ink-Extractor', 0.26),
  cue(R.shot10_jar + 0.1, 'riser', 'Pulsing blue Jar #04 full-frame drain + loop riser', 0.25),
];
