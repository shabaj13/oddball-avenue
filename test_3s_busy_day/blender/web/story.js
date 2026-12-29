// 3-second (90 frames @ 30fps) "Busy Day Outside the Realistic Bakery Café"
// Non-stop overlapping character actions: walk -> wave -> envelope raise -> confused chin ->
// determined pointAt(BAKERY) -> Leo anticipation crouch + 8% hop + spring land ->
// Sam shock + Mia jaw-open laugh -> Sam awe -> smugsmile thumbs-up to camera!
import { FPS, M, clamp, lerp, camFromKeys, idle, blinkAt, hop, walk, react, say, lookAt, pointAt, staggerCurve, q, qStep } from './motion.js';

export { FPS };
export const TOTAL = 90;
export const XF = 0;
export const SHOTS = [{ id: 'bakery_plaza', a: 0, b: 89, set: 'bakery_plaza' }];
export const shotAt = () => SHOTS[0];

const BAKERY_SIGN = [-0.95, 2.75, -3.55];
const COFFEE_SIGN = [ 1.15, 2.65, -3.65];

// Dynamic sweeping daylight camera (all 3 characters + café set + readable signs stay framed!)
const CAM_KEYS = [
  { f: 0,  pos: [-0.72, 1.44, 5.85], look: [0.02, 1.32, -2.10], fov: 54, roll: -1.4 },
  { f: 30, pos: [-0.12, 1.36, 4.95], look: [0.00, 1.34, -2.15], fov: 53, roll:  1.0, ease: 'easeOut' },
  { f: 62, pos: [ 0.56, 1.42, 5.15], look: [0.02, 1.36, -2.15], fov: 53, roll:  1.4, ease: 'smooth' },
  { f: 89, pos: [ 0.02, 1.38, 5.35], look: [0.00, 1.34, -2.20], fov: 53, roll: -0.5, ease: 'smooth' },
];

export const camAt = (f) => {
  const c = camFromKeys(CAM_KEYS, f, { creep: 0.0006, kicks: [{ f: 42, a: 0.009 }] });
  c.look = [
    c.look[0] + 0.010 * Math.sin(f * 0.14),
    c.look[1] + 0.008 * Math.cos(f * 0.17),
    c.look[2],
  ];
  return c;
};

export const dofAt = (f) => {
  const c = camAt(f);
  const dx = c.pos[0] - c.look[0], dy = c.pos[1] - c.look[1], dz = c.pos[2] - c.look[2];
  return { focus: Math.max(1.5, Math.hypot(dx, dy, dz)), cinf: 1.8 };
};

