import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {SHOT_REAL as R} from './timeline';

export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  toaster?: {p: V3; power: number};
  clock: number;
  nStoryCars: number;
};

export function stage(f: number): Stage {
  const s = shotAt(f);
  const lf = s.lf;
  const P: PersonP[] = [];

  // Richie's #6A28C6 purple luxury sedan parked blatantly crooked across BOTH yellow parking bays (x = 0.7..4.9, center 2.8)
  // Positioned right of x=+0.7 so characters staged on x=-2.4..0.1 are NEVER occluded by the car!
  const K: CarP[] = [
    {p: [2.8, 0, 9.52], ry: Math.PI - 0.34, col: '#6A28C6', door: s.name === 'timmy' ? 0.5 : 0},
    {p: [-8.4, 0, 9.45], ry: Math.PI, col: '#2f4f6a'},
    {p: [10.6, 0, 9.45], ry: Math.PI, col: '#a8443a'},
  ];

  const coinDrop = s.name === 'richie' ? ((lf % 35) / 35) : undefined;
  // Parking meters sit cleanly on the curb flanking the two stalls (+0.65 and +4.95)
  const Mt: MeterP[] = [
    {p: [0.65, 0, 8.15], flag: 1, coin: coinDrop},
    {p: [4.95, 0, 8.15], flag: 1, coin: coinDrop},
  ];
  const things: Things = {};
  let toaster: {p: V3; power: number} | undefined;

  switch (s.name) {
    case 'hook': {
      P.push(
        {
          who: 'bobby',
          p: [-1.55, 0, 7.65],
          dir: 1,
          ...seq(lf, [[0, 'point', 'angry'], [26, 'flex', 'rage']]),
          sweat: true,
          gaze: [2.8, 0.85, 9.52],
        },
        {
          who: 'jack',
          p: [-0.65, 0, 7.25],
          ...seq(lf, [[0, 'idle', 'neutral'], [26, 'shrug', 'smirk']]),
          gaze: 'cam',
        },
        {
          who: 'richie',
          p: [0.15, 0, 7.5],
          act: 'proud',
          expr: 'smug',
          gaze: [-1.55, 1.35, 7.65],
        },
      );
      break;
    }
    case 'richie': {
      P.push(
        {
          who: 'richie',
          p: [-0.65, 0, 7.75],
          ...seq(lf, [[0, 'flex', 'smug'], [22, 'present', 'grin']]),
          talk: true,
          gaze: 'cam',
        },
        {
          who: 'bobby',
          p: [-2.15, 0, 7.65],
          act: 'point',
          expr: 'angry',
          gaze: [-0.65, 1.35, 7.75],
        },
        {
          who: 'jack',
          p: [-1.45, 0, 7.15],
          act: 'cross',
          expr: 'neutral',
          gaze: [-0.65, 1.35, 7.75],
        },
      );
      things.coins = [{p: [0.65, 1.48, 8.15], n: 3, t: lf / 30}];
      break;
    }
    case 'boil': {
      const shakeX = Math.sin(lf * 1.4) * 0.04;
      P.push(
        {
          who: 'bobby',
          p: [-2.15 + shakeX, 0, 7.65],
          ...seq(lf, [[0, 'flex', 'rage'], [18, 'point', 'rage']]),
          talk: true,
          sweat: true,
          gaze: 'cam',
        },
        {
          who: 'jack',
          p: [-1.15, 0, 7.15],
          act: 'cross',
          expr: 'neutral',
          gaze: [-2.15, 1.35, 7.65],
        },
        {
          who: 'richie',
          p: [-0.35, 0, 7.75],
          act: 'idle',
          expr: 'smug',
          gaze: [-2.15, 1.35, 7.65],
        },
      );
      break;
    }
    case 'jack': {
      const lookRight = lf > Math.round((R.timmy - R.jack - 1.3) * 30);
      P.push(
        {
          who: 'jack',
          p: [-1.35, 0, 7.5],
          ...seq(lf, [[0, 'shrug', 'smirk'], [42, 'point', 'surprised']]),
          talk: true,
          gaze: lookRight ? [-0.35, 1.15, 7.8] : 'cam',
        },
        {
          who: 'timmy',
          p: [0.15 - Math.min(0.45, lf * 0.008), 0, 7.85],
          act: 'walk',
          expr: 'happy',
          gaze: [-1.35, 1.35, 7.5],
        },
        {
          who: 'bobby',
          p: [-2.25, 0, 7.55],
          act: 'slump',
          expr: 'angry',
          gaze: [-1.35, 1.35, 7.5],
        },
      );
      toaster = {p: [0.15 - Math.min(0.45, lf * 0.008) + 0.34, 0.78, 7.98], power: 0.45};
      break;
    }
    case 'timmy': {
      const freakOut = lf > 62;
      const pwr = freakOut ? 1.25 : 0.7;
      P.push(
        {
          who: 'timmy',
          p: [-0.45, 0, 7.85],
          ...seq(lf, [[0, 'present', 'happy'], [62, 'eureka', 'surprised']]),
          talk: true,
          sweat: freakOut,
          gaze: 'cam',
        },
        {
          who: 'jack',
          p: [-1.65, 0, 7.35],
          act: 'cross',
          expr: freakOut ? 'worried' : 'neutral',
          gaze: [-0.45, 1.15, 7.85],
        },
        {
          who: 'richie',
          p: [-1.0, 0, 7.1],
          act: freakOut ? 'slump' : 'idle',
          expr: freakOut ? 'shock' : 'smug',
          gaze: [-0.45, 1.15, 7.85],
        },
      );
      toaster = {p: [-0.08, 0.78, 7.98], power: pwr};
      break;
    }
    case 'payoff': {
      P.push(
        {
          who: 'lexi',
          p: [-1.0, 0, 7.85],
          ...seq(lf, [[0, 'cross', 'smirk'], [8, 'wink', 'smirk']]),
          talk: true,
          gaze: 'cam',
        },
        {
          who: 'bobby',
          p: [-2.25, 0, 7.55],
          act: 'flex',
          expr: 'rage',
          sweat: true,
          gaze: [-0.25, 1.15, 7.85],
        },
        {
          who: 'jack',
          p: [-1.65, 0, 7.25],
          act: 'shrug',
          expr: 'neutral',
          gaze: 'cam',
        },
        {
          who: 'timmy',
          p: [-0.25, 0, 7.85],
          act: 'eureka',
          expr: 'surprised',
          sweat: true,
          gaze: 'cam',
        },
      );
      toaster = {p: [0.12, 0.78, 7.98], power: 1.35};
      break;
    }
  }

  autoGaze(P, Mt);
  return {
    people: P,
    carts: [],
    extra: [],
    cars: K,
    meters: Mt,
    things,
    toaster,
    clock: 9.2 + f / 30 / 60,
    nStoryCars: K.length,
  };
}
