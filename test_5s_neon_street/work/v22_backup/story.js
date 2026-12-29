// 5-second (150 frames @ 30fps) continuous rain-soaked neon street look test!
// Follows Oddball v2.2.0 rules: 3+ chars in frame 100% of runtime, mid-action frame 0,
// continuous camera push/orbit + subtle roll, staggered non-simultaneous reactors, 0 hard cuts!
import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30;
export const TOTAL = 150;
export const XF = 0;

export const SHOTS = [
  { id: 'neon_street', a: 0, b: 149, set: 'neon_street' },
];
export const shotAt = () => SHOTS[0];

// Smooth continuous single-take camera flight (all 3 chars + both neon signs stay 100% framed!):
//   f0–f48: low sweeping push past the wet puddle reflecting neon signs onto Sam, Mia & Leo!
//   f48–f105: smooth lateral glide revealing Mia waving & Leo pointing at flickering "O EN" sign!
//   f105–f149: gentle upward settle & subtle roll pull-back showing full bustling neon street + steam!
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
  return { focus: Math.max(1.5, Math.hypot(dx, dy, dz)), cinf: 4.5 };
};

const makeActor = (T, who, x, y, z, s, opts) => {
  const o = {
    pose: opts.pose || 'stand',
    expr: opts.expr || 'neutral',
    look: q(opts.look || 0, 2),
    L: opts.L || 'hang',
    R: opts.R || 'hang',
    propL: opts.propL || null,
    propR: opts.propR || null,
    headTilt: q(opts.headTilt || 0, 1),
    blink: opts.blink ? 1 : 0,
    talk: q(opts.talk || 0, 2),
    walk: opts.walk == null ? null : q(opts.walk, 2),
    squash: q(opts.squash || 0, 2),
  };
  for (const k of ['L', 'R']) {
    if (o[k] && typeof o[k] === 'object') o[k] = { a: o[k].a, b: o[k].b, t: q(o[k].t, 2) };
  }
  return { key: JSON.stringify([who, o]), x, y, z, s, draw: ({ g }) => T.drawCast(g, who, 300, 975, 1.0, o) };
};

export const actorsAt = (f, T) => {
  const out = [];
  // 1. HERO SAM (midground center, yellow raincoat + umbrella, frame 0 already stepping!)
  const wkS = walk(f, 0, 0.72, 0.75);
  const samX = lerp(-0.22, 0.04, M.smooth(ramp(f, 0, 105)));
  const samReact = f >= 60 && f <= 95;
  const idS = idle(f, 1);
  out.push(makeActor(T, 'sam', samX, f < 105 ? 0.018 * Math.abs(Math.sin(wkS.phase * Math.PI * 2)) : idS.bob, -1.45, 0.96, {
    expr: samReact ? 'shock' : f < 40 ? 'grin' : 'smugsmile',
    L: samReact ? 'point' : 'hip',
    R: 'holdUp',
    propR: 'umbrella',
    look: samReact ? 0.65 : f < 30 ? 0.0 : -0.35,
    headTilt: idS.headTilt + (samReact ? -5 : 0),
    walk: f < 105 ? wkS.phase : null,
    blink: f >= 38 && f <= 41,
  }));

  // 2. MIA (foreground-left reactor waving hot noodle cup, +5f staggered beat!)
  const idM = idle(f, 2);
  const miaWave = f >= 20;
  out.push(makeActor(T, 'mia', -0.84, idM.bob, -1.08, 0.90, {
    expr: f >= 65 ? 'laugh' : 'smile',
    L: miaWave ? { a: 'wave', b: 'up', t: 0.5 + 0.5 * Math.sin((f - 20) * 0.25) } : 'hang',
    R: 'hold',
    propR: 'noodleCup',
    look: 0.65,
    headTilt: idM.headTilt,
    blink: blinkAt(f, 2) > 0.5,
  }));

  // 3. LEO (midground-right energetic kid pointing up at flickering "O EN" neon sign, staggered hop f64!)
  const idL = idle(f, 3);
  const hop = f >= 64 && f <= 80 ? Math.sin((f - 64) / 16 * Math.PI) * 0.22 : 0;
  out.push(makeActor(T, 'leo', 0.84, idL.bob + hop, -1.52, 0.88, {
    expr: f >= 64 ? 'beam' : 'grin',
    L: f >= 64 ? 'point' : 'wave',
    R: f >= 64 ? 'up' : 'hip',
    look: -0.55,
    headTilt: idL.headTilt + (f >= 64 ? 6 : 0),
    blink: blinkAt(f, 3) > 0.5,
  }));

  return out;
};
