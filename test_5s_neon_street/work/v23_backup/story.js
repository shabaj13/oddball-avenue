// 5-second (150 frames @ 30fps) Rain-Soaked Neon Street Test — Oddball v2.3.0 Acting API!
// Exercises: FPS/tSec timebase, unit-fixed idle/hop/walk, global-time blink w/ shock suppression,
// lookAt(worldTarget) w/ eye→head stagger, qStep(0.125) blend caching, new v2.3.0 expressions
// (confused, deadpan, awe), and jaw-open talk delta preserving expression native mouth!
import { FPS, M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, hop, walk, lookAt, pointAt, staggerCurve, q, qStep } from './motion.js';

export { FPS };
export const TOTAL = 150;
export const XF = 0;

export const SHOTS = [
  { id: 'neon_street', a: 0, b: 149, set: 'neon_street' },
];
export const shotAt = () => SHOTS[0];

const SIGN_OPEN_POS = [0.98, 2.86, -4.25];

// Continuous single-take camera sweep (elevation < 15°, stage axis locked, all 3 chars + both neon signs unclipped!)
const CAM_KEYS = [
  { f: 0,   pos: [-0.82, 1.44, 5.45], look: [0.00, 1.30, -2.10], fov: 53, roll: -1.8 },
  { f: 46,  pos: [ 0.16, 1.38, 4.18], look: [0.04, 1.32, -2.05], fov: 52, roll:  1.2, ease: 'easeOut' },
  { f: 96,  pos: [ 0.72, 1.48, 4.65], look: [0.02, 1.35, -2.15], fov: 53, roll:  1.8, ease: 'smooth' },
  { f: 149, pos: [-0.30, 1.56, 5.18], look: [0.02, 1.38, -2.25], fov: 54, roll: -1.4, ease: 'smooth' },
];

export const camAt = (f) => {
  const c = camFromKeys(CAM_KEYS, f, { creep: 0.0005, kicks: [{ f: 64, a: 0.010 }] });
  c.look = [
    c.look[0] + 0.012 * Math.sin(f * 0.11),
    c.look[1] + 0.010 * Math.cos(f * 0.14),
    c.look[2],
  ];
  return c;
};

export const dofAt = (f) => {
  const c = camAt(f);
  const dx = c.pos[0] - c.look[0], dy = c.pos[1] - c.look[1], dz = c.pos[2] - c.look[2];
  // D7: gentle f-stop so background extras remain crisp (no glowing white blobs)
  return { focus: Math.max(1.5, Math.hypot(dx, dy, dz)), cinf: 2.2 };
};

const makeActor = (T, who, x, y, z, s, opts) => {
  const o = {
    pose: opts.pose || 'stand',
    stance: opts.stance || 'upright',
    expr: opts.expr || 'neutral',
    brows: opts.brows || null,
    look: q(opts.look || 0, 2),
    lookY: q(opts.lookY || 0, 2),
    sweatPhase: opts.sweatPhase ? 1 : 0,
    L: opts.L || 'hang',
    R: opts.R || 'hang',
    propL: opts.propL || null,
    propR: opts.propR || null,
    headTilt: clamp(q(opts.headTilt || 0, 1), -12, 12),
    blink: opts.blink ? 1 : 0,
    talk: q(opts.talk || 0, 2),
    walk: opts.walk == null ? null : q(opts.walk, 2),
    squash: q(opts.squash || 0, 2),
  };
  for (const k of ['L', 'R']) {
    if (o[k] && typeof o[k] === 'object') {
      o[k] = { a: o[k].a, b: o[k].b, t: qStep(o[k].t, 0.125) };
    }
  }
  return {
    key: JSON.stringify([who, o]),
    x, y, z, s,
    draw: ({ g }) => T.drawCast(g, who, 300, 975, 1.0, o),
  };
};

