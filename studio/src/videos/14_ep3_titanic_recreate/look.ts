import type {Tod} from '../../engine/look/look';

export const STORE_FX = false;
// Warm Golden-Hour Sunset for Bow Romance ("I'm flying!"), transitioning to Moody Atlantic Night via MOOD()!
export const TOD: [number, Tod][] = [[0, 'golden']];
export const INTERIOR = null as any;
export const MOOD = (f: number) => {
  const t = f / 30;
  if (t < 8.6) return 0.0;
  return Math.min(0.86, ((t - 8.6) / 2.2) * 0.86);
};
