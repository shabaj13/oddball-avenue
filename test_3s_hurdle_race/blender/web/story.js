// 3-second (90 frames @ 30fps) Realistic Stadium Hurdle Race!
// 3 runners race straight toward the leading camera:
//   - Hurdle Row 1 @ z=-2.65 (bar 0.62m), Hurdle Row 2 @ z=-0.15 (bar 0.62m), FINISH tape @ z=+1.75
//   - Sam (Lane 2, hero): clean leaps over H1 & H2 -> snaps FINISH tape -> victory thumbs-up!
//   - Mia (Lane 1): smooth technical leaps -> awe -> laughing finish!
//   - Leo (Lane 3, kid): clears H1 -> CLIPS H2 (3D hurdle topples + dust puff!) -> wince -> wink!
import { FPS, M, clamp, lerp, camFromKeys, idle, blinkAt, walk, react, lookAt, q, qStep } from './motion.js';

export { FPS };
export const TOTAL = 90;
export const XF = 0;
export const SHOTS = [{ id: 'stadium_track', a: 0, b: 89, set: 'stadium_track' }];
export const shotAt = () => SHOTS[0];

const leapArc = (t, t0, t1, peak) => {
  if (t <= t0 || t >= t1) return { y: 0, squash: 0, air: false };
  const u = (t - t0) / (t1 - t0);
  const y = peak * Math.sin(u * Math.PI);
  const squash = u < 0.14 ? 0.08 * (1 - u / 0.14) : u > 0.86 ? 0.09 * ((u - 0.86) / 0.14) : -0.05 * Math.sin(u * Math.PI);
  return { y, squash: clamp(squash, -0.06, 0.12), air: true };
};

// Dynamic leading camera racing straight backwards ahead of the sprinters!
// Gives awesome parallax, dramatic hurdle height, and clear view of stadium + signs!
const CAM_KEYS = [
  { f: 0,  pos: [-0.68, 1.54, 1.45], look: [0.00, 1.12, -5.20], fov: 58, roll: -1.4 },
  { f: 30, pos: [ 0.48, 1.28, 2.85], look: [0.00, 1.22, -3.20], fov: 57, roll:  1.3, ease: 'easeOut' },
  { f: 60, pos: [-0.42, 1.34, 4.95], look: [0.04, 1.20, -1.10], fov: 56, roll: -1.4, ease: 'smooth' },
  { f: 89, pos: [ 0.14, 1.48, 6.85], look: [0.00, 1.20,  0.40], fov: 55, roll:  0.8, ease: 'smooth' },
];

export const camAt = (f) => {
  const c = camFromKeys(CAM_KEYS, f, { creep: 0.0006, kicks: [{ f: 60, a: 0.012 }, { f: 81, a: 0.010 }] });
  c.look = [
    c.look[0] + 0.010 * Math.sin(f * 0.16),
    c.look[1] + 0.008 * Math.cos(f * 0.18),
    c.look[2],
  ];
  return c;
};

export const dofAt = (f) => {
  const c = camAt(f);
  const dx = c.pos[0] - c.look[0], dy = c.pos[1] - c.look[1], dz = c.pos[2] - c.look[2];
  return { focus: Math.max(2.0, Math.hypot(dx, dy, dz) * 0.85), cinf: 1.6 };
};

