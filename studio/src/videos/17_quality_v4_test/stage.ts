import {OLD_TOTAL, WORDS} from './timeline';
import {cl01, sm01, springOut} from '../../engine/camera/motion';

export function stage(_f: number) {
  return {
    people: [],
    carts: [],
    cars: [],
    meters: [],
    extra: [] as string[],
  };
}

export function velocities(_f: number, _st: ReturnType<typeof stage>) {
  return [];
}

/** Smooth spring-settle curb pull-up for Richie's coupe (skids 0.0 -> 0.58s, nose stops right at Bobby's sneaker). */
export function coupeX(rt: number): number {
  const u = springOut(cl01(rt / 0.58), 1.4, 7.2);
  return -2.85 + 1.50 * u; // rests center at -1.35 -> bumper cleanly kisses Bobby at x = +0.96
}

/** Multi-viseme mouth activity + amplitude synced directly to Whisper `WORDS`. */
export function mouthFor(who: 'bobby' | 'jack', rt: number): number {
  let active = false;
  for (let i = 0; i < WORDS.length; i++) {
    const t0 = WORDS[i][1];
    const t1 = WORDS[i][2];
    const isBobbyLine = t0 < 2.95 || (t0 >= 6.6 && t0 < 8.1);
    if ((who === 'bobby') === isBobbyLine && rt >= t0 && rt <= t1 + 0.04) {
      active = true;
      break;
    }
  }
  if (!active) return 0;
  return 0.42 + 0.58 * Math.abs(Math.sin(rt * 25.0 + (who === 'bobby' ? 1.2 : 0)));
}

export const totalFrames = OLD_TOTAL;
export {cl01, sm01};
