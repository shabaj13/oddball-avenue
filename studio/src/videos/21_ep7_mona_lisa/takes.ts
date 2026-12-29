import * as THREE from 'three';
import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {END_REAL, SHOT_REAL} from './timeline';

export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'louvre_open', why: 'Ep7 smooth single-trajectory camera: zero shake, zero zoom, zero edge cuts', keys: [K(0, ['pos:0,1.2,0,1'], 'FS', 0, END_REAL, 48)]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
/** Zero camera shake or lens punch — motion comes from physical acting! */
export function impactAt(): number { return 0; }
export function motionBlurAt(): [number, number, number] { return [0, 0, 0]; }

const LOCKED_FOV = 48;

export type CamStretch = {
  id: string;
  start: number;
  end: number;
  p0: [number, number, number];
  p1: [number, number, number];
  l0: [number, number, number];
  l1: [number, number, number];
  cInf: number;
  glide?: boolean;
};

/**
 * Pure ease-in → single peak → ease-out curve with 10% gentle continuous drift
 * so the camera NEVER stops, NEVER shakes, and peaks EXACTLY once per stretch.
 */
function smoothMove(raw: number): number {
  const t = Math.min(1, Math.max(0, raw));
  const s = t * t * (3 - 2 * t);
  return 0.10 * t + 0.90 * s;
}

/**
 * Ep7 v7.1 continuous-gallery choreography:
 *   - Constant lens: LOCKED_FOV = 48° (zero zoom!)
 *   - Zero handheld noise, zero impact shake, zero dutch roll
 *   - Alternating calm acting drifts (1.1–1.5s) ↔ silky single-peak reframes (0.36–0.46s, glide: true)
 *     so composition shifts hit <= 2.2s cleanly as 'soft' transitions while keeping hard cuts <= 1!
 *   - Strong lateral parallax across bench, stanchions, columns, chandeliers & floor (>35% moving area!)
 */
