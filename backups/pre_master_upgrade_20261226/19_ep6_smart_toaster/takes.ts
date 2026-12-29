import * as THREE from 'three';
import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {cl, sm} from './stage';
import {CRUNCH_T, END_REAL, KABOOM_T, SHOT_REAL} from './timeline';

export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'bobby_hook', why: 'Ep6 Smart Toaster 9:16 dynamic camera', keys: [K(0, ['pos:0,1.2,0,1'], 'FS', 0, END_REAL, 44)]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
export function impactAt(rt: number) {
  const dt = rt - KABOOM_T;
  return dt >= 0 && dt < 0.35 ? Math.exp(-dt * 9.5) * 0.9 : 0;
}
export function motionBlurAt(): [number, number, number] { return [0, 0, 0]; }

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const eio = (x: number) => {
  const t = cl(x);
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
};

export function customCamAt(rt: number): Cam {
  const tJack = SHOT_REAL.jack_dry;
  const tRichie = SHOT_REAL.richie_flex;
  const tToaster = SHOT_REAL.toaster_error;
  const tTimmy = SHOT_REAL.timmy_crunch;
  const tPhone = SHOT_REAL.richie_phone;
  const tKaboom = SHOT_REAL.kaboom_payoff;
  const tEndJack = 25.82;

  let p = V(0.76, 1.46, 2.85);
  let l = V(0.80, 1.06, -0.30);
  let fov = 48;
  let roll = 0;
  let blur = 0;

  if (rt < tJack) {
    // Shot 1: Hook — Bobby slams smoking burnt toast beside the chrome Smart Toaster
    const u = sm(rt / tJack);
    p = V(0.72 + 0.16 * u, 1.48 - 0.10 * u, 3.05 - 0.38 * u);
    l = V(0.78 + 0.10 * u, 1.04 + 0.02 * u, -0.30);
    fov = 48 - 2 * u;
  } else if (rt < tRichie) {
    // Shot 2: Dry Jack MCU shrugging with coffee mug (clean left margin, no toaster edge!)
    const whip = eio(cl((rt - tJack) / 0.30));
    const u = sm((rt - tJack) / (tRichie - tJack));
    p = V(0.88 - 1.48 * whip + 0.08 * u, 1.38 - 0.02 * u, 2.67 - 1.32 * whip - 0.16 * u);
    l = V(0.88 - 1.48 * whip, 1.06, -0.30 - 0.74 * whip);
    fov = 46 - 5 * whip;
    blur = 1.6 * Math.sin(whip * Math.PI);
  } else if (rt < tToaster) {
    // Shot 3: Whip pan right to Richie flexing beside espresso counter & kitchen door
    const whip = eio(cl((rt - tRichie) / 0.38));
    const u = sm((rt - tRichie) / (tToaster - tRichie));
    p = V(-0.42 + 3.88 * whip - 0.18 * u, 1.36 + 0.06 * whip - 0.04 * u, 1.34 + 0.18 * whip - 0.24 * u);
    l = V(-0.56 + 4.02 * whip, 1.06 + 0.02 * whip, -1.04 - 0.16 * whip);
    fov = 42 + 3 * whip - 1.5 * u;
    blur = 2.0 * Math.sin(whip * Math.PI);
  } else if (rt < tTimmy) {
    // Shot 4: Snap tight onto Smart Toaster LCD ("SUBSCRIPTION EXPIRED") -> pull out to raging Bobby!
    const whip = eio(cl((rt - tToaster) / 0.28));
    const pull = sm(cl((rt - (tToaster + 1.55)) / 0.65));
    p = V(3.28 - 2.86 * whip + 0.56 * pull, 1.38 - 0.28 * whip + 0.30 * pull, 1.28 - 0.05 * whip + 1.35 * pull);
    l = V(3.46 - 3.04 * whip + 0.54 * pull, 1.08 - 0.14 * whip + 0.12 * pull, -1.20 + 0.96 * whip - 0.06 * pull);
    fov = 43.5 - 6.5 * whip + 9.0 * pull;
    blur = 1.8 * Math.sin(whip * Math.PI);
  } else if (rt < tPhone) {
    // Shot 5: Cut to Timmy cheerfully eating charcoal toast (centered, zero sliced Jack face!)
    const whip = eio(cl((rt - tTimmy) / 0.32));
    const u = sm((rt - tTimmy) / (tPhone - tTimmy));
    p = V(0.98 - 2.38 * whip + 0.04 * u, 1.40 - 0.10 * whip, 2.58 - 0.36 * whip - 0.18 * u);
    l = V(0.96 - 2.30 * whip, 1.06 - 0.08 * whip, -0.30 + 0.08 * whip);
    fov = 46 - 4 * whip;
    blur = 1.7 * Math.sin(whip * Math.PI);
  } else if (rt < tKaboom) {
    // Shot 6: Whip to Richie checking buzzing phone ("oven renewal?"), kitchen door visible behind him
    const whip = eio(cl((rt - tPhone) / 0.34));
    const u = sm((rt - tPhone) / (tKaboom - tPhone));
    p = V(-1.12 + 4.42 * whip - 0.06 * u, 1.32 + 0.04 * whip, 1.96 - 0.56 * whip - 0.16 * u);
    l = V(-1.24 + 4.78 * whip, 1.00 + 0.06 * whip, -0.24 - 0.98 * whip);
    fov = 42 + 3 * whip;
    blur = 2.0 * Math.sin(whip * Math.PI);
  } else if (rt < tEndJack) {
    // Shot 7a: Slight pull-back as the kitchen door explodes in massive orange flash + smoke!
    const u = sm(cl((rt - tKaboom) / 0.45));
    p = V(3.24 - 0.10 * u, 1.36 + 0.10 * u, 1.24 + 0.85 * u);
    l = V(3.54 + 0.18 * u, 1.06 + 0.18 * u, -1.22 - 0.45 * u);
    fov = 45 + 6 * u;
  } else {
    // Shot 7b: Snap whip to deadpan Jack ("Yeah, that tracks.") + lingering zoom-in punchline
    const whip = eio(cl((rt - tEndJack) / 0.28));
    const u = sm(cl((rt - tEndJack) / (END_REAL - tEndJack)));
    p = V(3.14 - 3.66 * whip + 0.04 * u, 1.46 - 0.12 * whip - 0.02 * u, 2.09 - 0.68 * whip - 0.22 * u);
    l = V(3.72 - 4.28 * whip, 1.24 - 0.18 * whip, -1.67 + 0.63 * whip);
    fov = 51 - 10 * whip - 2 * u;
    blur = 1.6 * Math.sin(whip * Math.PI);
  }

  // Comedy camera shake on toast slam (0.14s), error buzz (15.46s), crunch (CRUNCH_T), and KABOOM!
  let pitch = 0.0012 * Math.sin(rt * 2.4);
  let yaw = 0.0012 * Math.cos(rt * 2.1);
  for (const [tHit, amp] of [[0.14, 0.032], [tToaster + 0.06, 0.024], [CRUNCH_T, 0.028], [KABOOM_T, 0.072], [26.95, 0.020]] as [number, number][]) {
    const dt = rt - tHit;
    if (dt >= 0 && dt < 0.48) {
      const dec = Math.exp(-dt * 9.5);
      pitch += Math.sin(dt * 58) * amp * dec;
      yaw += Math.cos(dt * 46) * amp * 0.72 * dec;
      roll += Math.sin(dt * 42) * amp * 0.55 * dec;
    }
  }

  return {
    p, l, fov, roll, yaw, pitch, blur,
    key: `ep6_${Math.round(rt * 30)}`,
    focus: Math.max(0.45, p.distanceTo(l)),
    cInf: rt >= tToaster && rt < tToaster + 1.55 ? 16 : 12.5,
    setup: {sub: ['pos:0,1,0'], size: 'MS', az: 0, el: 0, fov} as any,
    shot: 'ep6',
    anchor: l.clone(),
  };
}
