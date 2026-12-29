import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';

export const STORE_FX = false;
export const TOD: [number, Tod][] = [[0, 'day'], [R.shot8, 'golden']];
export const INTERIOR = {
  shots: ['shot8', 'shot8b', 'shot9'] as string[],
  centre: [0, 6.8] as [number, number],
  pool: [0, 1.8, 6.8] as [number, number, number],
  lamp: [0, 4.2, 6.5] as [number, number, number],
  lampPt: [0, 2.5, 4.0] as [number, number, number],
  cool: [0, 3.2, 8.2] as [number, number, number],
  warm: [0, 3.5, 6.5] as [number, number, number],
};
export const MOOD = (f: number) => {
  const t = f / 30;
  if (t >= R.shot9) return 0.72;
  if (t >= R.shot8) return 0.45;
  if (t >= R.shot4 && t < R.shot7) return 0.28;
  return 0.08;
};
