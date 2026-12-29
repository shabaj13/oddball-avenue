import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';

export const STORE_FX = false;
export const TOD: [number, Tod][] = [[0, 'day'], [R.timmy + 1.4, 'golden']];
export const INTERIOR = {
  shots: [] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};
export const MOOD = (f: number) => Math.max(0, Math.min(0.45, (f - (R.timmy + 1.4) * 30) / 55 * 0.45));
