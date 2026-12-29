import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R, END_REAL} from './timeline';

export const PROPS: Props = {
  vanAlley: [[-1.95, 1.05, 3.0], [1.1, 1.0, 1.6]],
  vanCab: [[-2.0, 1.1, 6.4], [1.2, 0.8, 1.1]],
  receipt: [[1.82, 0.86, 7.76], 0.3],
  drone: [[2.95, 1.78, 5.45], 0.45],
};

export const TAKES: Take[] = [
  {
    name: 'shot1',
    why: 'Backward dolly ahead of Jack running out of the brick alley in front of the rushing Armored Van',
    keys: [
      K(R.shot1, 'jack', 'MCU', -10, 5, 44, {push: 1.04}),
      K(R.shot1 + 2.5, ['jack', 'prop:vanAlley'], 'FS', 14, 10, 48, {move: 'dolly', lead: 0.0, dur: 2.3, push: 1.0}),
    ],
  },
  {
    name: 'shot2',
    why: 'Whip onto furious Bobby outside Odd Corner Diner waving his crushed soda can',
    keys: [
      K(R.shot2, 'bobby', 'MS', -18, 5, 40, {push: 1.04}),
      K(R.shot2 + 3.0, 'bobby', 'MCU', 12, 3, 38, {move: 'arc', lead: 0.0, dur: 2.6, push: 1.12}),
    ],
  },
  {
    name: 'shot3',
    why: 'Side track following Jack vaulting cleanly over the green meter with intact coffee',
    keys: [
      K(R.shot3, 'jack', 'MS', -16, 6, 42, {push: 1.02}),
      K(R.shot3 + 4.2, 'jack', 'FS', 18, 9, 44, {move: 'arc', lead: 0.0, dur: 3.6, push: 1.06}),
    ],
  },
  {
    name: 'shot4',
    why: 'Push-in from right diagonal showing Jack trapped between closing steel shutter and approaching van bumper',
    keys: [
      K(R.shot4, 'jack', 'FS', 26, 12, 46, {push: 1.02}),
      K(R.shot4 + 2.8, 'jack', 'MCU', 32, 6, 42, {move: 'dolly', lead: 0.0, dur: 2.4, push: 1.12}),
    ],
  },
  {
    name: 'shot4b',
    why: 'Snap whip to Bobby panicking at the brick corner',
    keys: [
      K(R.shot4b, 'bobby', 'MS', -14, 4, 40, {push: 1.08}),
      K(R.shot4b + 2.5, 'bobby', 'CU', 6, 2, 38, {move: 'dolly', lead: 0.0, dur: 2.2, push: 1.14}),
    ],
  },
  {
    name: 'shot5',
    why: 'Orbit tight onto Jack turning 90-deg paper-thin and sliding cleanly through the van-to-shutter slit',
    keys: [
      K(R.shot5, 'jack', 'MS', 26, 8, 42, {push: 1.06}),
      K(R.shot5 + 3.2, ['jack', 'prop:vanCab'], 'FS', 20, 12, 46, {move: 'arc', lead: 0.0, dur: 2.8, push: 1.04}),
    ],
  },
  {
    name: 'shot6',
    why: 'Snap to Jack flapping in the exhaust wind then dropping dry smirk',
    keys: [
      K(R.shot6, 'jack', 'MS', -18, 4, 40, {push: 1.04}),
      K(R.shot6 + 2.4, 'jack', 'MCU', 10, 3, 38, {move: 'arc', lead: 0.0, dur: 2.0, push: 1.1}),
    ],
  },
  {
    name: 'shot6b',
    why: 'Quick whip to the Armored Van cab shaking as the 3D driver shouts',
    keys: [
      K(R.shot6b, 'prop:vanCab', 'MS', 24, 6, 42, {push: 1.08}),
    ],
  },
  {
    name: 'shot7',
    why: 'Warm two-shot outside Odd Corner Diner as coffee swaps and cyan receipt ignites',
    keys: [
      K(R.shot7, ['jack', 'bobby'], 'FS', -16, 7, 42, {push: 1.02}),
      K(R.shot7 + 3.2, ['jack', 'bobby', 'prop:receipt'], 'MS', 10, 4, 40, {move: 'arc', lead: 0.0, dur: 2.8, push: 1.08}),
    ],
  },
  {
    name: 'shot8',
    why: 'Tight on cyan receipt + Jack facing front while backing away as Crimson Zero Drone wakes in background',
    keys: [
      K(R.shot8, ['jack', 'prop:receipt'], 'MCU', -12, 5, 40, {push: 1.04}),
      K(Math.min(END_REAL - 0.25, R.shot8 + 2.4), ['jack', 'bobby', 'prop:drone'], 'WS', -14, 10, 46, {move: 'dolly', lead: 0.0, dur: 1.9, push: 0.98}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: R.shot4 + 2.2, a: 0.26, z: 0.1},
  {t: R.shot5 + 2.5, a: 0.22, z: 0.08},
  {t: R.shot8 + 0.2, a: 0.24, z: 0.09},
];

export const WHIPS: Whip[] = [
  {t: R.shot2, s: 1},
  {t: R.shot4b, s: -1},
  {t: R.shot6, s: 1},
  {t: R.shot6b, s: -1},
  {t: R.shot7, s: 1},
];

export const FLASHES: Flash[] = [];
