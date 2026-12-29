import {type Sfx, cue, cameraSfx} from '../../engine/audio/sfx_api';
import {SHOT_REAL as R} from './timeline';

export const SFX: Sfx[] = [
  ...cameraSfx({whip: 'whoosh', kick: null, flash: null, v: 0.24}),
  cue(R.shot1 + 0.15, 'riser', 'Ink-Extractor vacuum turbine roars to max', 0.26),
  cue(R.shot2 + 0.05, 'click', 'Vault PA clicks live as Mr. Zero speaks', 0.22),
  cue(R.shot3 + 1.4, 'buzz_wrong', 'Vacuum turbine shreds Richie stacked cash with sparks', 0.26),
  cue(R.shot4_ghost + 0.1, 'shutter', 'Shattered Jar #01 releases #01 Shadow Cartoon silhouette', 0.26),
  cue(R.shot6_fly + 0.15, 'swish', 'Paper-thin Timmy darts cleanly across spinning lasers', 0.25),
  cue(R.shot6_fly + 1.45, 'ding', 'Timmy slams green Elevator Override button stopping lasers', 0.26),
  cue(R.shot7 + 0.45, 'impact', 'Armored Quartz Specimen #04 cylinder slams down around Jack', 0.28),
  cue(R.shot9 + 0.15, 'thud', 'Crimson lock engages as Mr. Zero levels Ink-Extractor', 0.26),
];
