import * as THREE from 'three';
import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {cl01, handheldDrift, impactShake, sm01, type ImpactHit} from '../../engine/camera/motion';

export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'oner_continuous', why: '5s unbroken one-take orbit', keys: [K(0, ['pos:0,1.2,0,1'], 'FS', 0, 5.0, 48)]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const HITS: ImpactHit[] = [
  {t: 0.22, amp: 0.032, roll: 0.038},
  {t: 2.16, amp: 0.016, roll: 0.018},
  {t: 4.08, amp: 0.026, roll: 0.024},
];

export function impactAt(rt: number): number {
  return impactShake(rt, HITS).kickIntensity;
}

/**
 * Screen-space GPU directional motion blur bursts right on snap whip-cuts (1.78s & 3.40s).
 */
export function motionBlurAt(rt: number): [number, number, number] {
  if (rt >= 1.78 && rt <= 1.93) {
    const dec = 1 - cl01((rt - 1.78) / 0.15);
    return [-0.044 * dec * dec, 0.004 * dec, 0.012 * dec];
  }
  if (rt >= 3.40 && rt <= 3.52) {
    const dec = 1 - cl01((rt - 3.40) / 0.12);
    return [0, 0, -0.026 * dec * dec];
  }
  return [0, 0, 0];
}

/**
 * Crisp 3-cut Shorts camera editing (zero continuous orbit travel):
 * Shot 1 (0.00 -> 1.78s): Street curb push-in on Coupe & Bobby
 * Shot 2 (1.78 -> 3.40s): Fast whip-cut to Oddball Espresso bar (Jack sets down mug)
 * Shot 3 (3.40 -> 5.00s): Tight punch-in cut onto deadpan Jack ("Yeah, that tracks.")
 */
export function customCamAt(rt: number): Cam {
  let p: THREE.Vector3;
  let l: THREE.Vector3;
  let fov = 49;
  let cInf = 12;
  let shot = 'shot1_curb';

  if (rt < 1.78) {
    const u = sm01(rt / 1.78);
    p = V(-0.12 + 0.14 * u, 1.32 - 0.03 * u, 6.05 - 0.65 * u);
    l = V(0.05 + 0.05 * u, 0.96, 0.55);
    fov = 49 - 1.5 * u;
    cInf = 12;
    shot = 'shot1_curb';
  } else if (rt < 3.40) {
    const u = sm01((rt - 1.78) / 1.62);
    p = V(6.42 - 0.14 * u, 1.32 - 0.02 * u, -1.70 + 0.10 * u);
    l = V(4.52, 1.12, -0.52);
    fov = 44 - 1.0 * u;
    cInf = 20;
    shot = 'shot2_espresso';
  } else {
    const u = sm01((rt - 3.40) / 1.60);
    p = V(6.04 - 0.12 * u, 1.29 - 0.01 * u, -1.45 + 0.08 * u);
    l = V(4.51, 1.15, -0.53);
    fov = 39 - 1.0 * u;
    cInf = 23;
    shot = 'shot3_punchline';
  }

  const drift = handheldDrift(rt, 0.85);
  const hit = impactShake(rt, HITS);
  const dir = l.clone().sub(p).normalize();
  const focus = Math.max(0.9, p.distanceTo(l));

  return {
    p,
    l: l.add(V(dir.z * (drift.yaw + hit.yaw), drift.pitch + hit.pitch, -dir.x * (drift.yaw + hit.yaw))),
    fov,
    roll: drift.roll + hit.roll,
    blur: 0,
    focus,
    cInf,
    anchor: l.clone(),
    yaw: drift.yaw + hit.yaw,
    pitch: drift.pitch + hit.pitch,
    key: shot,
    setup: TAKES[0].keys[0],
    shot,
  };
}
