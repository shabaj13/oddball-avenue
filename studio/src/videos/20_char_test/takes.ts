import * as THREE from 'three';
import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {END_REAL} from './timeline';

export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'test', why: 'Character turnaround & performance test suite', keys: [K(0, ['pos:0,0.8,0,1'], 'FS', 0, END_REAL, 38)]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
export function impactAt() { return 0; }
export function motionBlurAt(): [number, number, number] { return [0, 0, 0]; }

const makeCam = (p: [number, number, number], l: [number, number, number], fov: number, f: number): Cam => {
  const pv = new THREE.Vector3(...p);
  const lv = new THREE.Vector3(...l);
  return {
    p: pv,
    l: lv,
    fov,
    roll: 0,
    pitch: 0,
    yaw: 0,
    blur: 0,
    focus: pv.distanceTo(lv),
    cInf: 0,
    key: `char_test_${f}`,
    shot: 'test',
    anchor: lv.clone(),
    setup: {sub: ['pos:0,0.8,0'], size: 'FS', az: 0, el: 0, fov} as any,
  };
};

export function customCamAt(rt: number): Cam {
  const f = Math.round(rt * 30);
  // Wide 4-character lineup (fits ALL 4 characters comfortably inside 9:16!)
  if (f <= 1) return makeCam([0, 0.92, 7.85], [0, 0.88, 0], 42, f);
  // Tight facial expression & lip-sync close-ups (leaves headroom for hair & lifted shades!)
  if (f === 34) return makeCam([0, 1.24, 2.05], [0, 1.18, 0], 36, f); // Bobby
  if (f === 35) return makeCam([0, 1.38, 2.25], [0, 1.32, 0], 38, f); // Richie (shades lifted!)
  if (f === 36) return makeCam([0, 1.30, 2.05], [0, 1.24, 0], 36, f); // Jack
  // 4-character interaction showcase (fits ALL 4 characters comfortably!)
  if (f === 37) return makeCam([0, 0.98, 7.60], [0, 0.88, 0], 42, f);
  // Vincenzo (1911) turnaround & expression sheet frames
  if (f >= 38 && f <= 45) return makeCam([0, 0.92, 3.85], [0, 0.86, 0], 40, f);
  // Full-body turnaround & gesture frames (generous headroom for tallest character Richie + shoes!)
  return makeCam([0, 0.92, 3.85], [0, 0.88, 0], 40, f);
}