import {LINE_BOUNDS} from './timeline';

export const sm = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// Zone 2 Richie coupe pulls cleanly up to Bobby's sneaker toe without body clipping!
export function vine2CarX(t: number): number {
  const u = cl((t - 5.96) / 2.65);
  return 34.15 + 4.05 * sm(u); // stops cleanly at x = 38.20 (bumper = 40.33, right at Bobby x = 40.78!)
}

export function mouthFor(who: 'jack' | 'lexi' | 'richie' | 'timmy' | 'bobby' | 'mr_zero', t: number): number {
  const segs: Record<string, [number, number][]> = {
    lexi: [LINE_BOUNDS['01_v1_lexi'] as [number, number]],
    timmy: [LINE_BOUNDS['02_v1_timmy'] as [number, number], LINE_BOUNDS['07_v4_timmy'] as [number, number]],
    richie: [LINE_BOUNDS['03_v2_richie'] as [number, number], LINE_BOUNDS['09_v5_richie'] as [number, number]],
    bobby: [LINE_BOUNDS['04_v2_bobby'] as [number, number], LINE_BOUNDS['10_v5_bobby'] as [number, number]],
    jack: [
      LINE_BOUNDS['05_v3_jack1'] as [number, number],
      LINE_BOUNDS['06_v3_jack2'] as [number, number],
      LINE_BOUNDS['11_v5_jack3'] as [number, number],
    ],
    mr_zero: [LINE_BOUNDS['08_v4_zero'] as [number, number]],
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
