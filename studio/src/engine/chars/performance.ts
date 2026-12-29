/**
 * Oddball Avenue — Reusable Character Performance, Expression/Gesture Library & Personality Rig Engine
 *
 * Drives distinctive 2D/2.5D cartoon acting (never static lip-sync clones!) by combining:
 *   1. Character-specific personality profiles (`profiles.ts`) — speed, posture, blink, bounce, anger shake
 *   2. 12 canonical facial expressions (+ legacy aliases)
 *   3. 12+ reusable body gestures (plus procedural overlays for headShake, lookAround, leanForward/Back)
 *   4. Continuous living secondary motion (breathing, weight shifts, eye darts, auto-blinks, squash)
 */
import {autoBlink, backOut, cl01, sm01, squashCurve} from '../camera/motion';
import {CHARACTER_PROFILES, type CastWho} from './profiles';

export type V3 = [number, number, number];
export type ArmPair = {armL: [V3, V3]; armR: [V3, V3]};

/** 12 canonical facial expressions + legacy aliases for full backwards compatibility. */
export type PerfExpr =
  | 'neutral'
  | 'happy'
  | 'angry'
  | 'sad'
  | 'confused'
  | 'surprised'
  | 'suspicious'
  | 'excited'
  | 'frustrated'
  | 'smug'
  | 'laughing'
  | 'shocked'
  // legacy aliases
  | 'deadpan'
  | 'smirk'
  | 'nervous'
  | 'panic'
  | 'rage'
  | 'dazed'
  | 'blink'
  | 'halfblink';

/** 12+ canonical reusable gestures + legacy aliases. */
export type GestureName =
  | 'idle'
  | 'point'
  | 'pointLeft'
  | 'shrug'
  | 'raiseBoth'
  | 'handsOnHips'
  | 'headShake'
  | 'lookAround'
  | 'leanForward'
  | 'leanBack'
  | 'holdPhone'
  | 'showReceipt'
  | 'showObject'
  | 'shockRecoil'
  // legacy / extended aliases
  | 'crossArms'
  | 'holdRight'
  | 'holdLeft'
  | 'frustrated'
  | 'question'
  | 'celebrate'
  | 'confident'
  | 'slamTable'
  | 'facepalm'
  | 'wave';

