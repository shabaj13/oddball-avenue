import {LINE_BOUNDS, WORDS} from './timeline';

export type Ep8Who = 'nora' | 'hattie' | 'major' | 'duke';

const SEGS: Record<Ep8Who, [number, number][]> = {
  nora:   [LINE_BOUNDS['01_nora_open'], LINE_BOUNDS['05_nora_chase'], LINE_BOUNDS['09_nora_end']],
  hattie: [LINE_BOUNDS['02_hattie_crops'], LINE_BOUNDS['07_hattie_back']],
  major:  [LINE_BOUNDS['03_major_send'], LINE_BOUNDS['06_major_feath']],
  duke:   [LINE_BOUNDS['04_duke_fast'], LINE_BOUNDS['08_duke_withdraw']],
};

export function isSpeaking(who: Ep8Who, t: number): boolean {
  for (const [a, b] of SEGS[who]) {
    if (t >= a && t <= b) return true;
  }
  return false;
}

export function mouthFor(who: Ep8Who, t: number): number {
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

export function isBlinking(t: number, phase = 0): boolean {
  const cyc = (t + phase) % 3.2;
  return cyc > 3.04 && cyc < 3.17;
}

export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (x: number) => { const c = cl(x); return c * c * (3 - 2 * c); };

export function stage(_f: number): any {
  return {people: [], carts: [], cars: [], meters: [], extra: []};
}
