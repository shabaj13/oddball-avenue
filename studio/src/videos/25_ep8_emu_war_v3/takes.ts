import * as THREE from 'three';
import type {Cam} from '../../engine/camera/camera';
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {END_REAL, LINE_BOUNDS, SHOT_REAL} from './timeline';

export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'emu_war_v2_one_take', why: 'Continuous zero-cut spline tracking full dynamic acting across 6 biomes', keys: [K(0, ['pos:0,1.2,0,1'], 'FS', 0, END_REAL, 46)]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
export function impactAt(): number { return 0; }
export function motionBlurAt(): [number, number, number] { return [0, 0, 0]; }

type Waypoint = {t: number; p: [number, number, number]; l: [number, number, number]; fov: number; shot: string};

const WAYPOINTS: Waypoint[] = [
  // Z1 Start Road — Nora walks forward toward camera & points at AUSTRALIA • 1932
  {t: 0.0,                                       p: [-23.85, 1.50, 16.50], l: [-23.80, 1.32,   9.10], fov: 44, shot: 'start_road'},
  {t: LINE_BOUNDS['01_nora_open'][1] - 0.12,     p: [-23.80, 1.40, 14.90], l: [-23.80, 1.30,   9.25], fov: 44, shot: 'start_road'},

  // Z2 Hattie Farm #1 — bend/pick sack + throw hands up
  {t: SHOT_REAL.hattie_farm + 0.30,              p: [-12.00, 1.44,  9.95], l: [-11.90, 1.30,   2.90], fov: 46, shot: 'hattie_farm'},
  {t: LINE_BOUNDS['02_hattie_crops'][1] - 0.05, p: [-11.92, 1.38,  9.15], l: [-11.88, 1.28,   2.90], fov: 46, shot: 'hattie_farm'},

  // Z3 Army Camp #1 — Major points, lifts megaphone, slams desk
  {t: SHOT_REAL.army_camp + 0.30,                p: [  0.10, 1.44,  6.20], l: [  0.15, 1.30,  -0.70], fov: 46, shot: 'army_camp'},
  {t: LINE_BOUNDS['03_major_send'][1] - 0.05,   p: [  0.22, 1.38,  5.45], l: [  0.20, 1.28,  -0.65], fov: 46, shot: 'army_camp'},

  // Z4 Duke Checkpoint #1 — rifle clutch, nervous look, duck
  {t: SHOT_REAL.duke_checkpoint + 0.30,          p: [ 12.00, 1.42,  4.10], l: [ 12.05, 1.30,  -2.95], fov: 46, shot: 'duke_checkpoint'},
  {t: LINE_BOUNDS['04_duke_fast'][1] - 0.05,    p: [ 12.10, 1.38,  3.50], l: [ 12.10, 1.28,  -2.85], fov: 46, shot: 'duke_checkpoint'},

  // Z5 Emu Field — Wide dynamic tracking as 5 rigged emus sprint zigzag & Duke chases/stumbles!
  {t: SHOT_REAL.emu_field + 0.35,                p: [ 23.85, 1.56,  1.25], l: [ 23.95, 1.28,  -7.20], fov: 52, shot: 'emu_field'},
  {t: LINE_BOUNDS['05_nora_chase'][1] - 0.15,   p: [ 24.30, 1.42,  0.60], l: [ 24.05, 1.26,  -7.10], fov: 52, shot: 'emu_field'},

  // Z3 Army Camp #2 — Major storms back & shakes megaphone angrily
  {t: SHOT_REAL.army_camp_2 + 0.40,              p: [  0.42, 1.40,  5.35], l: [  0.38, 1.32,  -0.45], fov: 46, shot: 'army_camp_2'},
  {t: LINE_BOUNDS['06_major_feath'][1] - 0.10,  p: [  0.48, 1.36,  4.75], l: [  0.45, 1.30,  -0.35], fov: 46, shot: 'army_camp_2'},

  // Z2 Hattie Farm #2 — Hattie backs away waving arms as 3 extra animated emus peck!
  {t: SHOT_REAL.hattie_farm_2 + 0.35,            p: [-10.95, 1.46, 12.15], l: [-10.85, 1.28,   2.85], fov: 52, shot: 'hattie_farm_2'},
  {t: LINE_BOUNDS['07_hattie_back'][1] - 0.10,  p: [-10.85, 1.40, 11.65], l: [-10.80, 1.28,   2.85], fov: 52, shot: 'hattie_farm_2'},

  // Z4 Duke Checkpoint #2 — Raises white surrender flag with shaky hands as emus strut past!
  {t: SHOT_REAL.duke_checkpoint_2 + 0.40,        p: [ 13.70, 1.44,  5.85], l: [ 13.75, 1.30,  -2.95], fov: 51, shot: 'duke_checkpoint_2'},
  {t: LINE_BOUNDS['08_duke_withdraw'][1] - 0.12, p: [ 13.78, 1.40,  5.25], l: [ 13.80, 1.28,  -2.85], fov: 51, shot: 'duke_checkpoint_2'},

  // Z6 Town Scoreboard — Nora walks in, points to EMUS: 1 • AUSTRALIA: 0, deadpan shrug & fade!
  {t: SHOT_REAL.town_scoreboard + 0.45,          p: [-33.95, 1.48, -6.95], l: [-34.05, 1.32, -13.60], fov: 46, shot: 'town_scoreboard'},
  {t: END_REAL,                                  p: [-33.90, 1.42, -7.75], l: [-34.00, 1.32, -13.50], fov: 45, shot: 'town_scoreboard'},
];

const sm = (u: number) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
const lp = (a: number, b: number, u: number) => a + (b - a) * u;

export function customCamAt(rt: number): Cam {
  const t = Math.max(0, Math.min(END_REAL, rt));
  let idx = 0;
  for (let i = 0; i < WAYPOINTS.length - 1; i++) if (t >= WAYPOINTS[i].t) idx = i;
  const a = WAYPOINTS[idx];
  const b = WAYPOINTS[Math.min(WAYPOINTS.length - 1, idx + 1)];
  const u = sm((t - a.t) / Math.max(0.05, b.t - a.t));
  const dist = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  const arcY = dist > 6.0 ? Math.sin(u * Math.PI) * Math.min(4.0, dist * 0.088) : 0;

  const p = new THREE.Vector3(lp(a.p[0], b.p[0], u), lp(a.p[1], b.p[1], u) + arcY, lp(a.p[2], b.p[2], u));
  const l = new THREE.Vector3(lp(a.l[0], b.l[0], u), lp(a.l[1], b.l[1], u), lp(a.l[2], b.l[2], u));
  const fov = lp(a.fov, b.fov, u);
  return {
    p, l, fov, roll: 0, pitch: 0, yaw: 0, blur: 0,
    focus: Math.max(0.6, p.distanceTo(l)),
    cInf: 14,
    key: `${a.shot}_${Math.round(t * 30)}`,
    shot: a.shot,
    anchor: l.clone(),
    setup: {sub: ['pos:0,1,0'], size: 'MS', az: 0, el: 0, fov} as any,
  };
}
