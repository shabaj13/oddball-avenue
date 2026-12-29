/**
 * Oddball Avenue — Reusable Character Performance, Gesture Library & Idle Life System
 *
 * Drives expressive 2D/2.5D cartoon acting (NOT static lip-sync alone!) by blending:
 *   1. Reusable body gestures (point, shrug, raiseBoth, crossArms, showReceipt, etc.)
 *   2. Continuous living idle motion (breathing, weight shifts, blinks, eye darts)
 *   3. Dialogue-synced expression beats, head tilts, body leans, and squash-and-stretch
 *
 * Compatible with Cast3D (`19_ep6_smart_toaster` and future episodes).
 */
import {autoBlink, backOut, cl01, sm01, squashCurve} from '../camera/motion';

export type V3 = [number, number, number];
export type ArmPair = {armL: [V3, V3]; armR: [V3, V3]};

export type PerfExpr =
  | 'neutral'
  | 'deadpan'
  | 'smirk'
  | 'smug'
  | 'happy'
  | 'laughing'
  | 'excited'
  | 'confused'
  | 'suspicious'
  | 'nervous'
  | 'panic'
  | 'angry'
  | 'rage'
  | 'dazed'
  | 'blink'
  | 'halfblink';

export type GestureName =
  | 'idle'
  | 'point'
  | 'pointLeft'
  | 'shrug'
  | 'raiseBoth'
  | 'crossArms'
  | 'holdRight'
  | 'holdLeft'
  | 'showReceipt'
  | 'frustrated'
  | 'question'
  | 'celebrate'
  | 'confident'
  | 'shockRecoil'
  | 'slamTable'
  | 'facepalm'
  | 'wave';

/** Reusable library of readable silhouette-friendly 2D/2.5D arm gesture poses (shoulder->elbow->hand). */
export const GESTURES: Record<GestureName, ArmPair> = {
  idle:        {armL: [[-0.24, 0.24, 0.05], [-0.20, 0.05, 0.08]], armR: [[0.24, 0.24, 0.05], [0.20, 0.05, 0.08]]},
  point:       {armL: [[-0.24, 0.24, 0.05], [-0.20, 0.06, 0.08]], armR: [[0.30, 0.40, 0.16], [0.44, 0.44, 0.30]]},
  pointLeft:   {armL: [[-0.30, 0.42, 0.18], [-0.46, 0.46, 0.32]], armR: [[0.24, 0.24, 0.05], [0.20, 0.06, 0.08]]},
  shrug:       {armL: [[-0.32, 0.30, 0.10], [-0.40, 0.42, 0.20]], armR: [[0.32, 0.30, 0.10], [0.40, 0.42, 0.20]]},
  raiseBoth:   {armL: [[-0.32, 0.50, 0.12], [-0.30, 0.68, 0.22]], armR: [[0.32, 0.50, 0.12], [0.30, 0.68, 0.22]]},
  crossArms:   {armL: [[-0.26, 0.26, 0.16], [0.10, 0.26, 0.24]],  armR: [[0.26, 0.28, 0.18], [-0.10, 0.28, 0.26]]},
  holdRight:   {armL: [[-0.24, 0.25, 0.06], [-0.18, 0.08, 0.12]], armR: [[0.26, 0.34, 0.16], [0.18, 0.40, 0.28]]},
  holdLeft:    {armL: [[-0.26, 0.36, 0.18], [-0.20, 0.42, 0.32]], armR: [[0.24, 0.24, 0.06], [0.18, 0.08, 0.12]]},
  showReceipt: {armL: [[-0.28, 0.38, 0.18], [-0.24, 0.48, 0.34]], armR: [[0.28, 0.36, 0.14], [0.22, 0.46, 0.26]]},
  frustrated:  {armL: [[-0.30, 0.44, 0.14], [-0.26, 0.58, 0.26]], armR: [[0.30, 0.44, 0.14], [0.26, 0.58, 0.26]]},
  question:    {armL: [[-0.24, 0.24, 0.06], [-0.20, 0.08, 0.10]], armR: [[0.32, 0.34, 0.14], [0.38, 0.46, 0.26]]},
  celebrate:   {armL: [[-0.30, 0.54, 0.10], [-0.28, 0.72, 0.16]], armR: [[0.30, 0.54, 0.10], [0.28, 0.72, 0.16]]},
  confident:   {armL: [[-0.28, 0.28, 0.08], [-0.16, 0.18, 0.18]], armR: [[0.28, 0.38, 0.16], [0.24, 0.48, 0.32]]},
  shockRecoil: {armL: [[-0.34, 0.44, 0.18], [-0.36, 0.54, 0.28]], armR: [[0.34, 0.44, 0.18], [0.36, 0.54, 0.28]]},
  slamTable:   {armL: [[-0.28, 0.38, 0.16], [-0.22, 0.16, 0.34]], armR: [[0.28, 0.38, 0.16], [0.22, 0.16, 0.34]]},
  facepalm:    {armL: [[-0.24, 0.34, 0.16], [-0.12, 0.52, 0.28]], armR: [[0.24, 0.30, 0.12], [0.20, 0.24, 0.20]]},
  wave:        {armL: [[-0.24, 0.24, 0.05], [-0.20, 0.06, 0.08]], armR: [[0.32, 0.46, 0.12], [0.36, 0.66, 0.18]]},
};