/** Reusable library of silhouette-readable arm poses (shoulder→elbow→hand). */
export const GESTURES: Record<GestureName, ArmPair> = {
  idle:        {armL: [[-0.24, 0.24, 0.05], [-0.20, 0.05, 0.08]], armR: [[0.24, 0.24, 0.05], [0.20, 0.05, 0.08]]},
  point:       {armL: [[-0.24, 0.24, 0.05], [-0.20, 0.06, 0.08]], armR: [[0.32, 0.40, 0.16], [0.48, 0.45, 0.32]]},
  pointLeft:   {armL: [[-0.32, 0.42, 0.18], [-0.48, 0.46, 0.32]], armR: [[0.24, 0.24, 0.05], [0.20, 0.06, 0.08]]},
  shrug:       {armL: [[-0.34, 0.30, 0.10], [-0.43, 0.44, 0.22]], armR: [[0.34, 0.30, 0.10], [0.43, 0.44, 0.22]]},
  raiseBoth:   {armL: [[-0.34, 0.50, 0.12], [-0.30, 0.70, 0.22]], armR: [[0.34, 0.50, 0.12], [0.30, 0.70, 0.22]]},
  handsOnHips: {armL: [[-0.36, 0.29, 0.06], [-0.18, 0.15, 0.10]], armR: [[0.36, 0.29, 0.06], [0.18, 0.15, 0.10]]},
  headShake:   {armL: [[-0.28, 0.28, 0.08], [-0.22, 0.16, 0.14]], armR: [[0.28, 0.28, 0.08], [0.22, 0.16, 0.14]]},
  lookAround:  {armL: [[-0.26, 0.26, 0.08], [-0.22, 0.10, 0.14]], armR: [[0.28, 0.34, 0.12], [0.34, 0.44, 0.18]]},
  leanForward: {armL: [[-0.28, 0.30, 0.14], [-0.24, 0.16, 0.28]], armR: [[0.28, 0.30, 0.14], [0.24, 0.16, 0.28]]},
  leanBack:    {armL: [[-0.30, 0.26, 0.02], [-0.24, 0.10, 0.00]], armR: [[0.30, 0.26, 0.02], [0.24, 0.10, 0.00]]},
  holdPhone:   {armL: [[-0.28, 0.37, 0.18], [-0.22, 0.44, 0.34]], armR: [[0.25, 0.25, 0.06], [0.20, 0.08, 0.12]]},
  showReceipt: {armL: [[-0.30, 0.38, 0.18], [-0.26, 0.49, 0.35]], armR: [[0.28, 0.36, 0.14], [0.24, 0.46, 0.26]]},
  showObject:  {armL: [[-0.25, 0.24, 0.06], [-0.20, 0.08, 0.10]], armR: [[0.30, 0.38, 0.18], [0.28, 0.50, 0.36]]},
  shockRecoil: {armL: [[-0.36, 0.44, 0.18], [-0.39, 0.55, 0.28]], armR: [[0.36, 0.44, 0.18], [0.39, 0.55, 0.28]]},
  crossArms:   {armL: [[-0.26, 0.26, 0.16], [0.10, 0.26, 0.24]],  armR: [[0.26, 0.28, 0.18], [-0.10, 0.28, 0.26]]},
  holdRight:   {armL: [[-0.24, 0.25, 0.06], [-0.18, 0.08, 0.12]], armR: [[0.26, 0.34, 0.16], [0.18, 0.40, 0.28]]},
  holdLeft:    {armL: [[-0.26, 0.36, 0.18], [-0.20, 0.42, 0.32]], armR: [[0.24, 0.24, 0.06], [0.18, 0.08, 0.12]]},
  frustrated:  {armL: [[-0.32, 0.44, 0.14], [-0.26, 0.58, 0.28]], armR: [[0.32, 0.44, 0.14], [0.26, 0.58, 0.28]]},
  question:    {armL: [[-0.24, 0.24, 0.06], [-0.20, 0.08, 0.10]], armR: [[0.32, 0.34, 0.14], [0.38, 0.46, 0.26]]},
  celebrate:   {armL: [[-0.32, 0.54, 0.10], [-0.30, 0.74, 0.16]], armR: [[0.32, 0.54, 0.10], [0.30, 0.74, 0.16]]},
  confident:   {armL: [[-0.30, 0.28, 0.08], [-0.16, 0.18, 0.16]], armR: [[0.28, 0.38, 0.16], [0.24, 0.48, 0.32]]},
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
  blend?: number;            // transition duration in seconds (falls back to character rig default)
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
  shadesLift: number;        // -1..+1 (positive lifts sunglasses up onto forehead on shock!)
};

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

function blendArms(a: ArmPair, b: ArmPair, u: number): ArmPair {
  return {
    armL: [lerp3(a.armL[0], b.armL[0], u), lerp3(a.armL[1], b.armL[1], u)],
    armR: [lerp3(a.armR[0], b.armR[0], u), lerp3(a.armR[1], b.armR[1], u)],
  };
}

/**
 * Evaluates a full dialogue performance timeline modulated by the character's
 * individual personality profile (speed, overshoot, posture, blink rate, bounce & tremor).
 */
