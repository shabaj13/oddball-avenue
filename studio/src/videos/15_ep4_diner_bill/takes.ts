import * as THREE from 'three';
import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {cl, sm} from './stage';

export const PROPS: Props = {};
export const TAKES: Take[] = [{name: 'booth_jack_buffet', why: 'continuous Ep4 Diner camera', keys: [K(0, ['pos:0,1.2,0,1'], 'FS', 0, 34.48, 40)]}];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const eio = (x: number) => {
  const t = cl(x);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
};

export function customCamAt(rt: number): Cam {

  let p = V(-0.95, 1.48, 2.05);
  let l = V(-0.18, 1.04, -0.58);
  let fov = 48;
  let roll = 0;
  let blur = 0;

  if (rt < 3.96) {
    // 0.00 -> 3.96s: Cozy Main Diner Booth — Jack & Lexi react as Giant Food Tower slams onto table!
    const u = sm(rt / 3.96);
    p = V(-0.75 + 0.50 * u, 1.50 - 0.08 * u, 2.25 - 0.35 * u);
    l = V(-0.08 + 0.08 * u, 1.05, -0.58);
    fov = 49;
  } else if (rt < 8.21) {
    // 3.96 -> 8.21s: Whip-pan right to Richie Rich flexing Gold VIP Card at Chrome Espresso Counter!
    const whip = eio(cl((rt - 3.96) / 0.42));
    const u = sm((rt - 3.96) / 4.25);
    p = V(-0.25 + 3.40 * whip + 0.20 * u, 1.42 - 0.04 * u, 1.90 - 0.70 * whip - 0.20 * u);
    l = V(0.0 + 3.55 * whip, 1.05 + 0.14 * whip, -0.58 - 0.80 * whip);
    fov = 49 - 1 * whip;
    blur = 2.0 * Math.sin(whip * Math.PI);
  } else if (rt < 12.63) {
    // 8.21 -> 12.63s: Whip back onto Lexi sliding out curling 2m Thermal Receipt ($9,042!)
    const whip = eio(cl((rt - 8.21) / 0.42));
    const u = sm((rt - 8.21) / 4.42);
    p = V(3.35 - 2.60 * whip - 0.25 * u, 1.38 - 0.04 * u, 1.00 + 0.35 * whip - 0.25 * u);
    l = V(3.55 - 3.00 * whip, 1.19 - 0.21 * whip, -1.38 + 0.83 * whip);
    fov = 48 - 4 * whip;
    blur = 1.9 * Math.sin(whip * Math.PI);
  } else if (rt < 17.03) {
    // 12.63 -> 17.03s: Cut right onto Bobby slamming both fists on table ("Nine THOUSAND for mozzarella sticks?!")
    const whip = eio(cl((rt - 12.63) / 0.30));
    const u = sm((rt - 12.63) / 4.40);
    p = V(0.50 + 0.05 * u, 1.34 + 0.06 * whip, 1.10 + 0.50 * whip - 0.20 * u);
    l = V(0.55 + 0.75 * whip, 0.98 + 0.10 * whip, -0.55 + 0.30 * whip);
    fov = 45;
    blur = 1.4 * Math.sin(whip * Math.PI);
  } else if (rt < 21.41) {
    // 17.03 -> 21.41s: Reaction shot framing BOTH shocked Richie AND glowing red DECLINED!! card terminal with safe margins!
    const whip = eio(cl((rt - 17.03) / 0.38));
    const u = sm((rt - 17.03) / 4.38);
    p = V(0.55 + 3.03 * whip + 0.08 * u, 1.40 - 0.04 * whip, 1.40 - 0.05 * whip - 0.15 * u);
    l = V(1.30 + 2.52 * whip, 1.08 + 0.08 * whip, -0.25 - 1.35 * whip);
    fov = 45 + 9 * whip;
    blur = 2.0 * Math.sin(whip * Math.PI);
  } else if (rt < 26.33) {
    // 21.41 -> 26.33s: Whip across entire diner to Mr. Zero in burgundy corner booth sipping milkshake!
    const whip = eio(cl((rt - 21.41) / 0.48));
    const u = sm((rt - 21.41) / 4.92);
    p = V(3.66 - 7.01 * whip - 0.25 * u, 1.36, 1.20 - 0.83 * whip - 0.22 * u);
    l = V(3.82 - 7.70 * whip, 1.16 - 0.08 * whip, -1.60 - 0.05 * whip);
    fov = 54 - 10 * whip;
    blur = 2.2 * Math.sin(whip * Math.PI);
  } else if (rt < 29.90) {
    // 26.33 -> 29.90s: Whip back onto Timmy cheerfully holding leftover crinkle fries!
    const whip = eio(cl((rt - 26.33) / 0.38));
    const u = sm((rt - 26.33) / 3.57);
    p = V(-3.60 + 2.65 * whip - 0.10 * u, 1.32, 0.15 + 1.30 * whip - 0.20 * u);
    l = V(-3.88 + 2.32 * whip, 1.08 - 0.02 * whip, -1.65 + 1.37 * whip);
    fov = 44 - 2 * whip;
    blur = 1.8 * Math.sin(whip * Math.PI);
  } else {
    // 29.90 -> 34.48s: Deadpan punchline close-up on Jack ("Yeah, that tracks... working the night shift.") + pull wide hold
    const whip = eio(cl((rt - 29.90) / 0.35));
    const pull = sm(cl((rt - 32.0) / 2.2));
    p = V(-1.05 + 0.42 * whip + 0.45 * pull, 1.32 - 0.08 * whip + 0.18 * pull, 1.25 - 0.35 * whip + 0.90 * pull);
    l = V(-1.56 + 0.98 * whip + 0.38 * pull, 1.06 + 0.04 * whip, -0.28 - 0.56 * whip);
    fov = 42 - 2 * whip + 8 * pull;
    blur = 1.5 * Math.sin(whip * Math.PI);
  }

  // Natural comedy camera shake on Food Tower thud (0.08s), Bobby Table Slam (12.70s), and Card Declined buzz (17.87s)!
  let pitch = 0.0010 * Math.sin(rt * 2.5);
  let yaw = 0.0010 * Math.cos(rt * 2.2);
  for (const [tHit, amp] of [[0.08, 0.036], [12.70, 0.044], [17.87, 0.032], [29.94, 0.028]] as [number, number][]) {
    const dt = rt - tHit;
    if (dt >= 0 && dt < 0.40) {
      const dec = Math.exp(-dt * 11.0);
      pitch += Math.sin(dt * 54) * amp * dec;
      yaw += Math.cos(dt * 44) * amp * 0.7 * dec;
      roll += Math.sin(dt * 38) * amp * 0.5 * dec;
    }
  }

  return {
    p, l, fov, roll, yaw, pitch, blur,
    key: `ep4_v1_${Math.round(rt * 30)}`,
    focus: Math.max(0.45, p.distanceTo(l)),
    cInf: 4.2,
    setup: {sub: ['pos:0,1,0'], size: 'MS', az: 0, el: 0, fov} as any,
    shot: 'ep4',
    anchor: l.clone(),
  };
}
