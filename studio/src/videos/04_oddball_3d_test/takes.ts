import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R, END_REAL} from './timeline';

// Story 3D props registered by bounds so camera framing includes Richie's crooked car
export const PROPS: Props = {
  toaster: [[-0.08, 0.78, 7.98], 0.35],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'High crane on crooked purple car over two yellow bays, then sweep left to angry Bobby pointing',
    keys: [
      K(R.hook, 'car:0', 'FS', -26, 24, 48, {push: 1.0}),
      K(R.hook + 0.95, 'arms:bobby', 'FS', -22, 10, 44, {move: 'arc', lead: 0.0, dur: 0.85, push: 1.06}),
    ],
  },
  {
    name: 'richie',
    why: 'Arc around Richie flexing cleanly in front of the parking bay',
    keys: [
      K(R.richie, 'richie', 'MS', -34, 6, 40, {push: 1.04}),
      K(R.richie + 0.9, 'richie', 'MCU', -16, 4, 38, {move: 'arc', lead: 0.0, dur: 1.2, push: 1.1}),
    ],
  },
  {
    name: 'boil',
    why: 'Low-angle dolly push into furious Bobby on open sidewalk',
    keys: [
      K(R.boil, 'bobby', 'MS', -24, -6, 38, {push: 1.1}),
      K(R.boil + 0.75, 'bobby', 'CU', -4, 3, 36, {move: 'dolly', lead: 0.0, dur: 0.95, push: 1.14}),
    ],
  },
  {
    name: 'jack',
    why: 'Deadpan Jack shrug, then quick pan right to Timmy holding the toaster',
    keys: [
      K(R.jack, 'arms:jack', 'MCU', -24, 4, 38, {push: 1.04}),
      K(R.jack + 1.65, ['jack', 'timmy'], 'FS', -24, 10, 44, {move: 'arc', lead: 0.0, dur: 1.1, push: 1.06}),
    ],
  },
  {
    name: 'timmy',
    why: 'Orbit and push onto Timmy and his glowing cyan toaster completely clear of car:0',
    keys: [
      K(R.timmy, ['timmy', 'prop:toaster'], 'MS', -28, 9, 42, {push: 1.02}),
      K(R.timmy + 2.2, ['timmy', 'prop:toaster'], 'MS', -16, -2, 40, {move: 'arc', lead: 0.0, dur: 1.9, push: 1.06}),
    ],
  },
  {
    name: 'payoff',
    why: 'High diagonal pull-out framing Bobby, Jack, Lexi, Timmy and glowing toaster cleanly',
    keys: [
      K(R.payoff, ['lexi', 'timmy'], 'FS', -26, 12, 44, {push: 1.0}),
      K(Math.min(14.6, R.payoff + 0.45), ['bobby', 'jack', 'lexi', 'timmy'], 'WS', -32, 20, 46, {move: 'dolly', lead: 0.0, dur: 0.45, push: 0.96}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: R.boil + 0.12, a: 0.22, z: 0.08},
  {t: R.timmy + 2.35, a: 0.28, z: 0.1},
];

export const WHIPS: Whip[] = [
  {t: R.richie, s: 1},
  {t: R.boil, s: -1},
  {t: R.jack, s: 1},
];

export const FLASHES: Flash[] = [];
