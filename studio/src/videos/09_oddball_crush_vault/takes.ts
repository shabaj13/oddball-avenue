import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R, END_REAL} from './timeline';

export const PROPS: Props = {
  pressSafe: [[-1.05, 0.25, 6.95], [1.0, 0.45, 0.85]],
  scoreboard: [[0, 4.05, 3.3], [2.2, 0.9, 0.4]],
  button: [[1.1, 0.65, 4.4], [0.5, 0.85, 0.5]],
  trophy: [[1.45, 0.75, 6.85], [0.55, 1.0, 0.55]],
  cashBox: [[0, 0.8, 6.8], [0.9, 1.0, 0.65]],
  jarsRack: [[0, 1.05, 5.75], [2.1, 1.05, 0.6]],
  heroJar04: [[0, 1.25, 8.2], [0.68, 0.95, 0.68]],
};

export const TAKES: Take[] = [
  {
    name: 'shot1',
    why: '0-1.35s: Press already falling on Frame 1 above close-up Jack & Timmy (50-75% frame)',
    keys: [
      K(R.shot1, ['jack', 'timmy'], 'MCU', -4, 4, 42, {push: 1.06}),
    ],
  },
  {
    name: 'shot1_slam',
    why: '1.35-2.67s: Whip cut onto safe pancake crushing beside Bobby & Jack',
    keys: [
      K(R.shot1_slam, ['prop:pressSafe', 'bobby'], 'FS', -8, 6, 44, {push: 1.08}),
    ],
  },
  {
    name: 'shot1b',
    why: '2.67-5.21s: Tight MCU on Jack pointing up at waffle-spiked panini press',
    keys: [
      K(R.shot1b, 'jack', 'MCU', -4, 3, 40, {push: 1.06}),
    ],
  },
  {
    name: 'shot2',
    why: 'Tight FS on Mr. Zero on catwalk',
    keys: [
      K(R.shot2, 'mrzero', 'FS', -4, 3, 42, {push: 0.98}),
    ],
  },
  {
    name: 'shot2_rule2',
    why: 'Tight FS on Jack & Bobby inside glowing neon square under descending press',
    keys: [
      K(R.shot2_rule2, ['jack', 'bobby'], 'FS', 8, 9, 44, {push: 1.08}),
    ],
  },
  {
    name: 'shot2b',
    why: 'Tight MS on Bobby hammering steel wall',
    keys: [
      K(R.shot2b, ['bobby', 'jack'], 'MS', -6, 4, 42, {push: 1.1}),
    ],
  },
  {
    name: 'shot3',
    why: 'Tight MS on Timmy (#B68D5C sandy-brown hair) tracing DONT TAKE THE CASH',
    keys: [
      K(R.shot3, 'timmy', 'MS', -8, 4, 42, {push: 1.08}),
    ],
  },
  {
    name: 'shot3b',
    why: 'Tight MCU punch onto Timmy slapping glowing red BONUS ROUND button',
    keys: [
      K(R.shot3b, ['timmy', 'prop:button'], 'MS', 6, 5, 42, {push: 1.12}),
    ],
  },
  {
    name: 'shot4',
    why: 'Tight MS on Jack ducking spinning 3D red lasers',
    keys: [
      K(R.shot4, 'jack', 'MS', 10, 5, 42, {push: 1.12}),
    ],
  },
  {
    name: 'shot5',
    why: 'Tight MS on Richie flexing phone as laser slices gold trophy',
    keys: [
      K(R.shot5, ['richie', 'prop:trophy'], 'MS', -4, 5, 44, {push: 1.08}),
    ],
  },
  {
    name: 'shot6',
    why: 'Tight MS on Lexi (high ponytail + purple tie) & Jack ("Turn sideways!")',
    keys: [
      K(R.shot6, ['lexi', 'jack'], 'MS', -8, 5, 42, {push: 1.1}),
    ],
  },
  {
    name: 'shot6b',
    why: '30-32s Replace wide seam shot: close side-on razor-thin 90-deg snap on Jack',
    keys: [
      K(R.shot6b, 'jack', 'FS', 58, 3, 40, {push: 1.14}),
    ],
  },
  {
    name: 'shot6c',
    why: '32-33.7s Press slam impact flush onto floor seam',
    keys: [
      K(R.shot6c, 'jack', 'FS', 16, 4, 44, {push: 1.12}),
    ],
  },
  {
    name: 'shot7',
    why: 'Tight MS on Bobby reaching over glowing $1,000,000 cash vault',
    keys: [
      K(R.shot7, ['bobby', 'prop:cashBox', 'timmy'], 'MS', -6, 6, 44, {push: 1.1}),
    ],
  },
  {
    name: 'shot8',
    why: 'Tight MS: Lexi blocks Bobby from grabbing cash',
    keys: [
      K(R.shot8, ['lexi', 'bobby'], 'MS', 6, 5, 42, {push: 1.12}),
    ],
  },
  {
    name: 'shot8_jars',
    why: 'Angle 1 (38.65-40.35s): Lexi points at glowing extraction jars',
    keys: [
      K(R.shot8_jars, ['lexi', 'prop:jarsRack'], 'MS', -8, 5, 42, {push: 1.08}),
    ],
  },
  {
    name: 'shot8_jar_cu',
    why: 'Angle 2 (40.35-41.96s): Jar close-up showing suspended cartoon silhouettes',
    keys: [
      K(R.shot8_jar_cu, 'prop:jarsRack', 'MCU', 6, 4, 38, {push: 1.12}),
    ],
  },
  {
    name: 'shot8b_jack',
    why: 'Angle 3 (41.96-43.35s): Tight MCU on Jack face reaction',
    keys: [
      K(R.shot8b_jack, 'jack', 'MCU', -4, 3, 38, {push: 1.1}),
    ],
  },
  {
    name: 'shot8b_drain',
    why: 'Angle 4 (43.35-44.88s): Drain starting on Jar #04 beside Jack',
    keys: [
      K(R.shot8b_drain, ['jack', 'prop:heroJar04'], 'MS', 4, 4, 40, {push: 1.08}),
    ],
  },
  {
    name: 'shot9',
    why: 'Tight FS on Mr. Zero aiming glowing Ink-Extractor',
    keys: [
      K(R.shot9, 'mrzero', 'FS', 4, 3, 42, {push: 0.98}),
    ],
  },
  {
    name: 'shot9b',
    why: 'Tight push-in on Mr. Zero ("Youre just the battery.")',
    keys: [
      K(R.shot9b, 'mrzero', 'MCU', -4, 3, 40, {push: 1.08}),
    ],
  },
  {
    name: 'shot10_jar',
    why: 'Final 5s pt1: Full-frame pulsing BLUE Jar #04 insert + Jack whisper + PART 2 ->',
    keys: [
      K(R.shot10_jar, 'prop:heroJar04', 'MCU', 0, 2, 34, {push: 1.08}),
    ],
  },
  {
    name: 'shot10_loop',
    why: 'Final 5s pt2: Pulsing Jar #04 + press dropping top-of-frame to loop into shot1',
    keys: [
      K(R.shot10_loop, 'prop:heroJar04', 'MCU', 2, 2, 36, {push: 1.06}),
      K(Math.min(END_REAL - 0.05, R.shot10_loop + 1.8), ['jack', 'prop:heroJar04'], 'MCU', -2, 3, 40, {move: 'dolly', lead: 0.0, dur: 1.6, push: 1.04}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: R.shot1_slam + 0.1, a: 0.24, z: 0.08},
  {t: R.shot3b + 0.55, a: 0.20, z: 0.06},
  {t: R.shot5 + 1.65, a: 0.22, z: 0.07},
  {t: R.shot6c + 0.08, a: 0.28, z: 0.1},
  {t: R.shot9 + 0.1, a: 0.22, z: 0.08},
];

export const WHIPS: Whip[] = [
  {t: R.shot2b, s: -1},
  {t: R.shot4, s: 1},
  {t: R.shot8, s: -1},
  {t: R.shot10_jar, s: 1},
];

export const FLASHES: Flash[] = [
  {t: R.shot5 + 1.65, a: 0.7},
  {t: R.shot6c + 0.08, a: 0.85},
  {t: R.shot9, a: 0.65},
];
