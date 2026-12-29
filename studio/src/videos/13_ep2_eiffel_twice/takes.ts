import * as THREE from 'three';
import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {zeroCarZ, zeroPose, sm, cl} from './stage';

export const PROPS: Props = {};
export const TAKES: Take[] = [{name: 'hook_tower', why: 'continuous punchy Ep2 camera', keys: [K(0, ['pos:0,1.2,0,1'], 'FS', 0, 36.8, 40)]}];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const eio = (t: number) => { t = cl(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

export function customCamAt(rt: number): Cam {
  const cz = zeroCarZ(rt);
  const zx = 7.4;

  let p = V(0, 1.5, 0);
  let l = V(0, 1.2, 0);
  let fov = 42;
  let roll = 0;
  let blur = 0;

  if (rt < 0.80) {
    // 0.0 -> 0.80s: Dramatic Eiffel Tower silhouette + Haussmann rooftops
    const u = sm(rt / 0.80);
    p = V(-0.6 + 2.0 * u, 11.8 - 5.8 * u, 28.5 - 5.5 * u);
    l = V(-4.8 + 2.6 * u, 8.8 - 4.5 * u, 10.6 + 1.0 * u);
    fov = 48;
  } else if (rt < 1.75) {
    // 0.80 -> 1.75s: Fast fly-through INTO Mr. Zero's obsidian 1925 coupe!
    const u = eio((rt - 0.80) / 0.95);
    const p0 = V(1.4, 6.0, 23.0);
    const pm = V(zx + 1.4, 2.1, cz + 3.2);
    const p1 = V(zx + 0.36, 1.24, cz + 1.12);
    p = p0.clone().lerp(pm, u).lerp(pm.clone().lerp(p1, u), u);
    l = V(-2.2, 4.3, 11.6).lerp(V(zx - 0.38, 1.06, cz + 0.22), u);
    fov = 48 + 2 * u;
    blur = 2.4 * Math.sin(u * Math.PI);
  } else if (rt < 4.30) {
    // 1.75 -> 4.30s: Tight cabin MCU on smirking Mr. Zero + clipboard ("TWICE!")
    const u = sm((rt - 1.75) / 2.55);
    p = V(zx + 0.36 - 0.05 * u, 1.24, cz + 1.12 - 0.05 * u);
    l = V(zx - 0.38, 1.06, cz + 0.22);
    fov = 50 - 5 * u;
  } else if (rt < 5.05) {
    // 4.30 -> 5.05s: Camera exits driver window right alongside stepping-out Mr. Zero (ZERO empty seats!)
    const u = eio((rt - 4.30) / 0.75);
    const zxNow = zeroPose(rt).x;
    p = V(7.71 + (5.00 - 7.71) * u, 1.24 + 0.48 * u, 15.27 + (18.8 - 15.27) * u);
    l = V(7.02 + (zxNow - 7.02) * u, 1.06 + 0.16 * u, 14.42);
    fov = 45 + 3 * u;
  } else if (rt < 8.02) {
    // 5.05 -> 8.02s: Sidewalk tracking locked onto Zero's exact position as he strides across Paris to Richie!
    const u = sm((rt - 5.05) / 2.97);
    const zp = zeroPose(rt);
    p = V(zp.x - 0.8 + 2.85 * u, 1.72 - 0.22 * u, 18.8);
    l = V(zp.x - 0.55 * u, 1.22 + 0.08 * u, zp.z);
    fov = 48 - 4 * u;
  } else if (rt < 12.39) {
    // 8.02 -> 12.39s: Zero MCU pitching vintage iron beside FOR SALE Tower tag & Richie
    const u = sm((rt - 8.02) / 4.37);
    p = V(-3.8 - 1.2 * u, 1.50, 18.8 - 0.4 * u);
    l = V(-6.4, 1.30 + 0.12 * u, 14.2);
    fov = 44;
  } else if (rt < 16.10) {
    // 12.39 -> 16.10s: Richie smugly lifts cash briefcase as FOR SALE slams to red SOLD! (15.18s)
    const u = sm((rt - 12.39) / 3.71);
    p = V(-5.6 - 0.4 * u, 1.52 + 0.18 * u, 19.6 - 0.3 * u);
    l = V(-6.6, 1.42, 13.8);
    fov = 46;
  } else if (rt < 20.18) {
    // 16.10 -> 20.18s: Cash handoff (16.35s) + pull back cleanly so BOTH confused Richie & walking Zero stay inside frame!
    const u = sm((rt - 16.10) / 4.08);
    p = V(-5.6 + 0.6 * u, 1.85 + 0.65 * u, 19.6 + 3.2 * u);
    l = V(-6.4 + 1.0 * u, 1.32 + 0.08 * u, 14.2);
    fov = 48 + 4 * u;
  } else if (rt < 23.28) {
    // 20.18 -> 23.28s: Lexi & Jack sidewalk MCU pointing across Richie
    const u = sm((rt - 20.18) / 3.10);
    p = V(-8.0 + 0.5 * u, 1.48, 19.6 - 0.3 * u);
    l = V(-9.8, 1.15, 16.0);
    fov = 40;
  } else if (rt < 27.28) {
    // 23.28 -> 27.28s: Fast 0.55s whip-pan onto Zero & Bobby under East Tower leg -> 2nd SOLD! slams
    const whip = eio(cl((rt - 23.28) / 0.55));
    p = V(-7.5 + 6.1 * whip, 1.56, 19.3 + 0.5 * whip);
    l = V(-9.8 + 7.8 * whip, 1.26, 16.0 - 1.3 * whip);
    fov = 46;
    blur = 2.0 * Math.sin(whip * Math.PI);
  } else if (rt < 31.20) {
    // 27.28 -> 31.20s: Furious Bobby + full PARIS GIFT SHOP + chained panicked Richie
    const u = eio((rt - 27.28) / 3.92);
    p = V(0.8 + 0.3 * u, 1.72 + 0.16 * u, 23.4 + 0.3 * u);
    l = V(0.55 + 0.15 * u, 1.38, 13.0);
    fov = 52;
  } else {
    // 31.20 -> 36.72s: Zero peels out in black coupe down Paris Blvd tossing dollar bills!
    const u = eio((rt - 31.20) / 5.52);
    p = V(4.4 + 1.8 * u, 2.20 + 0.85 * u, cz + 7.8);
    l = V(6.9 - 0.5 * u, 1.32 + 0.25 * u, cz - 0.6);
    fov = 48;
  }

  let pitch = 0.001 * Math.sin(rt * 3.0);
  let yaw = 0.001 * Math.cos(rt * 2.5);
  for (const [tHit, amp] of [[2.05, 0.032], [4.56, 0.022], [15.18, 0.032], [27.25, 0.040]] as [number, number][]) {
    const dt = rt - tHit;
    if (dt >= 0 && dt < 0.38) {
      const dec = Math.exp(-dt * 12.0);
      pitch += Math.sin(dt * 52) * amp * dec;
      yaw += Math.cos(dt * 44) * amp * 0.7 * dec;
      roll += Math.sin(dt * 38) * amp * 0.5 * dec;
    }
  }

  return {
    p, l, fov, roll, yaw, pitch, blur,
    key: `ep2_v3_${Math.round(rt * 30)}`,
    focus: Math.max(0.45, p.distanceTo(l)),
    cInf: 10,
    setup: {sub: ['pos:0,1,0'], size: 'MS', az: 0, el: 0, fov} as any,
    shot: 'ep2',
    anchor: l.clone(),
  };
}