export function evalPerformance(
  beats: PerfBeat[],
  rt: number,
  options: {
    who?: CastWho;
    phase?: number;
    speaking?: boolean;
    mouthOpen?: number;
    idleAmp?: number;
    allowAutoBlink?: boolean;
  } = {},
): EvaluatedPerformance {
  const rig = options.who ? CHARACTER_PROFILES[options.who].rig : undefined;
  const phase = options.phase ?? 0;
  const speaking = options.speaking ?? false;
  const idleAmp = options.idleAmp ?? 1.0;

  let curIdx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (rt >= beats[i].t) curIdx = i;
  }
  const cur = beats[curIdx];
  const prev = curIdx > 0 ? beats[curIdx - 1] : cur;

  const dur = cur.blend ?? rig?.defaultBlend ?? 0.22;
  const rawU = cl01((rt - cur.t) / Math.max(0.05, dur));
  const ov = rig?.overshoot ?? (cur.emphasis && cur.emphasis > 0.08 ? 1.55 : 0.75);
  const u = rawU < 1 ? backOut(rawU, cur.emphasis && cur.emphasis > 0.1 ? ov : ov * 0.65) : 1;

  const armsA = GESTURES[prev.gesture] ?? GESTURES.idle;
  const armsB = GESTURES[cur.gesture] ?? GESTURES.idle;
  const baseArms = blendArms(armsA, armsB, u);

  // Character-specific living secondary motion (smooth & grounded — NO high-frequency lip-sync vibration!)
  const breathFreq = rig?.breathFreq ?? 2.1;
  const breath = Math.sin(rt * breathFreq + phase);
  const weightShiftX = Math.sin(rt * (rig ? breathFreq * 0.55 : 1.15) + phase * 1.7) * (rig?.swayAmp ?? 0.014) * idleAmp;
  const talkPulse = speaking ? Math.sin(rt * 3.8 + phase) * 0.0022 : 0;
  const bobY = breath * (rig?.bobAmp ?? 0.008) * idleAmp + talkPulse;

  // Anger tremor reserved strictly for peak 'rage' beats (never normal speaking lines)
  const shakeAmt = cur.expr === 'rage' ? (rig?.angryShake ?? 0.0) * 0.5 : 0;
  const shakeX = shakeAmt * Math.sin(rt * 22 + phase);

  const handJitter = (speaking ? 0.004 : 0.003) * (rig?.handJitter ?? 1.0) * idleAmp;
  const jL = Math.sin(rt * (speaking ? 2.8 : 2.1) + phase) * handJitter;
  const jR = Math.cos(rt * (speaking ? 3.1 : 1.9) + phase + 1.1) * handJitter;
  // Waving gesture adds a playful rhythmic forearm swing
  const waveDx = cur.gesture === 'wave' ? Math.sin(rt * 11.0 + phase) * 0.075 : 0;

  const limbs: ArmPair = {
    armL: [baseArms.armL[0], [baseArms.armL[1][0], baseArms.armL[1][1] + jL, baseArms.armL[1][2]]],
    armR: [baseArms.armR[0], [baseArms.armR[1][0] + waveDx, baseArms.armR[1][1] + jR, baseArms.armR[1][2]]],
  };

  // Posture lean + gesture-driven forward/back pitch + personality resting baseline
  const baseLean = rig?.baseLean ?? [0, 0, 0];
  const gPitch = cur.gesture === 'leanForward' ? 0.16 : cur.gesture === 'leanBack' ? -0.14 : 0;
  const prevLean = prev.lean ?? baseLean;
  const curLean = cur.lean ?? [baseLean[0] + gPitch, baseLean[1], baseLean[2]];
  const torsoTilt: V3 = [
    lerp(prevLean[0], curLean[0], sm01(rawU)) + breath * 0.010 * idleAmp,
    lerp(prevLean[1], curLean[1], sm01(rawU)) + Math.sin(rt * 0.9 + phase) * 0.018 * idleAmp,
    lerp(prevLean[2], curLean[2], sm01(rawU)) + Math.cos(rt * 1.15 + phase) * 0.012 * idleAmp,
  ];

  // Head tilt + procedural headShake / lookAround overlays + calm subtle speaking cadence
  const baseHead = rig?.baseHead ?? [0, 0, 0];
  const prevHead = prev.head ?? baseHead;
  const curHead = cur.head ?? baseHead;
  const headNod = speaking ? Math.sin(rt * 3.0 + phase) * 0.010 : Math.sin(rt * 1.5 + phase) * 0.008 * idleAmp;
  const shakeYaw = cur.gesture === 'headShake' ? Math.sin((rt - cur.t) * 15.0) * 0.22 * Math.exp(-(rt - cur.t) * 0.9) : 0;
  const lookYaw = cur.gesture === 'lookAround' ? Math.sin((rt - cur.t) * 3.8) * 0.30 : 0;

  const headTilt: V3 = [
    lerp(prevHead[0], curHead[0], sm01(rawU)) + headNod,
    lerp(prevHead[1], curHead[1], sm01(rawU)) + Math.sin(rt * 1.4 + phase) * 0.038 * idleAmp + shakeYaw + lookYaw,
    lerp(prevHead[2], curHead[2], sm01(rawU)) + Math.cos(rt * 1.05 + phase) * 0.022 * idleAmp + shakeX * 3.0,
  ];

  // Gaze tracking with character-paced eye darts (Jack throws extra side-eye!)
  const prevG = prev.gaze ?? [0, 0];
  const curG = cur.gaze ?? [0, 0];
  const dartWave = Math.sin(rt * (options.who === 'jack' ? 0.95 : 0.72) + phase * 2.1);
  const dartX = dartWave > 0.84 ? (options.who === 'jack' ? 0.55 : 0.28) : (dartWave < -0.90 && options.who === 'jack' ? -0.45 : 0);
  const lookGaze = cur.gesture === 'lookAround' ? Math.sin((rt - cur.t) * 3.8) * 0.75 : 0;
  const gaze: [number, number] = [
    Math.max(-1, Math.min(1, lerp(prevG[0], curG[0], sm01(rawU)) + dartX * 0.45 + lookGaze)),
    lerp(prevG[1], curG[1], sm01(rawU)),
  ];

  // Volume-preserving squash-and-stretch on intentional beat hits only (no syllable body jitter during lip-sync!)
  const sqScale = rig?.squashScale ?? 1.0;
  const sqHit = cur.emphasis && cur.emphasis > 0
    ? squashCurve(rt, cur.t, cur.emphasis * sqScale, 0.30)
    : ([1, 1, 1] as V3);
  const squash: V3 = [sqHit[0], sqHit[1], sqHit[2]];

  // Auto-blink paced by personality unless locked in extreme emotional states
  let expr: PerfExpr = cur.expr;
  const blockBlink =
    expr === 'panic' || expr === 'shocked' || expr === 'surprised' ||
    expr === 'rage' || expr === 'blink' || expr === 'halfblink' || expr === 'laughing';
  if ((options.allowAutoBlink ?? true) && !blockBlink) {
    const bl = autoBlink(rt * (rig?.blinkScale ?? 1.0), phase);
    if (bl) expr = bl;
  }

  // Sunglasses lift up onto forehead on shock/panic/surprised (matching Richie's canonical ref!)
  const shadesLift =
    expr === 'shocked' || expr === 'panic' ? 1.0
    : expr === 'surprised' ? 0.85
    : expr === 'confused' ? -0.35
    : 0.0;

  return {
    expr,
    limbs,
    headTilt,
    torsoTilt,
    gaze,
    sweat: !!cur.sweat || expr === 'shocked' || expr === 'frustrated',
    squash,
    weightShiftX: weightShiftX + shakeX,
    bobY,
    shadesLift,
  };
}

