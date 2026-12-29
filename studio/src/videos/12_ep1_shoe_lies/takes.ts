import * as THREE from 'three';
import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {richieCarZ, bobbyCarZ, richieShoeScale, sm} from './stage';

export const PROPS: Props = {};
export const TAKES: Take[] = [{name: 'hook_cruise', why: 'continuous Ep1 camera', keys: [K(0, ['pos:0,1.2,0,1'], 'FS', 0, 49.5, 40)]}];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const eio = (t: number) => { t = cl(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

export function customCamAt(rt: number): Cam {
  const cz = richieCarZ(rt);
  const bz = bobbyCarZ(rt);
  const shSc = richieShoeScale(rt);
  const rx = -3.4;

  let p = V(0, 1.5, 0);
  let l = V(0, 1.2, 0);
  let fov = 42;
  let roll = 0;
  let blur = 0;

  if (rt < 0.65) {
    const u = sm(rt / 0.65);
    p = V(rx + 2.15 - 0.35 * u, 1.42 - 0.14 * u, cz + 2.85 - 0.85 * u);
    l = V(rx - 0.25, 1.04, cz + 0.35);
    fov = 40;
  } else if (rt < 1.45) {
    // Seamless fly-through INTO Richie's purple coupe!
    const u = eio((rt - 0.65) / 0.80);
    const p0 = V(rx + 1.80, 1.28, cz + 2.00);
    const pm = V(rx + 0.95, 1.22, cz + 0.95);
    const p1 = V(rx + 0.42, 1.20, cz + 1.15);
    p = p0.clone().lerp(pm, u).lerp(pm.clone().lerp(p1, u), u);
    l = V(rx - 0.25, 1.04, cz + 0.35).lerp(V(rx - 0.38, 1.00, cz + 0.22), u);
    fov = 40 + 10 * u;
    blur = 2.6 * Math.sin(u * Math.PI);
  } else if (rt < 3.80) {
    // Inside-cabin MCU on Richie & gold chain
    const u = sm((rt - 1.45) / 2.35);
    p = V(rx + 0.42 - 0.04 * u, 1.20, cz + 1.15 - 0.06 * u);
    l = V(rx - 0.38, 0.98, cz + 0.22);
    fov = 50 - 4 * u;
  } else if (rt < 7.80) {
    // Pull out cleanly onto Odd Corner Diner patio as Richie steps beside Lexi, Jack & Timmy
    const u = eio((rt - 3.80) / 4.00);
    p = V(-2.98 + 1.85 * u, 1.20 + 0.65 * u, cz + 1.1 + (17.2 - cz) * u);
    l = V(-3.8 - 2.3 * u, 1.05, 12.6 + 1.2 * u);
    fov = 46 - 4 * u;
  } else if (rt < 11.40) {
    // Lie #1 ("benched a school bus"): Richie MCU -> tilt down as shoes pop to 5.5x!
    const tilt = rt >= 8.95 ? sm((rt - 8.95) / 0.65) : 0;
    p = V(-1.8 + 0.6 * tilt, 1.50 - 0.35 * tilt, 15.4 + 0.6 * tilt);
    l = V(-5.5 + 1.0 * tilt, 1.15 - 0.52 * tilt, 12.1);
    fov = 44 + 4 * tilt;
  } else if (rt < 17.70) {
    // Lie #2 ("three satellites"): Stay sidewalk-side of coupe so Richie, growing 11x shoes & knocked scooter are 100% unblocked!
    const u = sm((rt - 11.40) / 6.30);
    p = V(-5.1 + 0.5 * u, 1.85 + 0.30 * u, 17.2 + 1.0 * u);
    l = V(-5.25 + 0.35 * u, 0.85, 12.1);
    fov = 50 + 3 * u;
  } else if (rt < 24.45) {
    // Lie #3 ("sparkling water"): Crane wide over 4 lanes as colossal 34x loafers block Bobby's sedan!
    const u = eio((rt - 17.70) / 6.75);
    p = V(-4.6 + 7.7 * u, 2.15 + 2.45 * u, 18.2 + 3.8 * u);
    l = V(-2.2 + 1.8 * u, 0.65, 12.2);
    fov = 53 + 2 * u;
  } else if (rt < 31.35) {
    // Bobby ramming giant loafer + yelling straight through wide front windshield (zero A-pillar occlusion!)
    const u = sm((rt - 24.45) / 6.90);
    p = V(2.05 - 0.35 * u, 1.42 - 0.04 * u, bz - 2.35 + 0.25 * u);
    l = V(1.75, 1.15, bz - 0.15);
    fov = 40 - 3 * u;
  } else if (rt < 35.65) {
    // Lexi MCU pointing at giant shoes with Jack & Timmy cleanly separated side-by-side
    const u = sm((rt - 31.35) / 4.30);
    p = V(-4.00 + 0.25 * u, 1.42, 17.6 - 0.3 * u);
    l = V(-6.45, 1.16, 14.2);
    fov = 40;
  } else if (rt < 43.15) {
    // Tight Richie CU (shades slide down -> terrified confession) -> pull out for 34x->1x snap!
    const snapOut = rt >= 41.80 ? eio((rt - 41.80) / 1.15) : 0;
    p = V(-4.2 + 4.0 * snapOut, 1.48 + 1.3 * snapOut, 13.8 + 4.8 * snapOut);
    l = V(-5.95 + 2.6 * snapOut, 1.30 - 0.35 * snapOut, 12.0);
    fov = 38 + 10 * snapOut;
  } else {
    // Pigeon lands tight on Richie shoulder (43.15-46.25) -> camera tracks Richie sprinting away!
    const u = eio((rt - 43.15) / 3.10);
    const runOut = rt >= 46.25 ? eio((rt - 46.25) / 3.27) : 0;
    const runZ = rt >= 46.25 ? 12.0 + 13.5 * cl((rt - 46.25) / 3.2) : 12.0;
    p = V(-3.6 + 0.9 * u + 2.4 * runOut, 1.62 + 0.25 * u + 1.4 * runOut, 14.8 + 1.0 * u + (runZ - 12.0) * 0.85);
    l = V(-5.95, 1.15 - 0.10 * runOut, runZ);
    fov = 42 + 4 * runOut;
  }

  // Impact camera shake on Lie #3 colossal stomp (22.8s), Bobby crash (24.45s), & Truth snap (42.05s)
  let pitch = 0.001 * Math.sin(rt * 2.9);
  let yaw = 0.001 * Math.cos(rt * 2.5);
  for (const [tHit, amp] of [[9.08, 0.018], [14.72, 0.025], [22.82, 0.042], [24.45, 0.038], [42.08, 0.035]] as [number, number][]) {
    const dt = rt - tHit;
    if (dt >= 0 && dt < 0.42) {
      const dec = Math.exp(-dt * 11.0);
      pitch += Math.sin(dt * 50) * amp * dec;
      yaw += Math.cos(dt * 42) * amp * 0.7 * dec;
      roll += Math.sin(dt * 36) * amp * 0.5 * dec;
    }
  }

  return {
    p, l, fov, roll, yaw, pitch, blur,
    key: `ep1_${Math.round(rt * 30)}`,
    focus: Math.max(0.45, p.distanceTo(l)),
    cInf: shSc > 10 ? 7 : 12,
    setup: {sub: ['pos:0,1,0'], size: 'MS', az: 0, el: 0, fov} as any,
    shot: 'ep1',
    anchor: l.clone(),
  };
}
