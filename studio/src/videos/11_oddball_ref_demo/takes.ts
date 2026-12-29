import * as THREE from 'three';
import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {carZAt, jackPosAt} from './stage';

export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'hook_cruise', why: 'continuous fly-through demo', keys: [K(0, ['pos:0,1.2,0,1'], 'FS', 0, 10, 40)]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const easeInOut = (t: number) => { t = cl(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

/** Continuous 10s Ricks-Clips-style camera choreography (fly-through car window -> cabin CU -> pull-out -> crash kick -> crane reveal) */
export function customCamAt(rt: number): Cam {
  const cz = carZAt(rt);
  const cx = -1.6; // Red sedan lane X
  const jp = jackPosAt(rt);

  let p = V(0, 1.5, 0);
  let l = V(0, 1.2, 0);
  let fov = 40;
  let roll = 0;
  let focus = 2.5;
  let cInf = 10;
  let blur = 0;

  if (rt < 0.55) {
    // Beat 1A: Cruising outside front-left fender tracking along moving car
    const u = sm(rt / 0.55);
    p = V(cx - 2.35 + 0.45 * u, 1.48 - 0.14 * u, cz + 3.05 - 0.95 * u);
    l = V(cx - 0.15, 1.02 + 0.08 * u, cz + 0.35);
    fov = 39 + 2 * u;
    focus = p.distanceTo(l);
    cInf = 9;
  } else if (rt < 1.38) {
    // Beat 1B: Seamless fly-through straight INTO open driver-side window!
    const u = easeInOut((rt - 0.55) / 0.83);
    const pStart = V(cx - 1.90, 1.34, cz + 2.10);
    const pMid = V(cx - 1.15, 1.24, cz + 1.05);
    const pEnd = V(cx + 0.46, 1.20, cz + 1.18);
    const a = pStart.clone().lerp(pMid, u);
    const b = pMid.clone().lerp(pEnd, u);
    p = a.lerp(b, u);
    const lStart = V(cx - 0.15, 1.10, cz + 0.35);
    const lEnd = V(cx - 0.34, 0.94, cz + 0.28);
    l = lStart.lerp(lEnd, u);
    fov = 41 + 12 * u;
    blur = 3.0 * Math.sin(u * Math.PI);
    focus = Math.max(0.45, p.distanceTo(l));
    cInf = 14;
  } else if (rt < 3.55) {
    // Beat 1C: Cabin MCU framing Bobby's full orange cap, eyes, hoodie, hands & glowing 10X button
    const u = sm((rt - 1.38) / 2.17);
    const floatY = 0.007 * Math.sin(rt * 11.0);
    const floatX = 0.005 * Math.cos(rt * 8.2);
    p = V(cx + 0.46 - 0.05 * u + floatX, 1.20 - 0.02 * u + floatY, cz + 1.18 - 0.06 * u);
    l = V(cx - 0.34, 0.94 - 0.02 * Math.sin(u * Math.PI), cz + 0.28 + 0.05 * u);
    fov = 53 - 4 * u;
    focus = p.distanceTo(l);
    cInf = 18;
  } else if (rt < 4.55) {
    // Beat 2A: Pull cleanly OUT through open side window keeping red sedan hero-centered
    const u = easeInOut((rt - 3.55) / 1.00);
    const pStart = V(cx + 0.41, 1.18, cz + 1.12);
    const pMid = V(cx - 1.35, 1.44, cz + 0.75);
    const pEnd = V(cx - 1.95, 1.82, cz + 4.85);
    const a = pStart.clone().lerp(pMid, u);
    const b = pMid.clone().lerp(pEnd, u);
    p = a.lerp(b, u);
    const lStart = V(cx - 0.32, 1.02, cz + 0.30);
    const lMid = V(cx - 0.45, 1.02, cz + 0.95);
    const lEnd = V(-1.25, 1.04, 11.6);
    const la = lStart.clone().lerp(lMid, u);
    const lb = lMid.clone().lerp(lEnd, u);
    l = la.lerp(lb, u);
    fov = 47 - 7 * u;
    blur = 2.8 * Math.sin(u * Math.PI);
    focus = p.distanceTo(l);
    cInf = 10;
  } else if (rt < 5.40) {
    // Beat 2B: Dynamic 3/4 street angle watching red sedan approach Jack on crosswalk
    const u = sm((rt - 4.55) / 0.85);
    p = V(-3.55 + 2.85 * u, 1.82 - 0.32 * u, 14.35 + 0.45 * u);
    l = V(-1.25, 0.98, 10.7 + 0.9 * u);
    fov = 40 + 2 * u;
    focus = p.distanceTo(l);
    cInf = 9;
  } else if (rt < 7.00) {
    // Beat 2C: 10X BRAKE SLAM -> tight push-in showing bumper dead-stop smoke beside Jack
    const u = sm((rt - 5.40) / 1.60);
    p = V(-0.70 + 1.15 * u, 1.50 - 0.16 * u, 14.80 - 0.45 * u);
    l = V(-1.15, 0.96, 11.35);
    fov = 42 - 3 * u;
    focus = p.distanceTo(l);
    cInf = 12;
  } else if (rt < 8.95) {
    // Beat 3A: Side-by-side payoff: Bobby blasts onto hood left, Jack deadpan coffee sip right!
    const u = easeInOut((rt - 7.00) / 1.95);
    p = V(0.35 - 0.55 * u, 1.38 + 0.14 * u, 14.55 + 0.55 * u);
    const lLaunch = V(-1.45, 1.05, 11.05);
    const lJack = V(-1.32, 1.12, 11.35);
    l = lLaunch.lerp(lJack, sm((rt - 7.65) / 0.95));
    fov = 42 + 1 * u;
    focus = p.distanceTo(l);
    cInf = 14;
  } else {
    // Beat 3B: Smooth crane-up reveal framing full red car, Bobby on hood, Jack, teal car & DAYS=0 sign!
    const u = easeInOut((rt - 8.95) / 1.37);
    p = V(-0.35 + 1.25 * u, 1.52 + 3.55 * u, 15.10 + 5.15 * u);
    l = V(-1.25 + 0.55 * u, 1.05, 11.1);
    fov = 45 + 5 * u;
    focus = p.distanceTo(l);
    cInf = 7;
  }

  // Impact camera shake on dead-stop (5.42s) and windshield blast (8.34s)
  let pitch = 0.0012 * Math.sin(rt * 3.1);
  let yaw = 0.0010 * Math.cos(rt * 2.7);
  for (const [tHit, amp] of [[5.42, 0.045], [8.34, 0.038]] as [number, number][]) {
    const dt = rt - tHit;
    if (dt >= 0 && dt < 0.45) {
      const dec = Math.exp(-dt * 11.0);
      pitch += Math.sin(dt * 52) * amp * dec;
      yaw += Math.cos(dt * 44) * amp * 0.7 * dec;
      roll += Math.sin(dt * 38) * amp * 0.6 * dec;
    }
  }

  return {
    p, l, fov, roll, yaw, pitch, blur,
    key: `cam_${Math.round(rt * 30)}`,
    focus: Math.max(0.4, focus),
    cInf,
    setup: {sub: ['pos:0,1,0'], size: 'MS', az: 0, el: 0, fov} as any,
    shot: rt < R.hook_cabin ? 'hook_cruise' : rt < R.esc_crosswalk ? 'hook_cabin' : rt < R.esc_slam ? 'esc_crosswalk' : rt < R.payoff_launch ? 'esc_slam' : rt < R.payoff_crane ? 'payoff_launch' : 'payoff_crane',
    anchor: l.clone(),
  };
}
