import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R, END_REAL} from './timeline';

export const PROPS: Props = {
  toaster: [[-0.08, 0.78, 7.98], 0.35],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'High crane on crooked purple car over two yellow bays, then sweep onto angry Bobby pointing',
    keys: [
      K(R.hook, 'car:0', 'FS', -26, 24, 48, {push: 1.0}),
      K(R.hook + 1.6, 'arms:bobby', 'FS', -22, 10, 44, {move: 'arc', lead: 0.0, dur: 1.2, push: 1.08}),
    ],
  },
  {
    name: 'richie',
    why: 'Smooth orbit around Richie flexing beside parking bay and meter',
    keys: [
      K(R.richie, 'richie', 'MS', -34, 6, 40, {push: 1.02}),
      K(R.richie + 2.5, 'richie', 'MCU', -14, 4, 38, {move: 'arc', lead: 0.0, dur: 2.2, push: 1.12}),
    ],
  },
  {
    name: 'boil',
    why: 'Low-angle dolly push into furious Bobby on open sidewalk',
    keys: [
      K(R.boil, 'bobby', 'MS', -24, -6, 38, {push: 1.08}),
      K(R.boil + 1.8, 'bobby', 'CU', -4, 3, 36, {move: 'dolly', lead: 0.0, dur: 1.6, push: 1.15}),
    ],
  },
  {
    name: 'jack',
    why: 'Deadpan Jack shrug, then quick pan right to Timmy walking in with the toaster',
    keys: [
      K(R.jack, 'arms:jack', 'MCU', -24, 4, 38, {push: 1.04}),
      K(R.jack + 2.7, ['jack', 'timmy'], 'FS', -24, 10, 44, {move: 'arc', lead: 0.0, dur: 1.8, push: 1.06}),
    ],
  },
  {
    name: 'timmy',
    why: 'Orbit and push onto Timmy and his glowing cyan toaster',
    keys: [
      K(R.timmy, ['timmy', 'prop:toaster'], 'MS', -28, 9, 42, {push: 1.0}),
      K(R.timmy + 3.4, ['timmy', 'prop:toaster'], 'MS', -16, -2, 40, {move: 'arc', lead: 0.0, dur: 2.6, push: 1.08}),
    ],
  },
  {
    name: 'payoff',
    why: 'High diagonal pull-out framing Bobby, Jack, Lexi, Timmy and glowing toaster cleanly',
    keys: [
      K(R.payoff, ['lexi', 'timmy'], 'FS', -26, 12, 44, {push: 1.0}),
      K(Math.min(END_REAL - 0.2, R.payoff + 1.3), ['bobby', 'jack', 'lexi', 'timmy'], 'WS', -32, 20, 46, {move: 'dolly', lead: 0.0, dur: 1.1, push: 0.96}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: R.boil + 0.15, a: 0.22, z: 0.08},
  {t: R.timmy + 3.2, a: 0.28, z: 0.1},
];

export const WHIPS: Whip[] = [
  {t: R.richie, s: 1},
  {t: R.boil, s: -1},
  {t: R.jack, s: 1},
];

export const FLASHES: Flash[] = [];
