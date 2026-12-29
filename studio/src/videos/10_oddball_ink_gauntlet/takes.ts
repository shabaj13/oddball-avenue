import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R, END_REAL} from './timeline';

export const PROPS: Props = {
  turbine: [[-2.15, 1.15, 6.35], [0.9, 0.9, 0.6]],
  jar01: [[-0.45, 0.95, 5.45], [0.7, 1.1, 0.6]],
  lift: [[2.35, 1.25, 5.45], [1.2, 1.5, 0.4]],
  trapTube: [[-0.15, 0.9, 6.95], [1.1, 1.6, 1.1]],
};

export const TAKES: Take[] = [
  {
    name: 'shot1',
    why: 'Tight impact FS: Bobby dragged toward Ink-Extractor turbine while Jack shouts warning',
    keys: [
      K(R.shot1, ['bobby', 'jack'], 'FS', -6, 6, 44, {push: 1.0}),
    ],
  },
  {
    name: 'shot2',
    why: 'Tight FS on Mr. Zero gripping Ink-Extractor under $2,000,000 scoreboard',
    keys: [
      K(R.shot2, 'mrzero', 'FS', -4, 3, 42, {push: 0.98}),
    ],
  },
  {
    name: 'shot2_lift',
    why: 'Tight FS onto spinning red lasers and Freight Lift target',
    keys: [
      K(R.shot2_lift, ['jack', 'bobby'], 'FS', 10, 8, 44, {push: 1.06}),
    ],
  },
  {
    name: 'shot3',
    why: 'Tight MS on Richie flexing cash next to upright Vacuum Turbine shredding bills',
    keys: [
      K(R.shot3, ['richie', 'prop:turbine'], 'MS', 6, 5, 42, {push: 1.1}),
    ],
  },
  {
    name: 'shot4',
    why: 'Tight MS on Lexi pointing at cracking Jar #01',
    keys: [
      K(R.shot4, ['lexi', 'prop:jar01'], 'MS', -6, 5, 42, {push: 1.08}),
    ],
  },
  {
    name: 'shot4_ghost',
    why: 'Close MS on #01 Shadow Cartoon Hero rising from shattered jar ink beside Lexi',
    keys: [
      K(R.shot4_ghost, ['prop:jar01', 'lexi'], 'MS', 4, 4, 40, {push: 1.1}),
    ],
  },
  {
    name: 'shot5',
    why: 'Tight MCU on Jack telling Timmy to fold paper-thin',
    keys: [
      K(R.shot5, ['jack', 'timmy'], 'MCU', -4, 3, 40, {push: 1.06}),
    ],
  },
  {
    name: 'shot6',
    why: 'Tight MCU on Timmy folding 90° flat into paper dart ("Bet!")',
    keys: [
      K(R.shot6, 'timmy', 'MCU', -6, 3, 40, {push: 1.08}),
    ],
  },
  {
    name: 'shot6_fly',
    why: 'Tight tracking FS on paper-dart Timmy flying across lasers to slam green Override switch',
    keys: [
      K(R.shot6_fly, 'timmy', 'FS', 12, 6, 44, {push: 1.06}),
    ],
  },
  {
    name: 'shot6b',
    why: 'Tight MS on Bobby & Lexi sprinting toward open green Freight Lift',
    keys: [
      K(R.shot6b, ['bobby', 'lexi'], 'MS', -8, 6, 44, {push: 1.06}),
    ],
  },
  {
    name: 'shot7',
    why: 'Tight MS as Armored Quartz Cylinder #04 slams straight down around Jack',
    keys: [
      K(R.shot7, ['jack', 'prop:trapTube'], 'MS', 0, 5, 42, {push: 1.06}),
    ],
  },
  {
    name: 'shot8',
    why: 'Tight MS on Lexi & Bobby pounding unbreakable armored glass',
    keys: [
      K(R.shot8, ['lexi', 'bobby'], 'MS', 4, 4, 42, {push: 1.08}),
    ],
  },
  {
    name: 'shot8_lock',
    why: 'Close ECU framing Jack inside SPECIMEN #04: LOCKED cylinder beside Lexi',
    keys: [
      K(R.shot8_lock, ['jack', 'prop:trapTube'], 'MCU', -4, 4, 40, {push: 1.06}),
    ],
  },
  {
    name: 'shot9',
    why: 'Tight FS on Mr. Zero aiming Ink-Extractor under SPECIMEN #04: LOCKED board',
    keys: [
      K(R.shot9, 'mrzero', 'FS', 4, 3, 42, {push: 0.98}),
    ],
  },
  {
    name: 'shot9b',
    why: 'Tight horror push-in on Jack locked inside Jar #04 glass under crimson beams',
    keys: [
      K(R.shot9b, ['jack', 'prop:trapTube'], 'MCU', 0, 3, 40, {push: 1.06}),
      K(Math.min(END_REAL - 0.1, R.shot9b + 1.5), 'jack', 'MCU', 2, 2, 38, {move: 'dolly', lead: 0.0, dur: 1.2, push: 1.12}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: R.shot1 + 0.2, a: 0.22, z: 0.07},
  {t: R.shot3 + 1.4, a: 0.20, z: 0.06},
  {t: R.shot6_fly + 1.4, a: 0.24, z: 0.08},
  {t: R.shot7 + 0.45, a: 0.28, z: 0.1},
  {t: R.shot9 + 0.1, a: 0.22, z: 0.08},
];

export const WHIPS: Whip[] = [
  {t: R.shot3, s: 1},
  {t: R.shot5, s: -1},
  {t: R.shot8, s: 1},
];

export const FLASHES: Flash[] = [
  {t: R.shot4_ghost, a: 0.65},
  {t: R.shot7 + 0.45, a: 0.8},
  {t: R.shot9, a: 0.65},
];
