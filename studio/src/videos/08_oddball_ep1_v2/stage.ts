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
  sticky?: V3;
  cyanWash?: V3;
  heroReceipt?: V3;
  drone?: V3;
  clock: number;
  nStoryCars: number;
};

export function stage(f: number): Stage {
  const s = shotAt(f);
  const lf = s.lf;
  const P: PersonP[] = [];

  const K: CarP[] = [
    {p: [-10.5, 0, 9.45], ry: Math.PI, col: '#2f4f6a'},
    {p: [9.8, 0, 9.45], ry: Math.PI, col: '#a8443a'},
  ];

  // Meters positioned cleanly away from Diner window center so Bobby never collides with meter poles
  const Mt: MeterP[] = [
    {p: [0.65, 0, 8.15], flag: 0},
    {p: [4.65, 0, 8.15], flag: 1},
  ];

  let shutterY = 4.6;
  let van: {p: V3; ry: number; wheelSpin: number} | undefined;
  let sticky: V3 | undefined;
  let cyanWash: V3 | undefined;
  let heroReceipt: V3 | undefined;
  let drone: V3 | undefined;

  switch (s.name) {
    case 'shot1': {
      // Frame 1 ALREADY IN MOTION: Jack sprints forward gripping iced coffee in right white mitten
      const prog = Math.min(1, lf / Math.max(1, (R.shot2 - R.shot1) * 30));
      const jz = 5.4 + prog * 2.2;
      P.push({
        who: 'jack',
        p: [-1.95, 0, jz],
        act: 'walk',
        expr: 'smirk',
        prop: 'coffee',
        talk: true,
        gaze: 'cam',
      });
      van = {p: [-1.95, 0, 1.3 + prog * 2.8], ry: 0, wheelSpin: f * 0.28};
      break;
    }
    case 'shot2': {
      // Bobby framed cleanly over sky-blue #8ECAE6 diner window gripping red soda can in white mitten fist
      P.push(
        {who: 'bobby', p: [2.35, 0, 7.55], ...seq(lf, [[0, 'point', 'rage'], [65, 'flex', 'rage']]), prop: 'can', talk: true, sweat: true, gaze: 'cam'},
        {who: 'jack', p: [-1.1, 0, 7.4], act: 'idle', expr: 'neutral', prop: 'coffee', gaze: [2.35, 1.3, 7.55]},
      );
      break;
    }
    case 'shot3': {
      // Side-track: Jack jogs, vaults cleanly high over green meter, slaps yellow sticky on alley brick
      const prog = Math.min(1, lf / Math.max(1, (R.shot4 - R.shot3) * 30));
      const jx = -1.2 + prog * 2.4;
      const jump = prog > 0.35 && prog < 0.72 ? Math.sin(((prog - 0.35) / 0.37) * Math.PI) * 0.72 : 0;
      P.push(
        {who: 'jack', p: [jx, jump, 7.4], ...seq(lf, [[0, 'walk', 'smirk'], [85, 'cheer', 'smirk'], [140, 'present', 'smirk']]), prop: 'coffee', talk: true, gaze: 'cam'},
        {who: 'bobby', p: [2.5, 0, 7.55], act: 'cross', expr: 'angry', gaze: [jx, 1.3, 7.4]},
      );
      if (prog > 0.55) sticky = [0.18, 1.25, 4.35];
      break;
    }
    case 'shot4': {
      // Alley Trap: Steel shutter slams down behind + detailed Armored Van blocks exit from left
      const prog = Math.min(1, lf / Math.max(1, (R.shot5 - R.shot4) * 30));
      shutterY = 4.2 - prog * 2.25;
      const vx = -5.4 + prog * 1.4;
      P.push({who: 'jack', p: [-1.45, 0, 6.2], ...seq(lf, [[0, 'idle', 'surprised'], [45, 'shrug', 'shock']]), prop: 'coffee', talk: true, sweat: true, gaze: 'cam'});
      van = {p: [vx, 0, 6.4], ry: Math.PI * 0.48, wheelSpin: f * 0.2};
      break;
    }
    case 'shot5': {
      // Bobby panicking cleanly over #8ECAE6 window gripping red soda can (no meter obstruction)
      shutterY = 1.95;
      P.push(
        {who: 'bobby', p: [2.25, 0, 7.45], ...seq(lf, [[0, 'flex', 'rage'], [65, 'point', 'rage']]), prop: 'can', talk: true, sweat: true, gaze: 'cam'},
        {who: 'jack', p: [-1.45, 0, 6.2], act: 'idle', expr: 'shock', prop: 'coffee', gaze: [2.25, 1.3, 7.45]},
      );
      van = {p: [-4.0, 0, 6.4], ry: Math.PI * 0.48, wheelSpin: 0};
      break;
    }
    case 'shot6': {
      // LARGE Clear Setup -> Edge-Turn Payoff: Jack locks coffee vertical, turns 90 deg paper-thin, glides out!
      shutterY = 1.92;
      const slipStart = 72;
      const slipDur = 90;
      const slipP = Math.max(0, Math.min(1, (lf - slipStart) / slipDur));
      const flat = lf < slipStart - 12 ? 0 : slipP < 0.9 ? Math.min(0.96, (lf - (slipStart - 12)) / 14) : Math.max(0, 1 - (slipP - 0.9) * 10) * 0.96;
      const jx = -1.45 + slipP * 2.35;
      const jz = 6.15 + slipP * 1.15;
      const vx = -4.0 + Math.min(1, lf / 55) * 0.32;
      P.push(
        {who: 'jack', p: [jx, 0, jz], act: slipP > 0 && slipP < 0.95 ? 'walk' : 'present', expr: 'smirk', prop: 'coffee', talk: lf < slipStart, flat, gaze: 'cam'},
        {who: 'bobby', p: [2.4, 0, 7.5], act: 'idle', expr: 'shock', gaze: [jx, 1.2, jz]},
      );
      van = {p: [vx, 0, 6.35], ry: Math.PI * 0.48, wheelSpin: lf < 55 ? f * 0.15 : 0};
      break;
    }
    case 'shot7': {
      // 2D Exhaust Fan Flap -> Deadpan "Yeah, that tracks" gripping intact coffee cup
      shutterY = 1.92;
      const flap = lf < 48 ? Math.sin(lf * 0.85) * (1 - lf / 48) * 0.85 : 0;
      P.push(
        {who: 'jack', p: [1.15, 0, 7.35], ...seq(lf, [[0, 'idle', 'surprised'], [48, 'shrug', 'smirk']]), prop: 'coffee', talk: true, flap, gaze: 'cam'},
        {who: 'bobby', p: [2.45, 0, 7.5], act: 'idle', expr: 'happy', gaze: [1.15, 1.3, 7.35]},
      );
      van = {p: [-3.68, 0, 6.35], ry: Math.PI * 0.48, wheelSpin: 0};
      break;
    }
    case 'shot7b': {
      // Detailed 3D Armored Van cab shakes while 3D Driver silhouette shouts inside
      shutterY = 1.92;
      P.push({who: 'jack', p: [1.15, 0, 7.35], act: 'cross', expr: 'smirk', prop: 'coffee', gaze: [-2.2, 1.2, 6.35]});
      van = {p: [-3.68 + Math.sin(lf * 1.3) * 0.025, 0, 6.35], ry: Math.PI * 0.48, wheelSpin: 0};
      break;
    }
    case 'shot8': {
      // Hand-off outside Diner: Bobby grips iced coffee, sticky note sits flush on cap, receipt ignites cyan!
      shutterY = 1.92;
      const glowOn = lf > 72;
      P.push(
        {who: 'jack', p: [1.15, 0, 7.45], ...seq(lf, [[0, 'present', 'smirk'], [65, 'cross', 'surprised']]), gaze: [1.95, 1.2, 7.55]},
        {who: 'bobby', p: [1.95, 0, 7.55], ...seq(lf, [[0, 'cheer', 'happy'], [72, 'present', 'shock']]), prop: glowOn ? 'receipt' : 'coffee', talk: true, gaze: [1.75, 1.0, 7.7]},
      );
      van = {p: [-4.2, 0, 6.35], ry: Math.PI * 0.48, wheelSpin: 0};
      sticky = [1.95, 1.28, 7.6];
      if (glowOn) cyanWash = [2.05, 1.1, 8.0];
      break;
    }
    case 'shot9': {
      // QC Rule #10: Full-size ECU Receipt Insert held cleanly on both edges by white cartoon mittens!
      shutterY = 1.92;
      heroReceipt = [1.85, 1.35, 8.85];
      P.push(
        {who: 'jack', p: [1.35, 0, 7.35], view: 'front', act: 'shrug', expr: 'neutral', talk: true, gaze: 'cam'},
        {who: 'bobby', p: [2.35, 0, 7.55], view: 'front', act: 'idle', expr: 'shock', gaze: 'cam'},
      );
      cyanWash = [1.85, 1.35, 9.1];
      break;
    }
    case 'shot9b': {
      // Close Cliffhanger: Both Jack (front!) & Bobby inside safe box as Crimson-Eyed Drone wakes overhead
      shutterY = 1.92;
      const backStep = Math.min(0.4, lf * 0.004);
      P.push(
        {who: 'jack', p: [1.28, 0, 7.35 - backStep], view: 'front', act: 'shrug', expr: 'smirk', talk: true, gaze: 'cam'},
        {who: 'bobby', p: [2.32, 0, 7.55], view: 'front', act: 'idle', expr: 'shock', prop: 'receipt', sweat: true, gaze: 'cam'},
      );
      van = {p: [-4.2, 0, 6.35], ry: Math.PI * 0.48, wheelSpin: 0};
      sticky = [2.32, 1.28, 7.6];
      cyanWash = [2.0, 1.0, 7.8];
      drone = [1.85, 1.95, 5.4];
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
    sticky,
    cyanWash,
    heroReceipt,
    drone,
    clock: 16.4 + f / 30 / 60,
    nStoryCars: K.length,
  };
}