export type PerfBeat = {
  t: number;                 // beat start time (s)
  expr: PerfExpr;
  gesture: GestureName;
  lean?: V3;                 // torsoTilt [pitch, yaw, roll]
  head?: V3;                 // headTilt [pitch, yaw, roll]
  gaze?: [number, number];   // eye target [-1..1, -1..1]
  sweat?: boolean;
  emphasis?: number;         // squash-and-stretch impulse strength on beat hit (0..0.24)
  blend?: number;            // transition duration in seconds (default 0.22)
};

export type EvaluatedPerformance = {
  expr: PerfExpr;
  limbs: ArmPair;
  headTilt: V3;
  torsoTilt: V3;
  gaze: [number, number];
  sweat: boolean;
  squash: V3;
  weightShiftX: number;      // subtle lateral hip/body sway (m)
  bobY: number;              // subtle breathing/talk emphasis bounce (m)
};

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

function blendArms(a: ArmPair, b: ArmPair, u: number): ArmPair {
  return {
    armL: [lerp3(a.armL[0], b.armL[0], u), lerp3(a.armL[1], b.armL[1], u)],
    armR: [lerp3(a.armR[0], b.armR[0], u), lerp3(a.armR[1], b.armR[1], u)],
  };
}

/** Evaluates a full dialogue performance timeline with anticipation, overshoot, idle breathing & auto-blinks. */
export function evalPerformance(
  beats: PerfBeat[],
  rt: number,
  options: {
    phase?: number;
    speaking?: boolean;
    mouthOpen?: number;
    idleAmp?: number;
    allowAutoBlink?: boolean;
  } = {},
): EvaluatedPerformance {
  const phase = options.phase ?? 0;
  const speaking = options.speaking ?? false;
  const idleAmp = options.idleAmp ?? 1.0;

  let curIdx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (rt >= beats[i].t) curIdx = i;
  }
  const cur = beats[curIdx];
  const prev = curIdx > 0 ? beats[curIdx - 1] : cur;
  const dur = cur.blend ?? 0.22;
  const rawU = cl01((rt - cur.t) / Math.max(0.05, dur));
  // Snappy cartoon ease with slight overshoot on high-energy gestures
  const u = rawU < 1 ? backOut(rawU, cur.emphasis && cur.emphasis > 0.08 ? 1.55 : 0.75) : 1;

  const armsA = GESTURES[prev.gesture] ?? GESTURES.idle;
  const armsB = GESTURES[cur.gesture] ?? GESTURES.idle;
  const baseArms = blendArms(armsA, armsB, u);

  // Subtle living secondary motion (breathing, tiny arm micro-sway, speaking bounce)
  const breath = Math.sin(rt * 2.1 + phase);
  const weightShiftX = Math.sin(rt * 1.15 + phase * 1.7) * 0.014 * idleAmp;
  const talkPulse = speaking ? Math.abs(Math.sin(rt * 13.5 + phase)) * 0.016 : 0;
  const bobY = breath * 0.008 * idleAmp + talkPulse;

  const handJitter = (speaking ? 0.018 : 0.006) * idleAmp;
  const jL = Math.sin(rt * (speaking ? 9.5 : 2.3) + phase) * handJitter;
  const jR = Math.cos(rt * (speaking ? 10.2 : 2.0) + phase + 1.1) * handJitter;

  const limbs: ArmPair = {
    armL: [baseArms.armL[0], [baseArms.armL[1][0], baseArms.armL[1][1] + jL, baseArms.armL[1][2]]],
    armR: [baseArms.armR[0], [baseArms.armR[1][0], baseArms.armR[1][1] + jR, baseArms.armR[1][2]]],
  };

  // Blend torso lean + breathing pitch + speaking accent
  const prevLean = prev.lean ?? [0, 0, 0];
  const curLean = cur.lean ?? [0, 0, 0];
  const torsoTilt: V3 = [
    lerp(prevLean[0], curLean[0], sm01(rawU)) + breath * 0.015 * idleAmp + (speaking ? 0.025 : 0),
    lerp(prevLean[1], curLean[1], sm01(rawU)) + Math.sin(rt * 0.9 + phase) * 0.028 * idleAmp,
    lerp(prevLean[2], curLean[2], sm01(rawU)) + Math.cos(rt * 1.15 + phase) * 0.018 * idleAmp,
  ];

  // Blend head tilt + subtle organic dialogue head nods
  const prevHead = prev.head ?? [0, 0, 0];
  const curHead = cur.head ?? [0, 0, 0];
  const headNod = speaking ? Math.sin(rt * 8.4 + phase) * 0.036 : Math.sin(rt * 1.7 + phase) * 0.016 * idleAmp;
  const headTilt: V3 = [
    lerp(prevHead[0], curHead[0], sm01(rawU)) + headNod,
    lerp(prevHead[1], curHead[1], sm01(rawU)) + Math.sin(rt * 1.4 + phase) * 0.045 * idleAmp,
    lerp(prevHead[2], curHead[2], sm01(rawU)) + Math.cos(rt * 1.05 + phase) * 0.024 * idleAmp,
  ];

  // Gaze tracking with gentle natural eye darts
  const prevG = prev.gaze ?? [0, 0];
  const curG = cur.gaze ?? [0, 0];
  const dartX = Math.sin(rt * 0.72 + phase * 2.1) > 0.88 ? 0.28 : 0;
  const gaze: [number, number] = [
    lerp(prevG[0], curG[0], sm01(rawU)) + dartX * 0.35,
    lerp(prevG[1], curG[1], sm01(rawU)),
  ];

  // Volume-preserving squash-and-stretch emphasis on beat arrival + slight speaking bounce
  const sqHit = cur.emphasis && cur.emphasis > 0 ? squashCurve(rt, cur.t, cur.emphasis, 0.32) : ([1, 1, 1] as V3);
  const speakSq = speaking ? 1 + (options.mouthOpen ?? 0) * 0.022 : 1;
  const squash: V3 = [
    sqHit[0] / Math.sqrt(speakSq),
    sqHit[1] * speakSq,
    sqHit[2] / Math.sqrt(speakSq),
  ];

  // Natural auto-blink unless locked in extreme panic/rage/explicit blink
  let expr: PerfExpr = cur.expr;
  const blockBlink = expr === 'panic' || expr === 'rage' || expr === 'blink' || expr === 'halfblink' || expr === 'laughing';
  if ((options.allowAutoBlink ?? true) && !blockBlink) {
    const bl = autoBlink(rt, phase);
    if (bl) expr = bl;
  }

  return {
    expr,
    limbs,
    headTilt,
    torsoTilt,
    gaze,
    sweat: !!cur.sweat,
    squash,
    weightShiftX,
    bobY,
  };
}