const makeActor = (T, who, x, y, z, s, opts) => {
  const bodyOpts = {
    pose: opts.pose || 'stand',
    stance: opts.stance || 'upright',
    L: opts.L || 'hang',
    R: opts.R || 'hang',
    propL: opts.propL || null,
    propR: opts.propR || null,
    headTilt: clamp(Math.round((opts.headTilt || 0) * 2) / 2, -12, 12),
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

  // 1. SAM (Lane 2, x=0.00 — HERO): explosive sprint -> leap H1 -> glance Leo -> leap H2 -> break FINISH tape!
  const samZ = lerp(-4.80, 2.25, t / 2.97);
  const sH1 = leapArc(t, 0.62, 1.20, 0.78);
  const sH2 = leapArc(t, 1.72, 2.30, 0.82);
  const sY = Math.max(sH1.y, sH2.y);
  const sAir = sH1.air || sH2.air;
  const sWin = t >= 2.66;
  const sPump = Math.sin(t * 18.0) * 0.5 + 0.5;
  const sLook = sWin ? { look: 0, lookY: 0, headTilt: 0 }
    : (t >= 1.95 && t <= 2.35) ? lookAt([0, sY, samZ], [1.18, 0.7, -0.15])
    : { look: 0, lookY: sAir ? -0.25 : 0.10, headTilt: 0 };
  out.push(makeActor(T, 'sam', 0.00, sY, samZ, 0.96, {
    expr: sWin ? 'smugsmile' : sH2.air ? 'beam' : (t >= 1.98 && t < 2.22) ? 'shock' : sH1.air ? 'grin' : 'determined',
    L: sWin ? 'up' : sAir ? 'up' : { a: 'wave', b: 'point', t: sPump },
    R: sWin ? 'thumb' : sAir ? 'wave' : { a: 'point', b: 'wave', t: 1 - sPump },
    look: sLook.look,
    lookY: sLook.lookY,
    headTilt: sLook.headTilt + (sAir ? 4 : Math.sin(t * 11) * 2),
    walk: sAir ? null : (t * 2.8) % 1,
    squash: sH1.air ? sH1.squash : sH2.air ? sH2.squash : (sWin ? react(t, 2.68, { tilt: 2, strength: 0.7 }).squash : 0),
    blink: blinkAt(t, 1, { suppress: sAir || (t >= 1.95 && t <= 2.25) }) > 0.5,
  }));

  // 2. MIA (Lane 1, x=-1.18 — strong rival): clean leaps, awe as Sam passes, laughing finish!
  const miaZ = lerp(-4.58, 1.94, t / 2.97);
  const mH1 = leapArc(t, 0.56, 1.14, 0.74);
  const mH2 = leapArc(t, 1.74, 2.32, 0.74);
  const mY = Math.max(mH1.y, mH2.y);
  const mAir = mH1.air || mH2.air;
  const mPump = Math.sin(t * 17.5 + 1.1) * 0.5 + 0.5;
  out.push(makeActor(T, 'mia', -1.12, mY, miaZ, 0.90, {
    expr: t >= 2.62 ? 'laugh' : (t >= 2.15 && t < 2.62) ? 'awe' : mAir ? 'grin' : 'determined',
    L: t >= 2.62 ? 'wave' : mAir ? 'wave' : { a: 'hip', b: 'wave', t: mPump },
    R: t >= 2.62 ? 'up' : mAir ? 'up' : { a: 'wave', b: 'hip', t: 1 - mPump },
    look: t >= 2.15 ? 0.55 : 0.0,
    lookY: mAir ? -0.2 : 0.0,
    headTilt: Math.sin(t * 10 + 1) * 2.5,
    walk: mAir ? null : (t * 2.7 + 0.35) % 1,
    squash: mH1.air ? mH1.squash : mH2.air ? mH2.squash : 0,
    blink: blinkAt(t, 2, { suppress: mAir }) > 0.5,
  }));

  // 3. LEO (Lane 3, x=+1.18 — comic kid underdog): clears H1 -> CLIPS H2 @ t=2.00s! -> wince -> wink!
  const leoZ = lerp(-4.95, 1.18, Math.pow(t / 2.97, 0.95));
  const lH1 = leapArc(t, 0.70, 1.28, 0.72);
  const lClip = leapArc(t, 1.78, 2.24, 0.36); // too low -> CLIPS Hurdle 2 @ z=-0.15!
  const lY = Math.max(lH1.y, lClip.y);
  const lAir = lH1.air || lClip.air;
  const lStumble = t >= 1.98 && t <= 2.48;
  const lPump = Math.sin(t * 20.0 + 0.4) * 0.5 + 0.5;
  out.push(makeActor(T, 'leo', 1.12, lY, leoZ, 0.86, {
    expr: t >= 2.55 ? 'wink' : lStumble ? (t < 2.24 ? 'wince' : 'shock') : lH1.air ? 'beam' : 'grin',
    L: t >= 2.55 ? 'thumb' : lStumble ? 'up' : lAir ? 'up' : { a: 'wave', b: 'point', t: lPump },
    R: lStumble ? 'wave' : lAir ? 'wave' : { a: 'point', b: 'wave', t: 1 - lPump },
    look: lStumble ? -0.45 : 0.0,
    lookY: lStumble ? 0.45 : 0.0,
    headTilt: lStumble ? -11 : Math.sin(t * 14) * 3,
    sweatPhase: lStumble ? (f % 4 < 2 ? 1 : 0) : 0,
    walk: lAir ? null : (t * 3.1 + 0.15) % 1,
    squash: lStumble ? 0.11 : lH1.air ? lH1.squash : 0,
    blink: blinkAt(t, 3, { suppress: lStumble || lAir }) > 0.5,
  }));

  return out;
};