export const actorsAt = (f, T) => {
  const t = f / FPS;
  const out = [];

  // 1. HERO SAM (adult, charH = 1.7m): walks steadily to center with tied root travel,
  //    then staggered reaction to flickering "O EN" sign at t=2.00s (confused -> shock -> awe)!
  const wkS = walk(t, 0, 0.14, 0.36, 255); // tied to travel so feet don't skate!
  const samX = lerp(-0.26, 0.04, clamp(wkS.dist / 0.30, 0, 1));
  const idS = idle(t, 1, 1.7);
  const samShock = t >= 2.00 && t < 3.15;
  const samHardChange = (Math.abs(t - 2.00) < 0.07) || (Math.abs(t - 3.15) < 0.07);
  const samLook = t >= 1.90
    ? lookAt([samX, 0, -1.45], SIGN_OPEN_POS, { charH: 1.7 })
    : { look: t < 0.9 ? 0 : -0.35, lookY: 0, headTilt: 0 };
  const sEyeT = staggerCurve(t, 1.90, 'eyes');
  const sHeadT = staggerCurve(t, 1.90, 'head');
  const sArmT = staggerCurve(t, 1.90, 'arm');
  out.push(makeActor(T, 'sam', samX, t < 2.15 ? idS.bob * 0.5 : idS.bob, -1.45, 0.96, {
    expr: samShock ? 'shock' : t >= 3.15 ? 'awe' : t < 1.35 ? 'grin' : 'confused',
    L: samShock ? { a: 'hip', b: pointAt([samX, 0, -1.45], SIGN_OPEN_POS), t: sArmT } : 'hip',
    R: 'holdUp',
    propR: 'umbrella',
    look: lerp(0, samLook.look, sEyeT),
    lookY: lerp(0, samLook.lookY, sEyeT),
    headTilt: idS.headTilt + samLook.headTilt * sHeadT,
    walk: t < 2.15 ? wkS.phase : null,
    blink: blinkAt(t, 1, { suppress: samShock || samHardChange }) > 0.5,
  }));

  // 2. MIA (foreground-left reactor, staggered +6f after sign flicker at t=2.20s, subtle jaw-open laugh!)
  const idM = idle(t, 2, 1.65);
  const miaWave = t >= 0.65;
  const miaReact = t >= 2.20;
  const miaLook = miaReact
    ? lookAt([-0.84, 0, -1.08], [samX, 1.3, -1.45], { charH: 1.65 })
    : { look: 0.65, lookY: 0, headTilt: 0 };
  const miaTalk = miaReact && t < 3.4 ? qStep(0.35 + 0.35 * Math.sin(t * 14.0), 0.25) : 0;
  out.push(makeActor(T, 'mia', -0.84, idM.bob, -1.08, 0.90, {
    expr: miaReact ? 'laugh' : 'smile',
    L: miaWave ? { a: 'wave', b: 'up', t: 0.5 + 0.5 * Math.sin((t - 0.65) * 6.5) } : 'hang',
    R: 'hold',
    propR: 'noodleCup',
    look: miaLook.look,
    lookY: miaLook.lookY,
    headTilt: idM.headTilt + miaLook.headTilt * 0.5,
    talk: miaTalk,
    blink: blinkAt(t, 2, { suppress: Math.abs(t - 2.20) < 0.07 }) > 0.5,
  }));

  // 3. LEO (kid, charH=1.35m, anticipation squash + 8% jump + spring settle at t=2.03s!)
  const idL = idle(t, 3, 1.35);
  const lHop = hop(t, 2.03, 1.35, 0.44);
  const leoLook = t >= 1.95
    ? lookAt([0.84, 0, -1.52], SIGN_OPEN_POS, { charH: 1.35 })
    : { look: -0.55, lookY: 0, headTilt: 0 };
  out.push(makeActor(T, 'leo', 0.84, idL.bob + lHop.y, -1.52, 0.88, {
    expr: t >= 2.13 ? 'beam' : t >= 1.85 ? 'awe' : 'grin',
    L: t >= 2.13 ? 'point' : 'wave',
    R: t >= 2.13 ? 'up' : 'hip',
    look: leoLook.look,
    lookY: leoLook.lookY,
    headTilt: idL.headTilt + leoLook.headTilt * 0.7,
    squash: lHop.squash,
    blink: blinkAt(t, 3, { suppress: t >= 2.00 && t <= 2.75 }) > 0.5,
  }));

  return out;
};
