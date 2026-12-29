import {LINE_BOUNDS} from './timeline';

export const sm = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function mouthFor(who: 'jack' | 'lexi' | 'richie' | 'timmy' | 'bobby' | 'mr_zero', t: number): number {
  const segs: Record<string, [number, number][]> = {
    jack: [LINE_BOUNDS['01_jack1'] as [number, number], LINE_BOUNDS['08_jack2'] as [number, number]],
    richie: [LINE_BOUNDS['02_richie1'] as [number, number], LINE_BOUNDS['05_richie2'] as [number, number]],
    lexi: [LINE_BOUNDS['03_lexi1'] as [number, number]],
    bobby: [LINE_BOUNDS['04_bobby1'] as [number, number]],
    mr_zero: [LINE_BOUNDS['06_zero1'] as [number, number]],
    timmy: [LINE_BOUNDS['07_timmy1'] as [number, number]],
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
