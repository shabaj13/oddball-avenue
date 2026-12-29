/**
 * Oddball Avenue — Reusable Cinematic Camera Preset & Shot Sequencer System
 *
 * Provides 10 story-motivated camera presets scaled properly for 9:16 vertical Shorts
 * (plus smooth transitions: push-in, pull-back, dolly, pan, track, whip, rack focus,
 * subtle handheld drift, and exponentially damped impact shake).
 */
import * as THREE from 'three';
import type {Cam} from './camera';
import {cl01, handheldDrift, impactShake, sm01, type ImpactHit} from './motion';

export type ShotPreset =
  | 'establishing'
  | 'medium'
  | 'closeup'
  | 'extremeCloseup'
  | 'insert'
  | 'ots'
  | 'reaction'
  | 'twoShot'
  | 'lowAngle'
  | 'highAngle';

export type ShotDef = {
  id: string;
  start: number;
  end: number;
  preset: ShotPreset;
  target: [number, number, number];
  /** Offset overrides [dx, dy, dz] added to preset's natural camera offset */
  offset?: [number, number, number];
  /** End offset drift [dx, dy, dz] for smooth dolly / push / pull / pan across the shot */
  move?: [number, number, number];
  /** Look-at drift [dx, dy, dz] across the shot */
  pan?: [number, number, number];
  fov?: number;
  fovEnd?: number;
  /** Roll tilt (radians) for comedic tension */
  roll?: number;
  /** Depth-of-field blur at infinity (px @ 1080x1920) */
  cInf?: number;
  /** Optional rack focus: starts at `focusFrom` distance (or world pos) -> eases to target */
  rackFrom?: [number, number, number];
  rackDur?: number;
  /** Transition whip duration entering this shot (0 = crisp hard cut) */
  whipIn?: number;
  /** Handheld breathing amplitude (0 = locked tripod, 1 = natural) */
  handheld?: number;
};

/** 9:16 vertical portrait framing baselines relative to `target` (eye/prop height). */
const PRESET_RIG: Record<ShotPreset, {off: [number, number, number]; fov: number; cInf: number; handheld: number}> = {
  establishing:   {off: [0.0,  0.55, 4.10], fov: 50, cInf: 8,  handheld: 0.55},
  medium:         {off: [0.0,  0.30, 2.55], fov: 44, cInf: 12, handheld: 0.70},
  closeup:        {off: [0.0,  0.22, 1.72], fov: 39, cInf: 16, handheld: 0.65},
  extremeCloseup: {off: [0.0,  0.14, 1.24], fov: 35, cInf: 20, handheld: 0.50},
  insert:         {off: [0.0,  0.18, 1.38], fov: 37, cInf: 18, handheld: 0.35},
  ots:            {off: [0.68, 0.34, 2.15], fov: 42, cInf: 15, handheld: 0.75},
  reaction:       {off: [-0.28,0.22, 1.85], fov: 40, cInf: 16, handheld: 0.85},
  twoShot:        {off: [0.0,  0.38, 3.25], fov: 47, cInf: 11, handheld: 0.65},
  lowAngle:       {off: [0.18, -0.32, 2.10], fov: 45, cInf: 14, handheld: 0.80},
  highAngle:      {off: [-0.15, 1.05, 2.25], fov: 46, cInf: 12, handheld: 0.60},
};

const eio = (x: number) => {
  const t = cl01(x);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
};

function solveShotPose(s: ShotDef, rt: number): {p: THREE.Vector3; l: THREE.Vector3; fov: number; roll: number; cInf: number; focus: number; hh: number} {
  const rig = PRESET_RIG[s.preset];
  const u = sm01(cl01((rt - s.start) / Math.max(0.05, s.end - s.start)));
  const off = s.offset ?? [0, 0, 0];
  const mv = s.move ?? [0, 0, 0];
  const pn = s.pan ?? [0, 0, 0];

  const px = s.target[0] + rig.off[0] + off[0] + mv[0] * u;
  const py = s.target[1] + rig.off[1] + off[1] + mv[1] * u;
  const pz = s.target[2] + rig.off[2] + off[2] + mv[2] * u;
  const lx = s.target[0] + pn[0] * u;
  const ly = s.target[1] + pn[1] * u;
  const lz = s.target[2] + pn[2] * u;

  const p = new THREE.Vector3(px, py, pz);
  const l = new THREE.Vector3(lx, ly, lz);
  const fov0 = s.fov ?? rig.fov;
  const fov1 = s.fovEnd ?? fov0;
  const fov = fov0 + (fov1 - fov0) * u;
  const roll = s.roll ?? 0;
  const cInf = s.cInf ?? rig.cInf;

  let focus = p.distanceTo(l);
  if (s.rackFrom) {
    const rU = sm01(cl01((rt - s.start) / Math.max(0.10, s.rackDur ?? 0.65)));
    const dFrom = p.distanceTo(new THREE.Vector3(...s.rackFrom));
    focus = dFrom * (1 - rU) + focus * rU;
  }

  return {p, l, fov, roll, cInf, focus: Math.max(0.42, focus), hh: s.handheld ?? rig.handheld};
}

/** Evaluates a declarative list of shots into a live `Cam` object for `Video.tsx`. */
export function evalShotSequence(shots: ShotDef[], rt: number, impacts: ImpactHit[] = []): Cam {
  let idx = 0;
  for (let i = 0; i < shots.length; i++) {
    if (rt >= shots[i].start) idx = i;
  }
  const curDef = shots[idx];
  const cur = solveShotPose(curDef, rt);

  let p = cur.p.clone();
  let l = cur.l.clone();
  let fov = cur.fov;
  let roll = cur.roll;
  let blur = 0;
  let focus = cur.focus;
  let cInf = cur.cInf;

  const whipDur = curDef.whipIn ?? 0;
  if (idx > 0 && whipDur > 0 && rt - curDef.start < whipDur) {
    const prevDef = shots[idx - 1];
    const prev = solveShotPose(prevDef, prevDef.end);
    const w = eio((rt - curDef.start) / whipDur);
    p = prev.p.clone().lerp(cur.p, w);
    l = prev.l.clone().lerp(cur.l, w);
    fov = prev.fov + (cur.fov - prev.fov) * w;
    roll = prev.roll + (cur.roll - prev.roll) * w;
    focus = prev.focus + (cur.focus - prev.focus) * w;
    cInf = prev.cInf + (cur.cInf - prev.cInf) * w;
    blur = 1.65 * Math.sin(w * Math.PI);
  }

  const hh = handheldDrift(rt, cur.hh);
  const sh = impactShake(rt, impacts);

  return {
    p,
    l,
    fov,
    roll: roll + hh.roll + sh.roll,
    pitch: hh.pitch + sh.pitch,
    yaw: hh.yaw + sh.yaw,
    blur,
    focus: Math.max(0.42, focus),
    cInf,
    key: `${curDef.id}_${Math.round(rt * 30)}`,
    shot: curDef.id,
    anchor: l.clone(),
    setup: {sub: ['pos:0,1,0'], size: 'MS', az: 0, el: 0, fov} as any,
  };
}
