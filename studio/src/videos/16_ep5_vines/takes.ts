import * as THREE from 'three';
import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {vine2CarX, cl, sm} from './stage';

export const PROPS: Props = {};
export const TAKES: Take[] = [{name: 'vine1_grocery', why: 'continuous Ep5 Vines camera', keys: [K(0, ['pos:0,1.2,0,1'], 'FS', 0, 35.05, 40)]}];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const eio = (x: number) => {
  const t = cl(x);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
};

export function customCamAt(rt: number): Cam {
  let p = V(-0.15, 1.38, 2.55);
  let l = V(0.05, 1.06, -0.45);
  let fov = 48;
  let roll = 0;
  let blur = 0;

  if (rt < 5.96) {
    // VINE 1: Oddball Market Grocery Aisle (Lexi + Timmy stealing full free sample cheese tray cleanly inside margins!)
    const u = sm(rt / 5.96);
    p = V(-0.08 + 0.08 * u, 1.40 - 0.08 * u, 3.25 - 0.38 * u);
    l = V(0.05, 1.04, -0.42);
    fov = 55;
  } else if (rt < 11.96) {
    // VINE 2: Brick Street Crosswalk & Bus Stop (Richie pulls coupe onto Bobby's sneaker!)
    if (rt < 8.70) {
      const carX = vine2CarX(rt);
      p = V(carX + 1.35, 1.38, 3.85);
      l = V(carX + 0.45, 1.05, 0.35);
      fov = 48;
    } else {
      const whip = eio(cl((rt - 8.70) / 0.25));
      const u = sm((rt - 8.70) / 3.26);
      const carEnd = vine2CarX(8.70);
      p = V((carEnd + 1.35) * (1 - whip) + (40.55 + 0.12 * u) * whip, 1.38 - 0.04 * whip, 3.85 - 0.25 * whip);
      l = V((carEnd + 0.45) * (1 - whip) + 40.35 * whip, 1.05, 0.35);
      fov = 48;
      blur = 1.4 * Math.sin(whip * Math.PI);
    }
  } else if (rt < 17.86) {
    // VINE 3: Sunlit Granite Kitchen Island (Jack pours whole glass espresso carafe overflowing mug!)
    const u = sm((rt - 11.96) / 5.90);
    p = V(79.75 + 0.25 * u, 1.54 - 0.12 * u, 1.65 - 0.45 * u);
    l = V(80.06, 1.08, -0.52);
    fov = 44;
  } else if (rt < 24.21) {
    // VINE 4: Stone Park Fountain Plaza (Timmy points at pigeons -> Hero Pigeon steals Mr Zero flash drive!)
    if (rt < 20.60) {
      const u = sm((rt - 17.86) / 2.74);
      p = V(119.35 + 0.18 * u, 1.38, 3.10 - 0.25 * u);
      l = V(119.65, 0.98, 0.15);
      fov = 48;
    } else {
      const whip = eio(cl((rt - 20.60) / 0.35));
      const u = sm((rt - 20.60) / 3.61);
      p = V(119.53 + 0.85 * whip + 0.10 * u, 1.44, 2.85 + 0.35 * whip - 0.20 * u);
      l = V(119.65 + 0.92 * whip, 0.98 + 0.24 * whip, 0.15);
      fov = 48 + 4 * whip;
      blur = 1.5 * Math.sin(whip * Math.PI);
    }
  } else {
    // VINE 5: Cedar Fence Brick Backyard Patio (Richie clean solo -> Bobby phone -> Jack closer + Timmy w/ Pizza Box!)
    if (rt < 27.35) {
      const u = sm((rt - 24.21) / 3.14);
      p = V(158.92 + 0.14 * u, 1.42, 2.25 - 0.22 * u);
      l = V(159.08, 1.08, -0.35);
      fov = 45;
    } else if (rt < 30.55) {
      const whip = eio(cl((rt - 27.35) / 0.28));
      const u = sm((rt - 27.35) / 3.20);
      p = V(159.06 + 1.59 * whip, 1.42 - 0.06 * whip, 2.03 + 0.47 * whip - 0.15 * u);
      l = V(159.08 + 1.72 * whip, 1.08, -0.35 + 0.08 * whip);
      fov = 45 + 1 * whip;
      blur = 1.4 * Math.sin(whip * Math.PI);
    } else {
      const whip = eio(cl((rt - 30.55) / 0.32));
      const u = sm((rt - 30.55) / 4.50);
      p = V(160.65 - 0.80 * whip, 1.38 + 0.06 * u, 2.35 + 1.15 * whip + 0.45 * u);
      l = V(160.80 - 0.90 * whip, 1.08 + 0.04 * u, -0.27 - 0.20 * whip);
      fov = 46 + 8 * whip;
      blur = 1.2 * Math.sin(whip * Math.PI);
    }
  }

  // Vine impact shakes on Sample Crunch (3.10s), Coupe Foot Honk (8.73s), USB Theft (22.75s), Venmo Scratch (28.30s), Closer Boom (33.30s)!
  let pitch = 0.0010 * Math.sin(rt * 2.5);
  let yaw = 0.0010 * Math.cos(rt * 2.2);
  for (const [tHit, amp] of [[3.10, 0.025], [8.73, 0.042], [22.75, 0.028], [28.30, 0.036], [33.30, 0.032]] as [number, number][]) {
    const dt = rt - tHit;
    if (dt >= 0 && dt < 0.38) {
      const dec = Math.exp(-dt * 11.0);
      pitch += Math.sin(dt * 52) * amp * dec;
      yaw += Math.cos(dt * 42) * amp * 0.7 * dec;
      roll += Math.sin(dt * 36) * amp * 0.5 * dec;
    }
  }

  return {
    p, l, fov, roll, yaw, pitch, blur,
    key: `ep5_v1_${Math.round(rt * 30)}`,
    focus: Math.max(0.45, p.distanceTo(l)),
    cInf: 3.8,
    setup: {sub: ['pos:0,1,0'], size: 'MS', az: 0, el: 0, fov} as any,
    shot: 'ep5',
    anchor: l.clone(),
  };
}
