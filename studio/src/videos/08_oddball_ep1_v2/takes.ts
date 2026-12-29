import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R, END_REAL} from './timeline';

export const PROPS: Props = {
  vanAlley: [[-1.95, 1.05, 3.0], [1.1, 1.0, 1.6]],
  vanCab: [[-2.0, 1.15, 6.4], [1.2, 0.8, 1.1]],
  heroReceipt: [[1.85, 1.35, 8.85], [0.55, 0.65, 0.25]],
  drone: [[1.85, 1.95, 5.4], 0.4],
};

export const TAKES: Take[] = [
  {
    name: 'shot1',
    why: 'Frame 1 already in motion: Jack sprints forward gripping coffee ahead of rushing Armored Van',
    keys: [
      K(R.shot1, 'jack', 'MCU', -10, 5, 44, {push: 1.04}),
      K(R.shot1 + 2.4, ['jack', 'prop:vanAlley'], 'FS', 14, 10, 48, {move: 'dolly', lead: 0.0, dur: 2.2, push: 1.0}),
    ],
  },
  {
    name: 'shot2',
    why: 'Whip onto Bobby over sky-blue diner window gripping red can',
    keys: [
      K(R.shot2, 'bobby', 'WS', 4, 5, 44, {push: 0.84}),
      K(R.shot2 + 2.5, 'bobby', 'WS', 6, 4, 44, {move: 'arc', lead: 0.0, dur: 2.2, push: 0.86}),
    ],
  },
  {
    name: 'shot3',
    why: 'Side track following Jack vaulting meter cleanly gripping coffee',
    keys: [
      K(R.shot3, 'jack', 'MS', -16, 6, 42, {push: 1.02}),
      K(R.shot3 + 3.8, 'jack', 'FS', 16, 9, 44, {move: 'arc', lead: 0.0, dur: 3.2, push: 1.06}),
    ],
  },
  {
    name: 'shot4',
    why: 'Push-in showing Jack trapped between closing steel shutter and van bumper',
    keys: [
      K(R.shot4, 'jack', 'WS', 20, 10, 46, {push: 0.84}),
      K(R.shot4 + 2.8, 'jack', 'WS', 18, 6, 46, {move: 'dolly', lead: 0.0, dur: 2.4, push: 0.88}),
    ],
  },
  {
    name: 'shot5',
    why: 'Clean MCU on Bobby panicking over diner glass (zero meter poles)',
    keys: [
      K(R.shot5, 'bobby', 'MS', -10, 4, 40, {push: 1.06}),
      K(R.shot5 + 2.4, 'bobby', 'MCU', 8, 2, 38, {move: 'dolly', lead: 0.0, dur: 2.0, push: 1.12}),
    ],
  },
  {
    name: 'shot6',
    why: 'Large clear Edge-Turn setup -> 90-deg slide out between van and shutter',
    keys: [
      K(R.shot6, 'jack', 'MS', 26, 8, 42, {push: 1.06}),
      K(R.shot6 + 3.2, ['jack', 'prop:vanCab'], 'FS', 20, 12, 46, {move: 'arc', lead: 0.0, dur: 2.8, push: 1.04}),
    ],
  },
  {
    name: 'shot7',
    why: 'Jack flaps in van exhaust blast then smirks gripping coffee',
    keys: [
      K(R.shot7, 'jack', 'MS', -18, 4, 40, {push: 1.04}),
      K(R.shot7 + 2.4, 'jack', 'MCU', 10, 3, 38, {move: 'arc', lead: 0.0, dur: 2.0, push: 1.1}),
    ],
  },
  {
    name: 'shot7b',
    why: 'Whip to detailed 3D Armored Van cab shaking with driver silhouette',
    keys: [
      K(R.shot7b, 'prop:vanCab', 'MS', 24, 6, 42, {push: 1.08}),
    ],
  },
  {
    name: 'shot8',
    why: 'Symmetric two-shot outside Odd Corner Diner as cyan glow hits faces',
    keys: [
      K(R.shot8, ['jack', 'bobby'], 'WS', -6, 7, 46, {push: 0.86}),
      K(R.shot8 + 3.0, ['jack', 'bobby'], 'WS', 2, 5, 46, {move: 'arc', lead: 0.0, dur: 2.5, push: 0.88}),
    ],
  },
  {
    name: 'shot9',
    why: 'QC Rule #10: Full-size ECU insert on Glowing Zero-Point Receipt held by white mittens',
    keys: [
      K(R.shot9, 'prop:heroReceipt', 'MCU', 0, 2, 30, {push: 1.06}),
    ],
  },
  {
    name: 'shot9b',
    why: 'Close cliffhanger: Jack (front) & Bobby under glowing red-eyed Zero Drone',
    keys: [
      K(R.shot9b, ['jack', 'bobby', 'prop:drone'], 'WS', -10, 8, 46, {push: 1.0}),
      K(Math.min(END_REAL - 0.15, R.shot9b + 2.0), ['jack', 'bobby', 'prop:drone'], 'WS', -14, 10, 48, {move: 'dolly', lead: 0.0, dur: 1.6, push: 0.98}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: R.shot4 + 2.2, a: 0.24, z: 0.08},
  {t: R.shot6 + 2.6, a: 0.22, z: 0.08},
  {t: R.shot9 + 0.15, a: 0.22, z: 0.08},
];

export const WHIPS: Whip[] = [
  {t: R.shot2, s: 1},
  {t: R.shot5, s: -1},
  {t: R.shot7, s: 1},
  {t: R.shot7b, s: -1},
  {t: R.shot8, s: 1},
];

export const FLASHES: Flash[] = [];
