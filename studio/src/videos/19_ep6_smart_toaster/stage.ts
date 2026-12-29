import {LINE_BOUNDS, WORDS} from './timeline';

export const sm = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

const SEGS: Record<string, [number, number][]> = {
  bobby: [LINE_BOUNDS['01_bobby1'] as [number, number], LINE_BOUNDS['04_bobby2'] as [number, number]],
  jack: [LINE_BOUNDS['02_jack1'] as [number, number], LINE_BOUNDS['07_jack2'] as [number, number]],
  richie: [LINE_BOUNDS['03_richie1'] as [number, number], LINE_BOUNDS['06_richie2'] as [number, number]],
  timmy: [LINE_BOUNDS['05_timmy1'] as [number, number]],
};

export function isSpeaking(who: 'jack' | 'richie' | 'timmy' | 'bobby', t: number): boolean {
  for (const [a, b] of SEGS[who] ?? []) {
    if (t >= a && t <= b) return true;
  }
  return false;
}

/** True audio-driven word-locked lip-sync: snaps closed (0) during every silent pause! */
export function mouthFor(who: 'jack' | 'richie' | 'timmy' | 'bobby', t: number): number {
  if (!isSpeaking(who, t)) return 0;
  for (let i = 0; i < WORDS.length; i++) {
    const [, ws, we] = WORDS[i];
    if (t >= ws - 0.01 && t <= we + 0.02) {
      const p = (t - ws) / Math.max(0.04, we - ws);
      return 0.28 + 0.72 * Math.abs(Math.sin(p * Math.PI * 1.9));
    }
  }
  return 0;
}

export function stage(_f: number): any {
  return {people: [], carts: [], cars: [], meters: [], extra: []};
}