/**
 * Reusable Locomotion Walk / Waddle Cycle for Cast3D legs (`legL` / `legR` relative to hip pivot).
 * Pass `amp = 0` when standing still, `amp = 1` for brisk walk, `amp = 0.7` for sneaky tiptoe waddle.
 */
export function walkCycle(t: number, hipY: number, hipX: number, speed = 8.5, amp = 1.0): {
  legL: [V3, V3];
  legR: [V3, V3];
  bobY: number;
  roll: number;
} {
  const footY = -(hipY - 0.002);
  const kneeY = footY * 0.50;
  if (amp <= 0.01) {
    return {
      legL: [[-hipX - 0.006, kneeY, 0.01], [-hipX - 0.006, footY, 0.01]],
      legR: [[hipX + 0.006, kneeY, 0.01], [hipX + 0.006, footY, 0.01]],
      bobY: 0,
      roll: 0,
    };
  }
  const ph = t * speed;
  const sL = Math.sin(ph);
  const sR = Math.sin(ph + Math.PI);
  const liftL = Math.max(0, Math.cos(ph)) * 0.095 * amp;
  const liftR = Math.max(0, Math.cos(ph + Math.PI)) * 0.095 * amp;
  const stride = 0.16 * amp;
  return {
    legL: [
      [-hipX - 0.006, kneeY + liftL * 0.55, 0.03 + sL * stride * 0.55],
      [-hipX - 0.006, footY + liftL, 0.02 + sL * stride],
    ],
    legR: [
      [hipX + 0.006, kneeY + liftR * 0.55, 0.03 + sR * stride * 0.55],
      [hipX + 0.006, footY + liftR, 0.02 + sR * stride],
    ],
    bobY: Math.abs(Math.sin(ph)) * 0.038 * amp,
    roll: Math.sin(ph) * 0.068 * amp,
  };
}
