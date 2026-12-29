/**
 * Episode 7 exact world-space solid bounding boxes [xMin, xMax, yMin, yMax, zMin, zMax, name].
 * Derived directly from set.tsx placements and Blender 5.3.1 GLB accessors.
 */
export type SolidBox = [number, number, number, number, number, number, string];

export const EP7_LAYOUT = {
  ladderPos: [-1.22, 0.013, -1.36] as [number, number, number],
  vGalStartX: 0.24,
  vGalEndX: 0.28,
  vGalZ: -1.25,
  touristBobbyPos: [-0.56, 0, -1.32] as [number, number, number],
  touristBobbyFlash: [-0.56, 1.38, -1.16] as [number, number, number],
  touristTimmyPos: [0.72, 0, -1.32] as [number, number, number],
  touristTimmyFlash: [0.55, 1.38, -1.15] as [number, number, number],
};

export const SOLIDS: SolidBox[] = [
  // Louvre gallery enclosing walls & ceiling
  [-3.50, 10.50,  0.00, 4.16, -2.12, -1.88, 'wall_north'],
  [-3.50, 10.50,  0.00, 4.16,  5.28,  5.52, 'wall_south'],
  [-3.42, -3.18,  0.00, 4.16, -2.10,  5.50, 'wall_west'],
  [10.18, 10.42,  0.00, 4.16, -2.10,  5.50, 'wall_east'],
  [-3.50, 10.50,  4.12, 4.30, -2.10,  5.50, 'ceiling_gallery'],

  // Fluted limestone columns (gallery_column.glb X/Z ±0.330, Y 0..4.12 at z=-1.68)
  ...[-2.85, 1.35, 5.15, 9.65].map((cx, i): SolidBox => [
    cx - 0.33, cx + 0.33, 0.00, 4.12, -1.68 - 0.33, -1.68 + 0.33, `column_${i}`,
  ]),

  // Brass sconces (brass_sconce.glb at y=2.38, z=-1.86)
  ...[-1.35, 1.98, 4.18, 6.88].map((lx, i): SolidBox => [
    lx - 0.085, lx + 0.085, 2.21, 2.63, -1.898, -1.594, `sconce_${i}`,
  ]),

  // Tufted velvet gallery bench (gallery_bench.glb at [1.75, 0, 1.05], rotY=-0.22)
  [0.98, 2.52, 0.00, 0.55, 0.65, 1.45, 'gallery_bench'],

  // Velvet stanchion posts (velvet_stanchion.glb at x=±1.32, z=-0.45)
  [-1.48, -1.16, 0.00, 0.922, -0.61, -0.29, 'stanchion_L'],
  [ 1.16,  1.48, 0.00, 0.922, -0.61, -0.29, 'stanchion_R'],
  // Velvet rope spanning between posts (y=0.62 ±0.022, z=-0.45 ±0.022)
  [-1.31,  1.31, 0.598, 0.642, -0.472, -0.428, 'velvet_rope'],

  // Mona Lisa frame (mona_lisa_frame.glb at [0, 1.72, -1.82])
  [-0.45, 0.45, 1.15, 2.29, -1.88, -1.724, 'mona_lisa_frame'],

  // Wooden stepladder (wood_ladder.glb at [-1.22, 0.013, -1.36], rotY=+0.25 -> slightly rotated AABB)
  [-1.54, -0.90, 0.00, 1.469, -1.79, -0.93, 'wood_ladder'],

  // Exit door gold casing left/right pillars & top lintel (group at [8.0, 0, -1.76])
  [7.22, 7.36, 0.00, 2.66, -1.81, -1.59, 'door_jamb_L'],
  [8.64, 8.78, 0.00, 2.66, -1.81, -1.59, 'door_jamb_R'],
  [7.22, 8.78, 2.55, 2.69, -1.81, -1.59, 'door_lintel'],

  // 1911 Paris apartment closet enclosing walls & ceiling (group at [-6.5, 0, -0.5])
  [-8.60, -4.40, 0.00, 3.50, -1.78, -1.62, 'closet_wall_north'],
  [-8.60, -4.40, 0.00, 3.50,  3.82,  3.98, 'closet_wall_south'],
  [-8.53, -8.37, 0.00, 3.50, -1.80,  4.00, 'closet_wall_west'],
  [-4.63, -4.47, 0.00, 3.50, -1.80,  4.00, 'closet_wall_east'],
  [-8.60, -4.40, 3.42, 3.55, -1.80,  4.00, 'closet_ceiling'],

  // Closet wooden crate stool (closet_crate.glb at [-6.72, 0, -0.44])
  [-7.031, -6.409, 0.00, 0.48, -0.681, -0.199, 'closet_crate'],

  // Closet hanging shirts (at y=1.31..1.96, z=-1.05 ±0.05)
  [-7.93, -6.84, 1.28, 1.96, -1.10, -1.00, 'closet_laundry'],
];

// Closed door slab (checked dynamically only when doorOpen < 0.35!)
export const EXIT_DOOR_CLOSED: SolidBox = [7.33, 8.67, 0.00, 2.56, -1.778, -1.693, 'exit_door_closed'];

export const LOGIC_SOLIDS: SolidBox[] = SOLIDS;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