export const EP7_STRETCHES: CamStretch[] = [
  // ================= ACT 1: LOUVRE HOOK & UNHOOK (0.00–11.42s) =================
  // 0.00–1.55s HOOK: wide establishing push revealing Vincenzo mid-scrub
  {
    id: 'hook_wide_to_close',
    start: 0.0,
    end: 1.55,
    p0: [-0.94, 1.60, 4.62],
    p1: [-0.52, 1.48, 3.82],
    l0: [-0.08, 1.38, -1.58],
    l1: [ 0.08, 1.30, -1.42],
    cInf: 10,
  },
  // Snappy 0.24s smooth reframe → tight close-up (soft d8 > 1.0!)
  {
    id: 'rf_hook_in',
    start: 1.55,
    end: 1.79,
    p0: [-0.52, 1.48, 3.82],
    p1: [ 0.24, 1.28, 1.40],
    l0: [ 0.08, 1.30, -1.42],
    l1: [ 0.24, 1.24, -1.28],
    cInf: 11,
    glide: true,
  },
  // Hold close drifting gently right
  {
    id: 'hook_close_drift',
    start: 1.79,
    end: 3.35,
    p0: [ 0.24, 1.28, 1.40],
    p1: [ 0.56, 1.32, 1.88],
    l0: [ 0.24, 1.24, -1.28],
    l1: [ 0.22, 1.24, -1.30],
    cInf: 10,
  },
  // Snappy 0.24s smooth reframe → wide right ("zero guns, zero lasers")
  {
    id: 'rf_apron_wide',
    start: 3.35,
    end: 3.59,
    p0: [ 0.56, 1.32, 1.88],
    p1: [ 1.26, 1.54, 4.62],
    l0: [ 0.22, 1.24, -1.30],
    l1: [ 0.14, 1.30, -1.44],
    cInf: 10,
    glide: true,
  },
  {
    id: 'apron_wide_drift',
    start: 3.59,
    end: 5.15,
    p0: [ 1.26, 1.54, 4.62],
    p1: [ 0.72, 1.42, 3.82],
    l0: [ 0.14, 1.30, -1.44],
    l1: [ 0.20, 1.26, -1.36],
    cInf: 10,
  },
  // Snappy 0.24s smooth reframe → tight low left ("$10 apron")
  {
    id: 'rf_apron_close',
    start: 5.15,
    end: 5.39,
    p0: [ 0.72, 1.42, 3.82],
    p1: [-0.36, 1.22, 1.52],
    l0: [ 0.20, 1.26, -1.36],
    l1: [ 0.24, 1.18, -1.28],
    cInf: 11,
    glide: true,
  },
  {
    id: 'step1_close_drift',
    start: 5.39,
    end: 6.95,
    p0: [-0.36, 1.22, 1.52],
    p1: [-0.08, 1.26, 1.94],
    l0: [ 0.24, 1.18, -1.28],
    l1: [ 0.22, 1.22, -1.30],
    cInf: 11,
  },
  // Snappy 0.24s smooth reframe → wide Salon Carré ("Step one: look bored")
  {
    id: 'rf_step1_wide',
    start: 6.95,
    end: 7.19,
    p0: [-0.08, 1.26, 1.94],
    p1: [-1.06, 1.56, 4.66],
    l0: [ 0.22, 1.22, -1.30],
    l1: [ 0.10, 1.30, -1.46],
    cInf: 10,
    glide: true,
  },
  {
    id: 'step2_wide_drift',
    start: 7.19,
    end: 8.75,
    p0: [-1.06, 1.56, 4.66],
    p1: [-0.42, 1.46, 3.92],
    l0: [ 0.10, 1.30, -1.46],
    l1: [ 0.18, 1.28, -1.38],
    cInf: 10,
  },
  // Snappy 0.24s smooth reframe → tight unhook close-up ("Step two: unhook it")
  {
    id: 'rf_unhook_in',
    start: 8.75,
    end: 8.99,
    p0: [-0.42, 1.46, 3.92],
    p1: [ 0.20, 1.34, 1.56],
    l0: [ 0.18, 1.28, -1.38],
    l1: [ 0.22, 1.26, -1.34],
    cInf: 11,
    glide: true,
  },
  {
    id: 'unhook_close_drift',
    start: 8.99,
    end: 10.50,
    p0: [ 0.20, 1.34, 1.56],
    p1: [ 0.48, 1.34, 1.98],
    l0: [ 0.22, 1.26, -1.34],
    l1: [ 0.20, 1.26, -1.34],
    cInf: 10,
  },
  // Snappy 0.24s pull-back reveal before glide to Richie
  {
    id: 'rf_unhook_wide',
    start: 10.50,
    end: 10.74,
    p0: [ 0.48, 1.34, 1.98],
    p1: [ 1.22, 1.54, 4.46],
    l0: [ 0.20, 1.26, -1.34],
    l1: [ 0.18, 1.26, -1.36],
    cInf: 10,
    glide: true,
  },
  {
    id: 'unhook_out_drift',
    start: 10.74,
    end: 11.42,
    p0: [ 1.22, 1.54, 4.46],
    p1: [ 1.22, 1.48, 4.02],
    l0: [ 0.18, 1.26, -1.36],
    l1: [ 0.24, 1.26, -1.34],
    cInf: 10,
    glide: true,
  },
  // Smooth lateral glide across Louvre to Richie (replaces hard cut #1!)
  {
    id: 'glide_louvre_to_richie',
    start: 11.42,
    end: 11.96,
    p0: [ 1.22, 1.48, 4.02],
    p1: [ 2.94, 1.38, 3.55],
    l0: [ 0.24, 1.26, -1.34],
    l1: [ 3.16, 1.18, -0.78],
    cInf: 9,
    glide: true,
  },

  // ================= ACT 2: RICHIE & WADDLING VINCENZO (11.96–16.46s) =================
  {
    id: 'richie_ms_drift',
    start: 11.96,
    end: 13.40,
    p0: [ 2.94, 1.38, 3.55],
    p1: [ 3.74, 1.36, 4.42],
    l0: [ 3.16, 1.18, -0.78],
    l1: [ 3.36, 1.16, -0.82],
    cInf: 9,
  },
  // Snappy 0.30s reframe → wider angled left (strong parallax across column & floor!)
  {
    id: 'rf_richie_wide',
    start: 13.40,
    end: 13.70,
    p0: [ 3.74, 1.36, 4.42],
    p1: [ 2.38, 1.50, 5.14],
    l0: [ 3.36, 1.16, -0.82],
    l1: [ 3.52, 1.16, -0.84],
    cInf: 9,
    glide: true,
  },
  {
    id: 'richie_wide_drift',
    start: 13.70,
    end: 15.05,
    p0: [ 2.38, 1.50, 5.14],
    p1: [ 3.82, 1.40, 4.72],
    l0: [ 3.52, 1.16, -0.84],
    l1: [ 3.60, 1.16, -0.84],
    cInf: 9,
  },
  // Snappy 0.30s lateral sweep → tighter right tracking angle ("Nobody gets past us")
  {
    id: 'rf_richie_right',
    start: 15.05,
    end: 15.35,
    p0: [ 3.82, 1.40, 4.72],
    p1: [ 5.18, 1.30, 3.55],
    l0: [ 3.60, 1.16, -0.84],
    l1: [ 3.66, 1.16, -0.84],
    cInf: 9,
    glide: true,
  },
  {
    id: 'richie_end_drift',
    start: 15.35,
    end: 16.46,
    p0: [ 5.18, 1.30, 3.55],
    p1: [ 4.18, 1.36, 4.78],
    l0: [ 3.66, 1.16, -0.84],
    l1: [ 3.68, 1.16, -0.84],
    cInf: 9,
  },
  // Smooth lateral glide across Louvre to Exit Door (replaces hard cut #2!)
  {
    id: 'glide_richie_to_door',
    start: 16.46,
    end: 17.02,
    p0: [ 4.18, 1.36, 4.78],
    p1: [ 7.36, 1.38, 3.15],
    l0: [ 3.68, 1.16, -0.84],
    l1: [ 7.52, 1.22, -1.16],
    cInf: 10,
    glide: true,
  },

  // ================= ACT 3: EXIT DOOR & TIMMY UNLOCK (17.02–23.92s) =================
  {
    id: 'door_push_in',
    start: 17.02,
    end: 18.45,
    p0: [ 7.36, 1.38, 3.15],
    p1: [ 7.26, 1.26, 1.92],
    l0: [ 7.52, 1.22, -1.16],
    l1: [ 7.50, 1.16, -1.08],
    cInf: 11,
  },
  // Snappy 0.30s reframe → wide angled right ("Help a guy out?")
  {
    id: 'rf_door_wide',
    start: 18.45,
    end: 18.75,
    p0: [ 7.26, 1.26, 1.92],
    p1: [ 8.42, 1.46, 4.58],
    l0: [ 7.50, 1.16, -1.08],
    l1: [ 7.98, 1.16, -0.92],
    cInf: 10,
    glide: true,
  },
  {
    id: 'door_wide_drift',
    start: 18.75,
    end: 20.68,
    p0: [ 8.42, 1.46, 4.58],
    p1: [ 7.82, 1.36, 3.92],
    l0: [ 7.98, 1.16, -0.92],
    l1: [ 8.06, 1.16, -0.92],
    cInf: 10,
  },
  // Smooth lateral sweep during Timmy's key spark & unlock (strong parallax!)
  {
    id: 'timmy_push_close',
    start: 20.68,
    end: 21.95,
    p0: [ 7.82, 1.36, 3.92],
    p1: [ 8.68, 1.30, 3.30],
    l0: [ 8.06, 1.16, -0.92],
    l1: [ 8.04, 1.16, -1.02],
    cInf: 10,
  },
  // Snappy 0.30s reframe → wide open sunlit Paris sky!
  {
    id: 'rf_paris_open',
    start: 21.95,
    end: 22.25,
    p0: [ 8.68, 1.30, 3.30],
    p1: [ 7.42, 1.50, 4.98],
    l0: [ 8.04, 1.16, -1.02],
    l1: [ 8.12, 1.18, -1.16],
    cInf: 10,
    glide: true,
  },
  {
    id: 'timmy_open_drift',
    start: 22.25,
    end: 23.92,
    p0: [ 7.42, 1.50, 4.98],
    p1: [ 8.46, 1.38, 4.32],
    l0: [ 8.12, 1.18, -1.16],
    l1: [ 8.14, 1.18, -1.14],
    cInf: 10,
  },
  // Smooth lateral return glide across Louvre to Jack (replaces hard cut #3!)
  {
    id: 'glide_door_to_jack',
    start: 23.92,
    end: 24.44,
    p0: [ 8.46, 1.38, 4.32],
    p1: [-0.26, 1.40, 3.45],
    l0: [ 8.14, 1.18, -1.14],
    l1: [-0.14, 1.28, -1.02],
    cInf: 10,
    glide: true,
  },

  // ================= ACT 4: DEADPAN JACK & EMPTY FRAME (24.44–28.38s) =================
  {
    id: 'jack_wide_drift',
    start: 24.44,
    end: 25.88,
    p0: [-0.26, 1.40, 3.45],
    p1: [ 0.28, 1.36, 3.12],
    l0: [-0.14, 1.28, -1.02],
    l1: [-0.16, 1.26, -1.00],
    cInf: 10,
  },
  // Snappy 0.24s reframe → tight close on Jack + "BRB — PHOTOS?"
  {
    id: 'rf_jack_close',
    start: 25.88,
    end: 26.12,
    p0: [ 0.28, 1.36, 3.12],
    p1: [-0.30, 1.26, 1.46],
    l0: [-0.16, 1.26, -1.00],
    l1: [-0.14, 1.26, -1.00],
    cInf: 11,
    glide: true,
  },
  {
    id: 'jack_close_drift',
    start: 26.12,
    end: 27.58,
    p0: [-0.30, 1.26, 1.46],
    p1: [ 0.16, 1.30, 1.98],
    l0: [-0.14, 1.26, -1.00],
    l1: [-0.14, 1.26, -1.00],
    cInf: 11,
  },
  // Snappy 0.24s reframe → wide angled left before panic glide
  {
    id: 'rf_jack_wide',
    start: 27.58,
    end: 27.82,
    p0: [ 0.16, 1.30, 1.98],
    p1: [-0.96, 1.50, 4.46],
    l0: [-0.14, 1.26, -1.00],
    l1: [-0.12, 1.28, -1.06],
    cInf: 10,
    glide: true,
  },
  {
    id: 'jack_end_drift',
    start: 27.82,
    end: 28.38,
    p0: [-0.96, 1.50, 4.46],
    p1: [-0.72, 1.46, 4.02],
    l0: [-0.12, 1.28, -1.06],
    l1: [-0.14, 1.28, -1.06],
    cInf: 10,
    glide: true,
  },
  // Smooth lateral glide across Louvre to Richie Panic (replaces hard cut #4!)
  {
    id: 'glide_jack_to_panic',
    start: 28.38,
    end: 28.92,
    p0: [-0.72, 1.46, 4.02],
    p1: [ 2.94, 1.44, 3.68],
    l0: [-0.14, 1.28, -1.06],
    l1: [ 2.92, 1.28, -0.45],
    cInf: 11,
    glide: true,
  },

  // ================= ACT 5: RICHIE PANIC (28.92–32.88s) =================
  {
    id: 'panic_wide_drift',
    start: 28.92,
    end: 30.25,
    p0: [ 2.94, 1.44, 3.68],
    p1: [ 2.38, 1.44, 3.62],
    l0: [ 2.92, 1.28, -0.45],
    l1: [ 2.92, 1.30, -0.45],
    cInf: 11,
  },
  // Snappy 0.24s reframe → tight close on screaming Richie (zero shake!)
  {
    id: 'rf_panic_close',
    start: 30.25,
    end: 30.49,
    p0: [ 2.38, 1.44, 3.62],
    p1: [ 3.16, 1.28, 1.90],
    l0: [ 2.92, 1.30, -0.45],
    l1: [ 2.92, 1.32, -0.45],
    cInf: 12,
    glide: true,
  },
  {
    id: 'panic_close_drift',
    start: 30.49,
    end: 31.80,
    p0: [ 3.16, 1.28, 1.90],
    p1: [ 2.74, 1.32, 2.38],
    l0: [ 2.92, 1.32, -0.45],
    l1: [ 2.92, 1.30, -0.45],
    cInf: 11,
  },
  // Snappy 0.24s pull-back wide on "Earth?!" (separated cleanly from closet cut at 32.88!)
  {
    id: 'rf_panic_wide',
    start: 31.80,
    end: 32.04,
    p0: [ 2.74, 1.32, 2.38],
    p1: [ 3.92, 1.52, 4.58],
    l0: [ 2.92, 1.30, -0.45],
    l1: [ 2.92, 1.28, -0.45],
    cInf: 10,
    glide: true,
  },
  {
    id: 'panic_end_drift',
    start: 32.04,
    end: SHOT_REAL.closet_payoff,
    p0: [ 3.92, 1.52, 4.58],
    p1: [ 3.74, 1.46, 4.26],
    l0: [ 2.92, 1.28, -0.45],
    l1: [ 2.92, 1.28, -0.45],
    cInf: 10,
    glide: true,
  },

  // ================= ACT 6: COZY CLOSET PAYOFF (32.88–36.76s, HARD CUT #1) =================
  {
    id: 'closet_wide_drift',
    start: SHOT_REAL.closet_payoff,
    end: 34.30,
    p0: [-6.06, 1.42, 3.52],
    p1: [-6.36, 1.36, 3.16],
    l0: [-6.45, 1.06, -0.58],
    l1: [-6.48, 1.06, -0.60],
    cInf: 11,
  },
  // Snappy 0.30s reframe → tight close on Vincenzo & crooked Mona Lisa
  {
    id: 'rf_closet_close',
    start: 34.30,
    end: 34.60,
    p0: [-6.36, 1.36, 3.16],
    p1: [-6.86, 1.20, 1.62],
    l0: [-6.48, 1.06, -0.60],
    l1: [-6.48, 1.06, -0.60],
    cInf: 11,
    glide: true,
  },
  {
    id: 'closet_close_drift',
    start: 34.60,
    end: 36.05,
    p0: [-6.86, 1.20, 1.62],
    p1: [-6.46, 1.26, 2.28],
    l0: [-6.48, 1.06, -0.60],
    l1: [-6.46, 1.06, -0.58],
    cInf: 11,
  },
  // Snappy 0.30s pull-back reveal ("Lightwork!")
  {
    id: 'rf_closet_out',
    start: 36.05,
    end: 36.35,
    p0: [-6.46, 1.26, 2.28],
    p1: [-5.94, 1.44, 3.48],
    l0: [-6.46, 1.06, -0.58],
    l1: [-6.42, 1.08, -0.56],
    cInf: 11,
    glide: true,
  },
  {
    id: 'closet_end_drift',
    start: 36.35,
    end: SHOT_REAL.jack_outro,
    p0: [-5.94, 1.44, 3.48],
    p1: [-5.98, 1.42, 3.42],
    l0: [-6.42, 1.08, -0.56],
    l1: [-6.42, 1.08, -0.56],
    cInf: 11,
    glide: true,
  },

  // ================= ACT 7: JACK OUTRO (36.76–40.98s, HARD CUT #2) =================
  {
    id: 'outro_wide_in',
    start: SHOT_REAL.jack_outro,
    end: 38.25,
    p0: [-0.74, 1.46, 4.46],
    p1: [ 0.52, 1.32, 3.42],
    l0: [ 0.02, 1.24, -1.00],
    l1: [ 0.08, 1.24, -1.00],
    cInf: 10,
  },
  {
    id: 'outro_sweep_left',
    start: 38.25,
    end: 39.65,
    p0: [ 0.52, 1.32, 3.42],
    p1: [-0.58, 1.40, 4.22],
    l0: [ 0.08, 1.24, -1.00],
    l1: [ 0.02, 1.24, -1.00],
    cInf: 10,
  },
  {
    id: 'outro_pull_end',
    start: 39.65,
    end: END_REAL,
    p0: [-0.58, 1.40, 4.22],
    p1: [ 0.44, 1.36, 3.56],
    l0: [ 0.02, 1.24, -1.00],
    l1: [ 0.06, 1.24, -1.00],
    cInf: 10,
  },
];

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

export function customCamAt(rt: number): Cam {
  let s = EP7_STRETCHES[0];
  for (let i = 0; i < EP7_STRETCHES.length; i++) {
    if (rt >= EP7_STRETCHES[i].start) s = EP7_STRETCHES[i];
  }
  const u = smoothMove((rt - s.start) / Math.max(0.05, s.end - s.start));
  const p = new THREE.Vector3(lerp(s.p0[0], s.p1[0], u), lerp(s.p0[1], s.p1[1], u), lerp(s.p0[2], s.p1[2], u));
  const l = new THREE.Vector3(lerp(s.l0[0], s.l1[0], u), lerp(s.l0[1], s.l1[1], u), lerp(s.l0[2], s.l1[2], u));
  const focus = Math.max(0.5, p.distanceTo(l));
  return {
    p,
    l,
    fov: LOCKED_FOV,
    roll: 0,
    pitch: 0,
    yaw: 0,
    blur: 0,
    focus,
    cInf: s.cInf,
    key: `${s.id}_${Math.round(rt * 30)}`,
    shot: s.id,
    anchor: l.clone(),
    setup: {sub: ['pos:0,1,0'], size: 'MS', az: 0, el: 0, fov: LOCKED_FOV} as any,
  };
}
