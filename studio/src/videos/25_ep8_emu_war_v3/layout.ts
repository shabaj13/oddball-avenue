// Single source of truth for Ep8 V2 Revised Open-World Coordinates (full animated acting!)
export type V3 = [number, number, number];

export const EP8V2_SIGNS: {id: string; pos: V3; size: [number, number]; zBottom: number; rotY: number}[] = [
  {id: 'aus_1932',     pos: [-24.18, 0,   8.20], size: [2.22, 1.12], zBottom: 1.98, rotY:  0.04},
  {id: 'crops_gone',   pos: [-12.22, 0,   2.20], size: [2.15, 1.20], zBottom: 1.98, rotY:  0.04},
  {id: 'emus_more',    pos: [ -9.35, 0,   2.50], size: [2.15, 1.20], zBottom: 1.98, rotY: -0.10},
  {id: 'op_emu',       pos: [ -0.08, 0,  -1.70], size: [2.22, 1.32], zBottom: 1.98, rotY:  0.04},
  {id: 'chk_status',   pos: [ 11.78, 0,  -3.70], size: [2.15, 1.20], zBottom: 1.98, rotY:  0.05},
  {id: 'war_over',     pos: [ 14.55, 0,  -3.40], size: [2.15, 1.20], zBottom: 1.98, rotY: -0.10},
  {id: 'run_chase',    pos: [ 24.00, 0,  -9.20], size: [2.52, 1.68], zBottom: 2.02, rotY:  0.00},
  {id: 'scoreboard',   pos: [-34.15, 0, -14.25], size: [2.60, 1.56], zBottom: 1.88, rotY:  0.04},
];

export const EP8V2_SOLIDS: {id: string; min: V3; max: V3}[] = [
  ...EP8V2_SIGNS.map((s) => ({
    id: `sign_${s.id}`,
    min: [s.pos[0] - s.size[0] * 0.48, 0, s.pos[2] - 0.30] as V3,
    max: [s.pos[0] + s.size[0] * 0.48, s.zBottom + s.size[1] + 0.12, s.pos[2] + 0.08] as V3,
  })),
  {id: 'camp_tent',  min: [-3.15, 0, -6.90], max: [1.65, 2.65, -2.60]},
  {id: 'camp_table', min: [-0.88, 0, -2.44], max: [0.18, 0.80, -1.86]},
  {id: 'camp_mg',    min: [-1.45, 0, -0.35], max: [-0.45, 1.15, 0.65]},
  {id: 'camp_crate', min: [-2.22, 0, -0.32], max: [-1.52, 0.50, 0.14]},
  {id: 'emu_mg',     min: [24.20, 0, -5.00], max: [25.20, 1.15, -4.00]},
  {id: 'emu_crate',  min: [25.28, 0, -5.30], max: [25.98, 0.50, -4.80]},
  {id: 'sandbags',   min: [10.45, 0, -2.85], max: [11.95, 0.68, -2.15]},
  {id: 'farmhouse',  min: [-18.4, 0,  -2.6], max: [-14.4, 3.0,  -0.4]},
  {id: 'watertower', min: [-38.2, 0, -17.5], max: [-35.4, 7.2, -14.7]},
];
