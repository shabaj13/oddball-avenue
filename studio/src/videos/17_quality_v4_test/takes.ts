import * as THREE from 'three';
import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {backOut, cl01, handheldDrift, impactShake, sm01, type ImpactHit} from '../../engine/camera/motion';
import {coupeX} from './stage';

export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'v4_benchmark', why: '10s 6-pillar v4 benchmark', keys: [K(0, ['pos:0,1.2,0,1'], 'FS', 0, 10.0, 45)]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const HITS: ImpactHit[] = [
  {t: 0.22, amp: 0.036, roll: 0.045}, // tire tap on Bobby's sneaker
  {t: 4.95, amp: 0.018, roll: 0.022}, // espresso cup slam/drop
  {t: 6.78, amp: 0.034, roll: 0.040}, // Bobby counter slam
  {t: 8.88, amp: 0.028, roll: 0.026}, // final punchline boom
];

export function impactAt(rt: number): number {
  return impactShake(rt, HITS).kickIntensity;
}

export function customCamAt(rt: number): Cam {
  let p = V(0.15, 1.38, 3.6);
  let l = V(0.2, 1.0, 0.2);
  let fov = 46;
  let blur = 0;

  if (rt < 2.95) {
    // BEAT 1 (0.0 -> 2.95s): Wide-enough tracking framing keeping BOTH Richie in coupe AND full Bobby cleanly inside margins!
    const u = sm01(rt / 2.95);
    p = V(-0.18 + 0.16 * u, 1.32 + 0.04 * u, 6.20 - 0.35 * u);
    l = V(-0.08 + 0.10 * u, 0.96, 0.35);
    fov = 50;
  } else if (rt < 6.65) {
    // BEAT 2 (2.95 -> 6.65s): Snap whip-pan into sunlit outdoor cafe counter -> Jack sliding espresso
    const w = backOut(cl01((rt - 2.95) / 0.32), 1.45);
    const u = sm01((rt - 2.95) / 3.70);
    const pStart = V(-0.02, 1.36, 5.85);
    const lStart = V(0.02, 0.96, 0.35);
    const pTarget = V(39.88 + 0.18 * u, 1.34 - 0.06 * u, 2.72 - 0.42 * u);
    const lTarget = V(40.02, 1.04, -0.30);
    p = pStart.lerp(pTarget, cl01(w));
    l = lStart.lerp(lTarget, cl01(w));
    fov = 43 + 2 * Math.sin(w * Math.PI);
    blur = rt < 3.28 ? 1.5 * Math.sin(cl01((rt - 2.95) / 0.32) * Math.PI) : 0;
  } else if (rt < 8.20) {
    // BEAT 3 (6.65 -> 8.20s): Snappy whip-pan onto Bobby furious at the bar counter
    const w = backOut(cl01((rt - 6.65) / 0.28), 1.5);
    const u = sm01((rt - 6.65) / 1.55);
    const pStart = V(40.13, 1.30, 1.97);
    const lStart = V(40.02, 1.05, -0.30);
    const pTarget = V(41.15 - 0.14 * u, 1.34, 2.15 - 0.28 * u);
    const lTarget = V(40.95, 1.04, -0.18);
    p = pStart.lerp(pTarget, cl01(w));
    l = lStart.lerp(lTarget, cl01(w));
    fov = 42;
    blur = rt < 6.95 ? 1.4 * Math.sin(cl01((rt - 6.65) / 0.28) * Math.PI) : 0;
  } else {
    // BEAT 4 (8.20 -> 10.00s): Tight deadpan push-in on Jack with espresso mug & crisp shallow bokeh
    const w = backOut(cl01((rt - 8.20) / 0.26), 1.4);
    const u = sm01((rt - 8.20) / 1.80);
    const pStart = V(41.01, 1.34, 1.87);
    const lStart = V(40.95, 1.04, -0.18);
    const pTarget = V(39.96, 1.24, 1.95 - 0.32 * u);
    const lTarget = V(40.00, 1.08, -0.30);
    p = pStart.lerp(pTarget, cl01(w));
    l = lStart.lerp(lTarget, cl01(w));
    fov = 39 - 3 * u;
    blur = rt < 8.46 ? 1.1 * Math.sin(cl01((rt - 8.20) / 0.26) * Math.PI) : 0;
  }

  const drift = handheldDrift(rt, 0.9);
  const hit = impactShake(rt, HITS);
  const dir = l.clone().sub(p).normalize();
  const focus = Math.max(0.8, p.distanceTo(l));
  // Shallow bokeh on close-ups (22 px CoC in Beat 4) vs richer wide depth in Beat 1 (11 px CoC)
  const cInf = rt < 2.95 ? 11 : rt >= 8.20 ? 22 : 16;

  return {
    p,
    l: l.add(V(dir.z * (drift.yaw + hit.yaw), drift.pitch + hit.pitch, -dir.x * (drift.yaw + hit.yaw))),
    fov,
    roll: drift.roll + hit.roll,
    blur,
    focus,
    cInf,
    anchor: l.clone(),
    yaw: drift.yaw + hit.yaw,
    pitch: drift.pitch + hit.pitch,
    key: 'v4_benchmark',
    setup: TAKES[0].keys[0],
    shot: rt < 2.95 ? 'curb_skid' : rt < 6.65 ? 'cafe_drop' : 'punchline',
  };
}
