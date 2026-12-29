import {LINE_BOUNDS} from './timeline';

export const sm = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** Mr. Zero's obsidian coupe stays parked at [7.4, 14.2] until double-cash getaway at t=31.35s */
export function zeroCarZ(t: number): number {
  if (t < 31.35) return 14.2;
  const u = cl((t - 31.35) / 5.35);
  return 14.2 + 24.5 * (u * u * 1.12 + u * 0.28);
}

/** Mouth animation driver strictly synced to real Edge TTS voice stems */
export function mouthFor(who: 'mr_zero' | 'richie' | 'bobby' | 'lexi', t: number): number {
  const segs: Record<string, [number, number][]> = {
    mr_zero: [LINE_BOUNDS['03_zero1'] as [number, number], LINE_BOUNDS['07_zero2'] as [number, number]],
    richie: [LINE_BOUNDS['04_richie'] as [number, number]],
    bobby: [LINE_BOUNDS['08_bobby'] as [number, number]],
    lexi: [LINE_BOUNDS['06_lexi'] as [number, number]],
  };
  for (const [a, b] of segs[who] ?? []) {
    if (t >= a && t <= b) {
      return 0.35 + 0.65 * Math.abs(Math.sin(t * 21.0) * Math.cos(t * 8.5));
    }
  }
  return 0;
}

export function zeroPose(t: number): {
  x: number; y: number; z: number; inCar: boolean; walkingWest: boolean; walkingEast: boolean; stepOutU: number;
} {
  const carZ = zeroCarZ(t);
  const inCar = t < 4.55 || t >= 31.35;
  const stepOutU = t >= 4.55 && t < 5.05 ? sm((t - 4.55) / 0.50) : t >= 5.05 ? 1 : 0;
  const walkWestU = t >= 5.05 ? cl((t - 5.05) / 2.80) : 0;
  const walkEastU = t >= 16.85 ? cl((t - 16.85) / 2.75) : 0;
  const toCarU = t >= 30.85 && t < 31.35 ? sm((t - 30.85) / 0.50) : 0;
  const walkingWest = t >= 5.05 && t < 7.85;
  const walkingEast = t >= 16.85 && t < 19.60;

  const x = inCar
    ? 7.4 - 0.38
    : 7.02 - 1.22 * stepOutU - 11.65 * sm(walkWestU) + 3.05 * sm(walkEastU) + (7.02 - (-2.80)) * toCarU;
  const z = inCar ? carZ + 0.10 : 14.35 + 0.25 * sm(walkWestU) + 0.20 * sm(walkEastU);
  const y = inCar ? 0.22 : (walkingWest || walkingEast) ? 0.14 + 0.03 * Math.abs(Math.sin(t * 14.0)) : 0.14;
  return {x, y, z, inCar, walkingWest, walkingEast, stepOutU};
}

export function stage(_f: number): any {
  return {people: [], carts: [], cars: [], meters: [], extra: []};
}
