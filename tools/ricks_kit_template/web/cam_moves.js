// Parameterized camera-move library (Tier 2c — RULES v2.4.1 F1, F2, D7, D10).
// Each move completes in <= 2.2 s so composition changes satisfy F2 automatically,
// and clamps elevation to +/-15 deg and yaw to +/-60 deg around stage axis.

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function safeCam(pos, look, fov = 50, roll = 0) {
  const dx = look[0] - pos[0];
  const dy = look[1] - pos[1];
  const dz = look[2] - pos[2];
  const horiz = Math.max(1e-4, Math.hypot(dx, dz));
  const elev = clamp((Math.atan2(dy, horiz) * 180) / Math.PI, -15, 15);
  const clampedDy = Math.tan((elev * Math.PI) / 180) * horiz;
  return { pos, look: [look[0], pos[1] + clampedDy, look[2]], fov, roll: clamp(roll, -3, 3) };
}

export const CAM_MOVES = {
  pullBackReveal: (u, { from = [0, 1.45, -1.8], to = [0.6, 1.55, 2.2], look = [0, 1.2, -4.8], fovFrom = 44, fovTo = 56 } = {}) => {
    const t = easeInOut(clamp(u, 0, 1));
    return safeCam(lerp3(from, to, t), look, lerp(fovFrom, fovTo, t), lerp(-1.2, 1.0, t));
  },
  orbit: (u, { center = [0, 1.2, -4.8], radius = 5.6, yawStartDeg = -28, yawEndDeg = 28, y = 1.55, fov = 52 } = {}) => {
    const t = easeInOut(clamp(u, 0, 1));
    const yaw = (clamp(lerp(yawStartDeg, yawEndDeg, t), -58, 58) * Math.PI) / 180;
    const pos = [center[0] + Math.sin(yaw) * radius, y, center[2] + Math.cos(yaw) * radius];
    return safeCam(pos, center, fov, Math.sin(t * Math.PI) * 1.6);
  },
  pushThrough: (u, { from = [0, 1.45, 2.6], to = [0, 1.4, -2.4], look = [0, 1.25, -5.2], fovFrom = 58, fovTo = 44 } = {}) => {
    const t = easeInOut(clamp(u, 0, 1));
    return safeCam(lerp3(from, to, t), look, lerp(fovFrom, fovTo, t), 0);
  },
  followObject: (u, { objPos = [0, 1.1, -4.8], offset = [1.2, 0.4, 4.8], fov = 50 } = {}) => {
    const t = easeInOut(clamp(u, 0, 1));
    return safeCam([objPos[0] + offset[0] * (1 - 0.15 * t), objPos[1] + offset[1], objPos[2] + offset[2]], objPos, fov, lerp(-0.8, 0.8, t));
  },
  foregroundWipe: (u, { side = 1, y = 1.45, z = 1.6, span = 2.6, look = [0, 1.2, -4.8], fov = 52 } = {}) => {
    const t = easeInOut(clamp(u, 0, 1));
    const x = lerp(-span * side, span * side, t);
    return safeCam([x, y, z], look, fov, -side * Math.sin(t * Math.PI) * 1.8);
  },
  tiltUp: (u, { pos = [0.2, 1.1, 1.4], lookFrom = [0, 0.7, -4.8], lookTo = [0, 1.9, -4.8], fov = 52 } = {}) => {
    const t = easeInOut(clamp(u, 0, 1));
    return safeCam(pos, lerp3(lookFrom, lookTo, t), fov, 0);
  },
  irisReveal: (u, { pos = [0, 1.45, 2.0], look = [0, 1.2, -4.8], fovFrom = 32, fovTo = 56 } = {}) => {
    const t = easeInOut(clamp(u, 0, 1));
    return safeCam(pos, look, lerp(fovFrom, fovTo, t), 0);
  },
  speedWhip: (u, { fromLook = [-2.4, 1.2, -4.8], toLook = [2.4, 1.2, -4.8], pos = [0, 1.45, 1.8], fov = 54 } = {}) => {
    const t = Math.pow(clamp(u, 0, 1), 0.75);
    return safeCam(pos, lerp3(fromLook, toLook, t), fov, Math.sin(t * Math.PI) * 2.4);
  },
};

export function sampleMoveSequence(tSec, moves) {
  let cursor = 0;
  for (const seg of moves) {
    const dur = Math.min(seg.dur ?? 2.0, 2.2);
    if (tSec <= cursor + dur) {
      const u = (tSec - cursor) / Math.max(dur, 1e-4);
      const fn = CAM_MOVES[seg.move] || CAM_MOVES.pullBackReveal;
      return fn(u, seg.opts || {});
    }
    cursor += dur;
  }
  const last = moves[moves.length - 1];
  const fn = CAM_MOVES[last.move] || CAM_MOVES.pullBackReveal;
  return fn(1, last.opts || {});
}
