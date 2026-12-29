import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';

export const STORE_FX = false;
export const TOD: [number, Tod][] = [[0, 'day'], [R.shot7, 'golden']];
export const INTERIOR = {
  shots: [] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};
// Shift into tense sci-fi twilight as the Zero-Point receipt ignites cyan in Shot 7 & Shot 8
export const MOOD = (f: number) => Math.max(0, Math.min(0.42, (f - R.shot7 * 30) / 70 * 0.42));