const makeActor = (T, who, x, y, z, s, opts) => {
  const bodyOpts = {
    pose: opts.pose || 'stand',
    stance: opts.stance || 'upright',
    L: opts.L || 'hang',
    R: opts.R || 'hang',
    propL: opts.propL || null,
    propR: opts.propR || null,
    headTilt: clamp(Math.round((opts.headTilt || 0) * 2) / 2, -12, 12), // 0.5° step boosts body cache!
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
  const t = f / FPS; // 0.00 .. 2.97 s
  const out = [];

  // 1. HERO SAM: packed 5-beat arc!
  //    0.00–0.65: brisk walk w/ envelope + happy wave
  //    0.65–1.20: stops, chin check + confused look up at BAKERY
  //    1.20–1.75: determined + pointAt(BAKERY) + react overshoot
  //    1.75–2.30: shock when Leo bounces into frame!
  //    2.30–3.00: smugsmile + thumbs-up straight to camera (payoff!)
  const wkS = walk(t, 0, 0.32, 255);
  const samX = lerp(-0.22, 0.04, clamp(wkS.dist / 0.22, 0, 1));
  const idS = idle(t, 1, 1.75);
  const rPoint = react(t, 1.18, { tilt: -4, strength: 0.75 });
  const rShock = react(t, 1.74, { tilt: -7, strength: 1.0 });
  const rPayoff = react(t, 2.30, { tilt: 3, strength: 0.8 });

  let sExpr = 'grin', sL = { a: 'wave', b: 'up', t: 0.5 + 0.5 * Math.sin(t * 9.0) }, sR = 'hold', sLook = lookAt([samX, 0, -1.35], [0.5, 1.3, 4.0], { charH: 1.75 }), sSquash = 0, sTilt = idS.headTilt;
  if (t >= 0.65 && t < 1.20) {
    sExpr = 'confused';
    sL = 'chin';
    sR = 'holdUp';
    sLook = lookAt([samX, 0, -1.35], BAKERY_SIGN, { charH: 1.75 });
    sTilt += sLook.headTilt * staggerCurve(t, 0.65, 'head');
  } else if (t >= 1.20 && t < 1.75) {
    sExpr = 'determined';
    sL = { a: 'hip', b: pointAt([samX, 0, -1.35], BAKERY_SIGN), t: staggerCurve(t, 1.18, 'arm') };
    sR = 'holdUp';
    sLook = lookAt([samX, 0, -1.35], BAKERY_SIGN, { charH: 1.75 });
    sSquash = rPoint.squash;
    sTilt += rPoint.tilt;
  } else if (t >= 1.75 && t < 2.30) {
    sExpr = 'shock';
    sL = 'up';
    sR = 'holdUp';
    sLook = lookAt([samX, 0, -1.35], [0.84, 1.35, -1.42], { charH: 1.75 });
    sSquash = rShock.squash;
    sTilt += rShock.tilt;
  } else if (t >= 2.30) {
    sExpr = t < 2.52 ? 'awe' : 'smugsmile';
    sL = 'thumb';
    sR = 'hold';
    sLook = { look: 0, lookY: 0, headTilt: 0 }; // payoff direct-to-camera beat!
    sSquash = rPayoff.squash;
    sTilt += rPayoff.tilt;
  }

  out.push(makeActor(T, 'sam', samX, idS.bob, -1.35, 0.96, {
    expr: sExpr,
    L: sL,
    R: sR,
    propR: 'envelope',
    look: sLook.look,
    lookY: sLook.lookY,
    headTilt: sTilt,
    walk: t < 0.66 ? wkS.phase : null,
    squash: sSquash,
    talk: say(t, [[1.22, 1.68], [2.36, 2.86]], 13.0),
    blink: blinkAt(t, 1, { suppress: (t >= 1.70 && t <= 2.32) }) > 0.5,
  }));

  // 2. MIA (foreground-left energetic reactor with steaming coffee mug!):
  //    waves mug -> looks at Sam -> bursts into laughing jaw-open talk -> mug toast!
  const idM = idle(t, 2, 1.65);
  const mReact = react(t, 1.82, { tilt: 5, strength: 0.75 });
  const miaWave = t < 1.15 || t >= 2.35;
  const miaLook = t >= 0.75 && t < 2.35
    ? lookAt([-0.86, 0, -1.06], [samX, 1.32, -1.35], { charH: 1.65 })
    : { look: 0.25, lookY: 0, headTilt: 0 };
  out.push(makeActor(T, 'mia', -0.94, idM.bob, -1.08, 0.88, {
    expr: t >= 1.80 && t < 2.38 ? 'laugh' : t >= 2.38 ? 'beam' : t >= 0.75 ? 'smirk' : 'smile',
    L: miaWave ? { a: 'wave', b: 'up', t: 0.5 + 0.5 * Math.sin(t * 7.8) } : 'hip',
    R: t >= 2.30 ? 'holdUp' : 'hold',
    propR: 'coffeeMug',
    look: miaLook.look,
    lookY: miaLook.lookY,
    headTilt: idM.headTilt + miaLook.headTilt * 0.6 + (t >= 1.80 ? mReact.tilt * 0.5 : 0),
    squash: t >= 1.80 ? mReact.squash : 0,
    talk: say(t, [[1.82, 2.34]], 12.5),
    blink: blinkAt(t, 2, { suppress: t >= 1.78 && t <= 1.92 }) > 0.5,
  }));

  // 3. LEO (kid, right side — non-stop excitement!):
  //    wave -> point at COFFEE -> anticipation crouch + 8% hop + spring land -> wink thumbs-up!
  const idL = idle(t, 3, 1.35);
  const lHop = hop(t, 1.24, 1.35, 0.44);
  const leoLook = t < 1.20
    ? lookAt([0.84, 0, -1.42], [samX, 1.25, -1.35], { charH: 1.35 })
    : t < 2.25
    ? lookAt([0.84, 0, -1.42], COFFEE_SIGN, { charH: 1.35 })
    : { look: -0.15, lookY: 0, headTilt: 0 };
  out.push(makeActor(T, 'leo', 0.84, idL.bob + lHop.y, -1.42, 0.88, {
    expr: t >= 2.35 ? 'wink' : t >= 1.28 ? 'beam' : t >= 0.65 ? 'awe' : 'grin',
    L: t >= 2.30 ? 'thumb' : t >= 1.28 ? 'point' : 'wave',
    R: t >= 1.28 && t < 2.30 ? 'up' : 'hip',
    look: leoLook.look,
    lookY: leoLook.lookY,
    headTilt: idL.headTilt + leoLook.headTilt * 0.7,
    squash: lHop.squash,
    blink: blinkAt(t, 3, { suppress: t >= 1.20 && t <= 1.90 }) > 0.5,
  }));

  return out;
};
