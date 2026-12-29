import {LINE_BOUNDS} from './timeline';

export const sm = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** RMS Titanic sails toward -Z from z=10.5 until colliding cleanly with the iceberg (z=-20) at t=18.85s! */
export function shipZ(t: number): number {
  if (t <= 18.85) {
    return 10.5 * (1 - cl(t / 18.85));
  }
  const dt = t - 18.85;
  return 0.45 * sm(cl(dt / 0.85)); // slight recoil bounce off glacier
}

/** Dramatic 14-degree side list + bow dip on iceberg strike (18.85s+) */
export function shipTilt(t: number): {tiltZ: number; pitchX: number} {
  const gentle = 0.025 * Math.sin(t * 1.5);
  if (t < 18.85) return {tiltZ: gentle, pitchX: 0.015 * Math.cos(t * 1.3)};
  const hit = sm(cl((t - 18.85) / 1.35));
  return {
    tiltZ: gentle + 0.25 * hit,
    pitchX: 0.08 * hit,
  };
}

/** Exact mouth open/close driver locked to Edge TTS character dialogue bounds */
export function mouthFor(who: 'jack' | 'lexi' | 'richie' | 'timmy' | 'bobby', t: number): number {
  const segs: Record<string, [number, number][]> = {
    jack: [LINE_BOUNDS['02_jack1'] as [number, number], LINE_BOUNDS['09_jack2'] as [number, number]],
    lexi: [LINE_BOUNDS['03_lexi1'] as [number, number], LINE_BOUNDS['08_lexi2'] as [number, number]],
    richie: [LINE_BOUNDS['04_richie'] as [number, number]],
    timmy: [LINE_BOUNDS['05_timmy'] as [number, number]],
    bobby: [LINE_BOUNDS['06_bobby1'] as [number, number], LINE_BOUNDS['10_bobby2'] as [number, number]],
  };
  for (const [a, b] of segs[who] ?? []) {
    if (t >= a && t <= b) {
      return 0.35 + 0.65 * Math.abs(Math.sin(t * 21.0) * Math.cos(t * 8.5));
    }
  }
  return 0;
}

export function stage(_f: number): any {
  return {people: [], carts: [], cars: [], meters: [], extra: []};
}
