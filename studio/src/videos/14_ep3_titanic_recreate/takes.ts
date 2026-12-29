import * as THREE from 'three';
import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {shipZ, sm, cl} from './stage';

export const PROPS: Props = {};
export const TAKES: Take[] = [{name: 'hook_ship', why: 'continuous Ep3 Titanic camera', keys: [K(0, ['pos:0,1.2,0,1'], 'FS', 0, 33.7, 40)]}];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const eio = (t: number) => { t = cl(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

export function customCamAt(rt: number): Cam {
  const sz = shipZ(rt);

  let p = V(0, 5.0, 0);
  let l = V(0, 4.0, 0);
  let fov = 44;
  let roll = 0;
  let blur = 0;

  if (rt < 1.35) {
    // 0.0 -> 1.35s: Sweeping golden-hour view of sculpted V-hull, glowing portholes & smokestacks!
    const u = sm(rt / 1.35);
    p = V(-10.5 + 8.5 * u, 4.8 + 1.3 * u, sz - 24.5 + 3.5 * u);
    l = V(0.0, 4.6 + 1.0 * u, sz - 11.5 - 4.0 * u);
    fov = 48;
  } else if (rt < 3.65) {
    // 1.35 -> 3.65s: Glide smoothly up onto Jack (coffee + open arms) & Lexi at the Bow Point
    const u = eio((rt - 1.35) / 2.30);
    p = V(-2.0 + 3.2 * u, 6.1 - 0.15 * u, sz - 21.0 + 1.4 * u);
    l = V(0.0, 5.62, sz - 15.5);
    fov = 48 - 4 * u;
  } else if (rt < 9.45) {
    // 3.65 -> 9.45s: Golden-hour Bow MCU with foredeck bollards, anchor winch & lanterns behind!
    const u = sm((rt - 3.65) / 5.80);
    p = V(1.2 - 2.4 * u, 5.95, sz - 19.6);
    l = V(0.0, 5.60, sz - 15.6);
    fov = 44;
  } else if (rt < 13.08) {
    // 9.45 -> 13.08s: Smooth whip-up IN FRONT OF MAST onto rich Oak Wheelhouse Bridge (Richie + Radar + Bobby clear!)
    const whip = eio(cl((rt - 9.45) / 0.55));
    const u = sm((rt - 9.45) / 3.63);
    p = V(-1.2 + 1.18 * whip - 0.04 * u, 5.95 + 0.91 * whip, (sz - 19.6) + 9.85 * whip);
    l = V(-0.15 + 0.13 * whip, 5.60 + 0.96 * whip, (sz - 15.6) + 9.52 * whip);
    fov = 44 + 14 * whip;
    blur = 1.8 * Math.sin(whip * Math.PI);
  } else if (rt < 16.65) {
    // 13.08 -> 16.65s: Pan UP to Crow's Nest Timmy cleanly in front of mast with binoculars & brass bell!
    const whip = eio(cl((rt - 13.08) / 0.55));
    const u = sm((rt - 13.08) / 3.57);
    p = V(-0.06 - 1.04 * whip + 0.2 * u, 6.86 + 5.84 * whip, (sz - 9.75) - 4.45 * whip);
    l = V(-0.02 - 0.23 * whip - 0.07 * u, 6.56 + 5.79 * whip, (sz - 6.08) - 4.72 * whip);
    fov = 58 - 10 * whip + 2 * u;
    blur = 1.6 * Math.sin(whip * Math.PI);
  } else if (rt < 18.70) {
    // 16.65 -> 18.70s: Snap straight down in front of mast to Captain Bobby yelling beside DANGER: ICE radar!
    const whip = eio(cl((rt - 16.65) / 0.38));
    p = V(-0.9 + 1.25 * whip, 12.70 - 5.98 * whip, (sz - 14.2) + 4.55 * whip);
    l = V(-0.25 + 0.57 * whip, 12.35 - 5.75 * whip, (sz - 10.8) + 4.75 * whip);
    fov = 48 - 2 * whip;
    blur = 2.0 * Math.sin(whip * Math.PI);
  } else if (rt < 23.05) {
    // 18.70 -> 23.05s: Classic 3/4 Starboard bow-to-stern collision angle (sweeping V-hull + smokestacks + direct glacier impact!)
    const u = sm((rt - 18.70) / 4.35);
    p = V(17.5 + 1.4 * u, 8.4 + 0.9 * u, -8.5 - 2.5 * u);
    l = V(-0.2, 5.2, -14.8);
    fov = 54;
  } else if (rt < 29.48) {
    // 23.05 -> 29.48s: Clean splash cut to 4m floating Barn Door surrounded by shipwreck crates & ice floes
    const u = sm((rt - 23.05) / 6.43);
    p = V(-0.3 + 0.5 * u, 2.35 - 0.15 * u, 42.4 - 0.5 * u);
    l = V(-0.2, 0.92, 36.0);
    fov = 48;
  } else {
    // 29.48 -> 33.65s: Pull wide to Bobby in life-ring + Richie's Coupe INSIDE hollowed open-top wooden Lifeboat!
    const whip = eio(cl((rt - 29.48) / 0.45));
    const u = sm(cl((rt - 29.93) / 3.72));
    p = V(0.2 + 6.4 * whip + 0.6 * u, 2.20 + 0.95 * u, 41.9 + 3.2 * whip + 0.6 * u);
    l = V(-0.2 + 6.7 * whip + 0.4 * u, 0.92 + 0.15 * u, 36.0 - 1.6 * u);
    fov = 48 + 6 * whip;
    blur = 2.0 * Math.sin(whip * Math.PI);
  }

  let pitch = 0.0012 * Math.sin(rt * 2.8);
  let yaw = 0.0012 * Math.cos(rt * 2.4);
  for (const [tHit, amp] of [[18.95, 0.048], [23.12, 0.025], [31.05, 0.036]] as [number, number][]) {
    const dt = rt - tHit;
    if (dt >= 0 && dt < 0.42) {
      const dec = Math.exp(-dt * 10.5);
      pitch += Math.sin(dt * 50) * amp * dec;
      yaw += Math.cos(dt * 42) * amp * 0.7 * dec;
      roll += Math.sin(dt * 36) * amp * 0.5 * dec;
    }
  }

  return {
    p, l, fov, roll, yaw, pitch, blur,
    key: `ep3_v2_${Math.round(rt * 30)}`,
    focus: Math.max(0.45, p.distanceTo(l)),
    cInf: 11,
    setup: {sub: ['pos:0,1,0'], size: 'MS', az: 0, el: 0, fov} as any,
    shot: 'ep3',
    anchor: l.clone(),
  };
}
