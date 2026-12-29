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
  shutterY: number;
  van?: {p: V3; ry: number; wheelSpin: number};
  coffee?: V3;
  sticky?: V3;
  can?: V3;
  receipt?: {p: V3; power: number};
  drone?: V3;
  clock: number;
  nStoryCars: number;
};

export function stage(f: number): Stage {
  const s = shotAt(f);
  const lf = s.lf;
  const P: PersonP[] = [];

  // Parked background cars cleanly further down the street (never blocking -4..+5 center stage)
  const K: CarP[] = [
    {p: [-10.5, 0, 9.45], ry: Math.PI, col: '#2f4f6a'},
    {p: [9.8, 0, 9.45], ry: Math.PI, col: '#a8443a'},
  ];

  const Mt: MeterP[] = [
    {p: [0.65, 0, 8.15], flag: 0},
    {p: [4.35, 0, 8.15], flag: 1},
  ];

  let shutterY = 4.6;
  let van: {p: V3; ry: number; wheelSpin: number} | undefined;
  let coffee: V3 | undefined;
  let sticky: V3 | undefined;
  let can: V3 | undefined;
  let receipt: {p: V3; power: number} | undefined;
  let drone: V3 | undefined;

  switch (s.name) {
    case 'shot1': {
      // Jack runs forward out of brick alley ahead of rushing 3D Armored Van
      const prog = Math.min(1, lf / Math.max(1, (R.shot2 - R.shot1) * 30));
      const jz = 5.4 + prog * 2.2;
      P.push({
        who: 'jack',
        p: [-1.95, 0, jz],
        act: 'walk',
        expr: 'smirk',
        talk: true,
        gaze: 'cam',
      });
      van = {p: [-1.95, 0, 1.3 + prog * 2.8], ry: 0, wheelSpin: f * 0.28};
      coffee = [-1.95 + 0.34, 0.85, jz + 0.16];
      break;
    }
    case 'shot2': {
      // Bobby outside Odd Corner Diner waving red soda can
      P.push(
        {who: 'bobby', p: [2.35, 0, 7.55], ...seq(lf, [[0, 'point', 'rage'], [55, 'flex', 'rage'], [115, 'point', 'angry']]), talk: true, sweat: true, gaze: 'cam'},
        {who: 'jack', p: [-1.1, 0, 7.4], act: 'idle', expr: 'neutral', gaze: [2.35, 1.3, 7.55]},
      );
      can = [2.72, 0.92 + Math.sin(lf * 0.25) * 0.04, 7.65];
      break;
    }
    case 'shot3': {
      // Jack jogs along sidewalk, leaps cleanly over green meter, slaps sticky note on brick corner
      const prog = Math.min(1, lf / Math.max(1, (R.shot4 - R.shot3) * 30));
      const jx = -1.2 + prog * 2.4;
      const jump = prog > 0.35 && prog < 0.72 ? Math.sin(((prog - 0.35) / 0.37) * Math.PI) * 0.72 : 0;
      P.push(
        {who: 'jack', p: [jx, jump, 7.4], act: jump > 0.15 ? 'cheer' : 'walk', expr: 'smirk', talk: true, gaze: 'cam'},
        {who: 'bobby', p: [2.5, 0, 7.55], act: 'cross', expr: 'angry', gaze: [jx, 1.3, 7.4]},
      );
      coffee = [jx + 0.32, 0.85 + jump, 7.52];
      if (prog > 0.25) sticky = [0.18, 1.25, 4.35];
      break;
    }
    case 'shot4': {
      // Jack trapped in alley mouth: steel shutter drops behind (z=4.6), armored van closes from left (-x)
      const prog = Math.min(1, lf / Math.max(1, (R.shot4b - R.shot4) * 30));
      shutterY = 4.2 - prog * 2.25; // closes down to ~1.95 (bottom near floor)
      const vx = -5.4 + prog * 1.4;
      P.push({who: 'jack', p: [-1.45, 0, 6.2], ...seq(lf, [[0, 'idle', 'surprised'], [28, 'shrug', 'shock']]), talk: true, sweat: true, gaze: 'cam'});
      van = {p: [vx, 0, 6.4], ry: Math.PI * 0.48, wheelSpin: f * 0.2};
      coffee = [-1.12, 0.84, 6.32];
      break;
    }
    case 'shot4b': {
      // Bobby freaking out peeking from Diner corner
      shutterY = 1.95;
      P.push(
        {who: 'bobby', p: [1.55, 0, 7.45], ...seq(lf, [[0, 'flex', 'rage'], [55, 'point', 'rage']]), talk: true, sweat: true, gaze: 'cam'},
        {who: 'jack', p: [-1.45, 0, 6.2], act: 'idle', expr: 'shock', gaze: [1.55, 1.3, 7.45]},
      );
      van = {p: [-4.0, 0, 6.4], ry: Math.PI * 0.48, wheelSpin: 0};
      coffee = [-1.12, 0.84, 6.32];
      break;
    }
    case 'shot5': {
      // Signature 2D-vs-3D Set-Piece: Jack turns 90 deg paper-thin (flat=0.96) and slides through 0.35m slit!
      shutterY = 1.92;
      const slipStart = 68;
      const slipDur = 85;
      const slipP = Math.max(0, Math.min(1, (lf - slipStart) / slipDur));
      const flat = lf < slipStart - 10 ? 0 : slipP < 0.9 ? Math.min(0.96, (lf - (slipStart - 10)) / 14) : Math.max(0, 1 - (slipP - 0.9) * 10) * 0.96;
      const jx = -1.45 + slipP * 2.25;
      const jz = 6.15 + slipP * 1.15;
      const vx = -4.0 + Math.min(1, lf / 55) * 0.32;
      P.push(
        {who: 'jack', p: [jx, 0, jz], act: slipP > 0 && slipP < 0.95 ? 'walk' : 'present', expr: 'smirk', talk: lf < slipStart, flat, gaze: 'cam'},
        {who: 'bobby', p: [2.4, 0, 7.5], act: 'idle', expr: 'shock', gaze: [jx, 1.2, jz]},
      );
      van = {p: [vx, 0, 6.35], ry: Math.PI * 0.48, wheelSpin: lf < 55 ? f * 0.15 : 0};
      coffee = [jx + (flat > 0.5 ? 0.08 : 0.32), 0.86, jz + 0.15];
      break;
    }
    case 'shot6': {
      // 2D Weakness Gag: Jack flaps in van exhaust wind, then deadpans "Yeah, that tracks"
      shutterY = 1.92;
      const flap = lf < 48 ? Math.sin(lf * 0.85) * (1 - lf / 48) * 0.85 : 0;
      P.push(
        {who: 'jack', p: [1.15, 0, 7.35], ...seq(lf, [[0, 'idle', 'surprised'], [48, 'shrug', 'smirk']]), talk: true, flap, gaze: 'cam'},
        {who: 'bobby', p: [2.45, 0, 7.5], act: 'idle', expr: 'happy', gaze: [1.15, 1.3, 7.35]},
      );
      van = {p: [-3.68, 0, 6.35], ry: Math.PI * 0.48, wheelSpin: 0};
      coffee = [1.46, 0.86, 7.48];
      break;
    }
    case 'shot6b': {
      // Muffled 3D Driver inside armored van cab yells out
      shutterY = 1.92;
      P.push({who: 'jack', p: [1.15, 0, 7.35], act: 'cross', expr: 'smirk', gaze: [-2.2, 1.2, 6.35]});
      van = {p: [-3.68 + Math.sin(lf * 1.3) * 0.02, 0, 6.35], ry: Math.PI * 0.48, wheelSpin: 0};
      break;
    }
    case 'shot7': {
      // Twist outside Odd Corner Diner: Jack hands coffee + sticky on cap; receipt glows bright cyan!
      shutterY = 1.92;
      const pwr = 0.45 + Math.min(1.0, lf / 90) * 0.85;
      P.push(
        {who: 'jack', p: [1.25, 0, 7.45], ...seq(lf, [[0, 'present', 'smirk'], [55, 'cross', 'surprised']]), gaze: [2.35, 1.2, 7.55]},
        {who: 'bobby', p: [2.35, 0, 7.55], ...seq(lf, [[0, 'cheer', 'happy'], [65, 'think', 'surprised']]), talk: true, gaze: [1.85, 0.9, 7.75]},
      );
      van = {p: [-4.2, 0, 6.35], ry: Math.PI * 0.48, wheelSpin: 0};
      coffee = [2.65, 0.85, 7.66];
      sticky = [2.35, 1.28, 7.6];
      receipt = {p: [1.82, 0.86, 7.76], power: pwr};
      break;
    }
    case 'shot8': {
      // Cliffhanger: Jack backs toward diner door while red-eyed Zero Drone wakes behind meter!
      shutterY = 1.92;
      const backStep = Math.min(0.45, lf * 0.005);
      P.push(
        {who: 'jack', p: [1.25, 0, 7.35 - backStep], view: 'front', act: 'shrug', expr: 'smirk', talk: true, gaze: 'cam'},
        {who: 'bobby', p: [2.25, 0, 7.55], view: 'front', act: 'idle', expr: 'shock', sweat: true, gaze: [1.75, 0.9, 7.72]},
      );
      van = {p: [-4.2, 0, 6.35], ry: Math.PI * 0.48, wheelSpin: 0};
      coffee = [2.55, 0.85, 7.66];
      sticky = [2.25, 1.28, 7.6];
      receipt = {p: [1.75, 0.9, 7.72], power: 1.45};
      drone = [2.95, 1.78, 5.45];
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
    things: {},
    shutterY,
    van,
    coffee,
    sticky,
    can,
    receipt,
    drone,
    clock: 16.4 + f / 30 / 60,
    nStoryCars: K.length,
  };
}
