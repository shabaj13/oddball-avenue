import type {Tod} from '../../engine/look/look';

// Outside the grocery store: turn off grocery ceiling lamps so Oddball Avenue daylight + twilight pop cleanly
export const STORE_FX = false;
export const TOD: [number, Tod][] = [[0, 'day'], [11.2, 'golden']];
export const INTERIOR = {
  shots: [] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number],
  lampPt: [0, 2.25, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};
// Shift subtly toward electric twilight when Timmy unleashes the glowing toaster (~f > 350)
export const MOOD = (f: number) => Math.max(0, Math.min(0.45, (f - 340) / 70 * 0.45));
