// 5-second (150 frames @ 30fps) Rain-Soaked Neon Street Test — Oddball v2.4.0!
// Dual-layer body+face card export, true neck-joint pivot (NECK_OVERLAP=0.28*ry),
// zero-slip 0.40*LL walk stride, react() anticipation/land/settle, say() jaw delta,
// lookAt() w/ eye->head stagger, snap/shock-only blink suppression!
import { FPS, M, clamp, lerp, camFromKeys, idle, blinkAt, hop, walk, react, say, lookAt, pointAt, staggerCurve, q, qStep } from './motion.js';

export { FPS };
export const TOTAL = 150;
export const XF = 0;
export const SHOTS = [{ id: 'neon_street', a: 0, b: 149, set: 'neon_street' }];
export const shotAt = () => SHOTS[0];

const SIGN_OPEN_POS = [0.98, 2.86, -4.25];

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
  return { focus: Math.max(1.5, Math.hypot(dx, dy, dz)), cinf: 2.0 };
};

const makeActor = (T, who, x, y, z, s, opts) => {
  const bodyOpts = {
    pose: opts.pose || 'stand',
    stance: opts.stance || 'upright',
    L: opts.L || 'hang',
    R: opts.R || 'hang',
    propL: opts.propL || null,
    propR: opts.propR || null,
    headTilt: clamp(q(opts.headTilt || 0, 1), -12, 12),
    walk: opts.walk == null ? null : q(opts.walk, 2),
    squash: clamp(q(opts.squash || 0, 2), -0.06, 0.12),
  };
  for (const k of ['L', 'R']) {
    if (bodyOpts[k] && typeof bodyOpts[k] === 'object') {
      bodyOpts[k] = { a: bodyOpts[k].a, b: bodyOpts[k].b, t: qStep(bodyOpts[k].t, 0.125) };
    }
  }
  const faceOpts = {
    expr: opts.expr || 'neutral',
    brows: opts.brows || null,
    look: q(opts.look || 0, 2),
    lookY: q(opts.lookY || 0, 2),
    sweatPhase: opts.sweatPhase ? 1 : 0,
    blink: opts.blink ? 1 : 0,
    talk: qStep(opts.talk || 0, 0.25),
    headTilt: bodyOpts.headTilt,
    squash: bodyOpts.squash,
    stance: bodyOpts.stance,
    pose: bodyOpts.pose,
  };
  const fullOpts = { ...bodyOpts, ...faceOpts };
  return {
    bodyKey: JSON.stringify([who, 'body', bodyOpts]),
    faceKey: JSON.stringify([who, 'face', faceOpts]),
    who, x, y, z, s,
    drawBody: ({ g }) => T.drawCastLayer(g, who, 300, 975, 1.0, fullOpts, 'body'),
    drawFace: ({ g }) => T.drawCastLayer(g, who, 300, 975, 1.0, fullOpts, 'face'),
  };
};

export const actorsAt = (f, T) => {
  const t = f / FPS;
  const out = [];

  // 1. HERO SAM: zero-slip walk (0.266 m/cycle!), staggered confused -> react() shock -> awe!
  const wkS = walk(t, 0, 0.16, 255);
  const samX = lerp(-0.26, 0.04, clamp(wkS.dist / 0.30, 0, 1));
  const idS = idle(t, 1, 1.75);
  const sReact = react(t, 1.92, { tilt: -5, strength: 0.9 });
  const samShock = sReact.active && t < 3.15;
  const samLook = t >= 1.90
    ? lookAt([samX, 0, -1.45], SIGN_OPEN_POS, { charH: 1.75 })
    : { look: t < 0.9 ? 0 : -0.35, lookY: 0, headTilt: 0 };
  const sEyeT = staggerCurve(t, 1.90, 'eyes');
  const sHeadT = staggerCurve(t, 1.90, 'head');
  const sArmT = staggerCurve(t, 1.90, 'arm');
  out.push(makeActor(T, 'sam', samX, t < 1.90 ? idS.bob * 0.5 : idS.bob, -1.45, 0.96, {
    expr: samShock ? 'shock' : t >= 3.15 ? 'awe' : t < 1.35 ? 'grin' : 'confused',
    L: samShock ? { a: 'hip', b: pointAt([samX, 0, -1.45], SIGN_OPEN_POS), t: sArmT } : 'hip',
    R: 'holdUp',
    propR: 'umbrella',
    look: lerp(0, samLook.look, sEyeT),
    lookY: lerp(0, samLook.lookY, sEyeT),
    headTilt: idS.headTilt + samLook.headTilt * sHeadT + sReact.tilt * 0.4,
    walk: t < 1.90 ? wkS.phase : null,
    squash: sReact.squash,
    blink: blinkAt(t, 1, { suppress: samShock || Math.abs(t - 2.01) < 0.07 }) > 0.5,
  }));

  // 2. MIA: staggered +6f laugh w/ say() jaw delta (preserves laugh eyes & native mouth!)
  const idM = idle(t, 2, 1.65);
  const mReact = react(t, 2.15, { tilt: 4, strength: 0.7 });
  const miaLook = t >= 2.15
    ? lookAt([-0.84, 0, -1.08], [samX, 1.3, -1.45], { charH: 1.65 })
    : { look: 0.65, lookY: 0, headTilt: 0 };
  out.push(makeActor(T, 'mia', -0.84, idM.bob, -1.08, 0.90, {
    expr: mReact.active ? 'laugh' : 'smile',
    L: t >= 0.65 ? { a: 'wave', b: 'up', t: 0.5 + 0.5 * Math.sin((t - 0.65) * 6.5) } : 'hang',
    R: 'hold',
    propR: 'noodleCup',
    look: miaLook.look,
    lookY: miaLook.lookY,
    headTilt: idM.headTilt + miaLook.headTilt * 0.5 + mReact.tilt * 0.4,
    talk: say(t, [[2.22, 3.35]], 12.0),
    squash: mReact.squash,
    blink: blinkAt(t, 2, { suppress: Math.abs(t - 2.24) < 0.07 }) > 0.5,
  }));

  // 3. LEO: kid, anticipation squash + 8% jump + spring settle at t=2.03s!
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
    blink: blinkAt(t, 3, { suppress: t >= 2.00 && t <= 2.65 }) > 0.5,
  }));

  return out;
};
