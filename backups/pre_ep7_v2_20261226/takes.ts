import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {evalShotSequence, type ShotDef} from '../../engine/camera/presets';
import type {ImpactHit} from '../../engine/camera/motion';
import {END_REAL, PANIC_T, SHOT_REAL} from './timeline';

export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'louvre_open', why: 'Ep7 Mona Lisa Heist 1911 reusable camera preset edit', keys: [K(0, ['pos:0,1.2,0,1'], 'FS', 0, END_REAL, 44)]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
export function impactAt(rt: number) {
  const dt = rt - PANIC_T;
  return dt >= 0 && dt < 0.30 ? Math.exp(-dt * 10) * 0.7 : 0;
}
export function motionBlurAt(): [number, number, number] { return [0, 0, 0]; }

const EP7_SHOTS: ShotDef[] = [
  // 0–3.2s: Grand warm Louvre establishing shot pushing toward Mona Lisa + Vincenzo in smock
  {
    id: 'louvre_establish',
    start: 0.0,
    end: 3.4,
    preset: 'establishing',
    target: [0.0, 1.35, -1.65],
    offset: [0.0, 0.10, 0.35],
    move: [0.0, -0.10, -1.05],
    fov: 48,
    fovEnd: 44,
    cInf: 10,
  },
  // 3.4–6.64s: Closer push onto Mona Lisa & Vincenzo's mischievous mustache grin
  {
    id: 'louvre_hook_cu',
    start: 3.4,
    end: SHOT_REAL.vincenzo_unhook,
    preset: 'medium',
    target: [0.22, 1.26, -1.10],
    offset: [0.12, 0.08, 0.25],
    move: [-0.08, -0.06, -0.45],
    fov: 43,
    fovEnd: 40,
    cInf: 13,
  },
  // 6.64–11.90s: Medium shot of Vincenzo unhooking the Mona Lisa beside wooden ladder
  {
    id: 'vincenzo_unhook',
    start: SHOT_REAL.vincenzo_unhook,
    end: SHOT_REAL.richie_security,
    preset: 'medium',
    target: [0.32, 1.20, -1.15],
    offset: [-0.04, 0.06, 0.52],
    move: [0.06, -0.04, -0.28],
    fov: 45,
    fovEnd: 42,
    cInf: 13,
    whipIn: 0.24,
  },
  // 11.90–16.97s: Curator Richie smug close-up — Vincenzo waddles right behind with HUGE smock bulge!
  {
    id: 'richie_security',
    start: SHOT_REAL.richie_security,
    end: SHOT_REAL.door_locked,
    preset: 'twoShot',
    target: [3.38, 1.15, -0.68],
    offset: [-0.02, 0.06, 0.12],
    move: [0.06, -0.02, -0.22],
    fov: 46,
    fovEnd: 44,
    cInf: 11,
    whipIn: 0.26,
  },
  // 16.97–20.71s: Low-angle shot at heavy locked museum exit door with sweating Vincenzo
  {
    id: 'door_locked',
    start: SHOT_REAL.door_locked,
    end: SHOT_REAL.timmy_unlock,
    preset: 'lowAngle',
    target: [7.65, 1.05, -0.45],
    offset: [0.0, 0.08, 0.35],
    move: [0.08, 0.04, -0.28],
    fov: 45,
    fovEnd: 43,
    cInf: 13,
    whipIn: 0.24,
  },
  // 20.71–24.37s: Two-shot at open daylight exit door — helpful Timmy unlocking & waving!
  {
    id: 'timmy_unlock',
    start: SHOT_REAL.timmy_unlock,
    end: SHOT_REAL.empty_frame,
    preset: 'twoShot',
    target: [7.94, 1.06, -0.55],
    offset: [0.04, 0.04, 0.65],
    move: [0.04, 0.0, -0.20],
    fov: 47,
    fovEnd: 45,
    cInf: 12,
  },
  // 24.37–28.89s: Deadpan Jack beside empty gilded frame ("BRB — PHOTOS?")
  {
    id: 'empty_frame',
    start: SHOT_REAL.empty_frame,
    end: SHOT_REAL.richie_panic,
    preset: 'medium',
    target: [0.05, 1.30, -1.35],
    offset: [-0.08, 0.04, 0.55],
    move: [0.02, -0.02, -0.30],
    fov: 44,
    fovEnd: 41,
    cInf: 13,
    whipIn: 0.26,
  },
  // 28.89–32.88s: Richie panic close-up — Wayfarer shades shoot UP onto forehead!
  {
    id: 'richie_panic',
    start: SHOT_REAL.richie_panic,
    end: SHOT_REAL.closet_payoff,
    preset: 'closeup',
    target: [2.98, 1.24, -0.45],
    offset: [0.0, 0.08, 0.72],
    move: [0.0, -0.02, -0.24],
    roll: -0.03,
    fov: 45,
    fovEnd: 41,
    cInf: 14,
    whipIn: 0.18,
  },
  // 32.88–36.76s: Cozy 1911 Paris apartment closet reveal — Vincenzo proud beside Mona Lisa!
  {
    id: 'closet_payoff',
    start: SHOT_REAL.closet_payoff,
    end: SHOT_REAL.jack_outro,
    preset: 'medium',
    target: [-6.5, 1.05, -0.35],
    offset: [0.0, 0.08, 0.22],
    move: [0.0, -0.04, -0.26],
    fov: 45,
    fovEnd: 42,
    cInf: 12,
    whipIn: 0.28,
  },
  // 36.76–40.98s: Final deadpan close-up on Jack beside empty wall + camera flashes!
  {
    id: 'jack_outro',
    start: SHOT_REAL.jack_outro,
    end: END_REAL,
    preset: 'closeup',
    target: [-0.35, 1.12, -0.55],
    offset: [0.02, 0.06, 0.45],
    move: [0.0, -0.02, -0.22],
    fov: 40,
    fovEnd: 37,
    cInf: 15,
    whipIn: 0.24,
  },
];

const EP7_IMPACTS: ImpactHit[] = [
  {t: 9.65, amp: 0.020},
  {t: SHOT_REAL.timmy_unlock + 0.35, amp: 0.018},
  {t: PANIC_T, amp: 0.055, roll: 0.038},
  {t: 40.20, amp: 0.016},
];

export function customCamAt(rt: number): Cam {
  return evalShotSequence(EP7_SHOTS, rt, EP7_IMPACTS);
}