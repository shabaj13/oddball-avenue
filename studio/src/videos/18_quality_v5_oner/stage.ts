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

/** Coupe skids from x=-2.95 to resting center x=-1.38 (bumper at x=+0.70 touching Bobby). */
export function coupeX(rt: number): number {
  const u = springOut(cl01(rt / 0.56), 1.35, 7.2);
  return -2.95 + 1.57 * u;
}

export function mouthFor(who: 'bobby' | 'jack', rt: number): number {
  let active = false;
  for (let i = 0; i < WORDS.length; i++) {
    const t0 = WORDS[i][1];
    const t1 = WORDS[i][2];
    const isBobby = t0 < 1.80;
    if ((who === 'bobby') === isBobby && rt >= t0 && rt <= t1 + 0.04) {
      active = true;
      break;
    }
  }
  if (!active) return 0;
  return 0.42 + 0.58 * Math.abs(Math.sin(rt * 25.0 + (who === 'bobby' ? 1.1 : 0)));
}

export const totalFrames = OLD_TOTAL;
export {cl01, sm01};
