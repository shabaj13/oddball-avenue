// StyleRicksClipskit + Blender EEVEE timeline for "The Man Who Stole the Mona Lisa" (1911)
// Locked to the exact approved Ep7 voice.wav (40.98s = 1230 frames @ 30fps).
// Rules honored:
//   - Rule 21: 3+ characters on screen in >= 25% of frames (4 lively extras: lady, gent, gendarme, student)
//   - Rule 23/24: word-by-word acting, blinking, eye darts, real story actions + reactors
//   - Rule 28/29: ONE continuous camera flight inside the Louvre, <= 2 hard cuts (closet in/out), new composition <= 2.2s, roll ±1.5–2.6°
//   - Rule 32/51: every camera key strictly inside walls/ceiling, never hat-only or feet-only
//   - Rule 48b: NO motion quantised coarser than 0.02

import { M, clamp, lerp, lerp3, ramp, camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const FPS = 30;
export const TOTAL = 1230;
export const XF = 0; // moving glides instead of crossfade blur inside Louvre

// Louvre x=0 (walls x:-5.5..12.5, z:-3.0..6.0, y:0..4.2), Closet x=60 (walls x:57.6..62.4, z:-2.0..4.6, y:0..3.4)
export const SHOTS = [
  { id: 'louvre_act1', a: 0,    b: 985,  set: 'louvre' }, // continuous flight across Salon Carré -> Richie -> Exit Door -> Jack -> Richie Panic!
  { id: 'closet_act2', a: 986,  b: 1102, set: 'closet' }, // Hard cut #1: 2 years in the closet!
  { id: 'louvre_out',  a: 1103, b: 1229, set: 'louvre' }, // Hard cut #2: Jack + tourists snapping empty wall!
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// Exact speaking envelopes derived from approved voice.wav / timeline.ts
const SPEAK = {
  jack:     [[0.22, 6.32], [24.51, 28.29], [36.90, 39.94]],
  vincenzo: [[6.78, 11.20], [17.11, 20.33], [33.02, 36.24]],
  richie:   [[12.04, 16.60], [29.04, 32.26]],
  timmy:    [[20.85, 23.61]],
};
const talkAt = (who, f) => {
  const t = f / FPS;
  const list = SPEAK[who] || [];
  for (const [a, b] of list) {
    if (t >= a && t <= b) return 0.5 + 0.5 * Math.sin(f * 0.72 + who.length);
  }
  return 0;
};

// ---------------- Continuous Camera Flight (Rule 28, 29, 31, 51) ----------------
// Alternating wide <-> close <-> angled 3/4 every ~1.7–1.9s inside Louvre (zero cuts across acts 1–5!).
// Snappy 0.30s eased arrival -> gentle continuous push/roll drift so the camera NEVER parks.
const LOUVRE_KEYS = [
  // HOOK (f0–f90): Frame 0 already mid-action scrubbing frame + fast sweep in!
  { f: 0,    pos: [-0.95, 1.62, 3.85], look: [0.05, 1.38, -2.00], fov: 50, roll: -2.2 },
  { f: 24,   pos: [ 0.10, 1.48, 1.65], look: [0.16, 1.32, -1.90], fov: 49, roll:  1.4, ease: 'easeOut' },
  { f: 68,   pos: [ 0.42, 1.44, 1.92], look: [0.18, 1.30, -1.90], fov: 48, roll:  2.1 },
  // "zero guns, zero lasers" — wide right showing ladder, tourists & gallery depth
  { f: 84,   pos: [ 1.38, 1.68, 4.18], look: [0.08, 1.36, -1.92], fov: 52, roll: -1.8, ease: 'smooth' },
  { f: 132,  pos: [ 0.88, 1.56, 3.68], look: [0.12, 1.34, -1.92], fov: 50, roll: -1.1 },
  // "$10 apron" — tight angled left close-up
  { f: 148,  pos: [-0.42, 1.34, 1.58], look: [0.22, 1.24, -1.86], fov: 47, roll:  1.9, ease: 'smooth' },
  { f: 192,  pos: [-0.14, 1.38, 1.88], look: [0.24, 1.26, -1.86], fov: 48, roll:  2.3 },
  // "Step one: look bored" — wide left showing full Salon Carré + extras reacting
  { f: 206,  pos: [-1.25, 1.68, 4.35], look: [0.10, 1.38, -1.95], fov: 52, roll: -2.0, ease: 'smooth' },
  { f: 254,  pos: [-0.68, 1.54, 3.68], look: [0.18, 1.34, -1.92], fov: 50, roll: -1.2 },
  // "Step two: unhook it" — punch in close on unhook + frame pegs
  { f: 268,  pos: [ 0.22, 1.46, 1.72], look: [0.24, 1.34, -1.95], fov: 48, roll:  1.7, ease: 'smooth' },
  { f: 312,  pos: [ 0.48, 1.44, 2.04], look: [0.22, 1.32, -1.92], fov: 48, roll:  2.2 },
  // "dentist poster" — pull back wide, then glide smoothly across gallery to Richie!
  { f: 326,  pos: [ 1.28, 1.64, 4.02], look: [0.18, 1.34, -1.92], fov: 52, roll: -1.5, ease: 'smooth' },
  { f: 344,  pos: [ 1.95, 1.60, 3.92], look: [1.80, 1.34, -1.50], fov: 52, roll: -2.1 },
  // ACT 2: Richie "Relax, museum security is state-of-the-art" + sneaking Vincenzo + sleeping gendarme
  { f: 360,  pos: [ 3.45, 1.48, 3.22], look: [3.85, 1.34, -1.25], fov: 48, roll:  1.6, ease: 'smooth' },
  { f: 404,  pos: [ 4.18, 1.44, 3.72], look: [4.08, 1.32, -1.25], fov: 49, roll:  2.2 },
  // Wide left sweep showing full trio (Richie + Vincenzo bulge + gendarme)
  { f: 418,  pos: [ 2.72, 1.66, 4.68], look: [4.35, 1.34, -1.40], fov: 52, roll: -1.9, ease: 'smooth' },
  { f: 462,  pos: [ 3.95, 1.56, 4.32], look: [4.52, 1.34, -1.42], fov: 51, roll: -1.1 },
  // Angled right close-up ("Nobody gets past us")
  { f: 476,  pos: [ 5.55, 1.46, 3.18], look: [4.30, 1.32, -1.35], fov: 49, roll:  1.8, ease: 'smooth' },
  { f: 496,  pos: [ 5.95, 1.48, 3.35], look: [5.25, 1.32, -1.40], fov: 50, roll:  2.3 },
  // Smooth continuous glide across gallery to Exit Door!
  { f: 514,  pos: [ 7.55, 1.50, 3.05], look: [8.05, 1.34, -1.45], fov: 49, roll: -1.7, ease: 'smooth' },
  // ACT 3: Exit door locked rattle
  { f: 556,  pos: [ 7.42, 1.38, 1.85], look: [7.96, 1.28, -1.38], fov: 47, roll:  1.8, ease: 'smooth' },
  { f: 598,  pos: [ 7.72, 1.42, 2.25], look: [8.00, 1.30, -1.38], fov: 48, roll:  2.2 },
  // Pull back wide right for Timmy's entrance & key unlock ("Oh! Bet! Gotchu, fam!")
  { f: 616,  pos: [ 8.95, 1.64, 4.22], look: [8.55, 1.34, -1.42], fov: 52, roll: -2.0, ease: 'smooth' },
  { f: 656,  pos: [ 8.42, 1.48, 3.45], look: [8.52, 1.34, -1.45], fov: 49, roll:  1.3 },
  // Snappy push-pull revealing bright sunlit 1911 Paris street!
  { f: 672,  pos: [ 7.98, 1.52, 4.46], look: [8.58, 1.36, -1.65], fov: 52, roll: -1.6, ease: 'smooth' },
  { f: 714,  pos: [ 8.92, 1.44, 3.85], look: [8.60, 1.34, -1.55], fov: 50, roll:  1.6 },
  // Smooth continuous return glide left across entire Louvre back to Jack & "BRB — PHOTOS?"!
  { f: 734,  pos: [-0.28, 1.56, 3.55], look: [0.05, 1.38, -1.55], fov: 50, roll: -1.8, ease: 'smooth' },
  // ACT 4: Deadpan Jack + student taking photo of empty frame
  { f: 778,  pos: [ 0.34, 1.42, 2.65], look: [0.02, 1.36, -1.48], fov: 48, roll:  1.5 },
  { f: 794,  pos: [-0.36, 1.38, 1.62], look: [-0.08, 1.34, -1.45], fov: 46, roll: -1.9, ease: 'smooth' },
  { f: 836,  pos: [ 0.14, 1.42, 1.98], look: [-0.04, 1.34, -1.45], fov: 48, roll:  1.8 },
  { f: 852,  pos: [-1.18, 1.64, 4.22], look: [0.06, 1.38, -1.58], fov: 52, roll: -2.1, ease: 'smooth' },
  // Smooth lateral glide to Richie Panic!
  { f: 870,  pos: [ 3.72, 1.54, 3.45], look: [3.80, 1.36, -1.10], fov: 50, roll:  1.6, ease: 'smooth' },
  // ACT 5: Richie Panic ("WHERE IS THE MOST FAMOUS PAINTING ON EARTH?!")
  { f: 912,  pos: [ 3.12, 1.42, 2.95], look: [3.80, 1.36, -1.10], fov: 48, roll: -2.2 },
  { f: 928,  pos: [ 4.12, 1.36, 1.95], look: [3.80, 1.36, -1.10], fov: 46, roll:  2.4, ease: 'smooth' },
  { f: 960,  pos: [ 3.48, 1.40, 2.42], look: [3.80, 1.36, -1.10], fov: 48, roll: -1.6 },
  { f: 985,  pos: [ 4.45, 1.64, 4.12], look: [3.80, 1.38, -1.10], fov: 52, roll:  1.9, ease: 'smooth' },
];

const CLOSET_KEYS = [
  { f: 986,  pos: [60.62, 1.42, 3.12], look: [60.05, 1.18, -0.85], fov: 50, roll: -2.1 },
  { f: 1028, pos: [60.22, 1.34, 2.62], look: [59.98, 1.16, -0.82], fov: 48, roll:  1.6 },
  { f: 1042, pos: [59.42, 1.24, 1.65], look: [60.00, 1.16, -0.78], fov: 46, roll: -1.8, ease: 'smooth' },
  { f: 1076, pos: [59.86, 1.28, 2.15], look: [60.02, 1.16, -0.80], fov: 48, roll:  2.1 },
  { f: 1090, pos: [60.72, 1.46, 3.25], look: [60.08, 1.20, -0.85], fov: 51, roll: -1.9, ease: 'smooth' },
  { f: 1102, pos: [60.48, 1.42, 3.00], look: [60.05, 1.18, -0.85], fov: 50, roll:  1.2 },
];

const OUTRO_KEYS = [
  { f: 1103, pos: [-0.95, 1.56, 4.15], look: [0.05, 1.36, -1.45], fov: 52, roll: -1.9 },
  { f: 1144, pos: [ 0.72, 1.42, 3.12], look: [0.12, 1.34, -1.42], fov: 49, roll:  1.7, ease: 'smooth' },
  { f: 1168, pos: [-0.62, 1.48, 3.85], look: [0.04, 1.36, -1.45], fov: 51, roll: -2.0, ease: 'smooth' },
  { f: 1196, pos: [ 0.56, 1.38, 2.85], look: [0.02, 1.36, -1.42], fov: 48, roll:  1.9, ease: 'smooth' },
  { f: 1229, pos: [-0.28, 1.46, 3.55], look: [0.05, 1.36, -1.45], fov: 50, roll: -1.5, ease: 'smooth' },
];

const KICKS = [
  { f: 290, a: 0.018 }, // frame unhook pop
  { f: 635, a: 0.015 }, // exit door key snap
  { f: 874, a: 0.026 }, // Richie panic jump land
  { f: 916, a: 0.022 }, // Richie "WHERE" scream
  { f: 1143, a: 0.014 }, // tourist flash #1
  { f: 1169, a: 0.014 }, // tourist flash #2
  { f: 1195, a: 0.016 }, // tourist flash #3
];

export const camAt = (f, sid) => {
  const keys = sid === 'closet_act2' ? CLOSET_KEYS : sid === 'louvre_out' ? OUTRO_KEYS : LOUVRE_KEYS;
  const c = camFromKeys(keys, f, { creep: 0.0008, kicks: KICKS });
  // Subtle alive handheld drift (Rule 28)
  c.look = [
    c.look[0] + 0.018 * Math.sin(f * 0.09),
    c.look[1] + 0.012 * Math.cos(f * 0.13),
    c.look[2],
  ];
  c.roll = (c.roll || 0) + 0.35 * Math.sin(f * 0.06);
  return c;
};

export const dofAt = (f, sid) => {
  const c = camAt(f, sid);
  const dx = c.pos[0] - c.look[0], dy = c.pos[1] - c.look[1], dz = c.pos[2] - c.look[2];
  return { focus: Math.max(1.2, Math.hypot(dx, dy, dz)), cinf: 6 };
};

// ---------------- Actor Placement & Word-Locked Acting (Rule 21, 23, 24, 48b) ----------------
// Card key is quantized at 0.02 (never coarser!) so motion stays silky smooth with fast card reuse.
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
    noGlasses: opts.noGlasses ? 1 : 0,
  };
  // Quantize blend objects finely to 0.02 (Rule 48b!)
  for (const k of ['L', 'R']) {
    if (o[k] && typeof o[k] === 'object') o[k] = { a: o[k].a, b: o[k].b, t: q(o[k].t, 2) };
  }
  const key = JSON.stringify([who, o]);
  return {
    key,
    x,
    y,
    z,
    s,
    draw: ({ g }) => T.drawCast(g, who, 300, 975, 1.0, o),
  };
};

export const actorsAt = (f, T, sid) => {
  const out = [];
  const t = f / FPS;

  if (sid === 'louvre_act1') {
    const isStolen = f >= 290;

    // 1. VINCENZO (Salon Carré hook & unhook, 0..356)
    if (f < 356) {
      const hook = f < 88;
      const hookPh = Math.sin(f * 0.45 + 1.15);
      const stepIn = M.smooth(ramp(f, 88, 120));
      const vx = lerp(0.18, 0.30, stepIn);
      const expr = hook ? (hookPh > 0.2 ? 'sly' : 'smirk')
        : f < 150 ? 'think'
        : f < 200 ? 'grin'
        : f < 252 ? 'bored'
        : f < 272 ? 'sly'
        : isStolen ? 'smugsmile' : 'grin';
      const L = hook ? { a: 'wave', b: 'up', t: 0.5 + 0.5 * hookPh }
        : f < 150 ? 'chin'
        : f < 200 ? 'hip'
        : f < 252 ? 'hang'
        : f < 290 ? { a: 'hang', b: 'up', t: M.smooth(ramp(f, 266, 286)) }
        : 'hip';
      const R = hook ? { a: 'holdUp', b: 'wave', t: 0.5 - 0.5 * hookPh }
        : f < 200 ? 'thumb'
        : f < 252 ? 'hip'
        : f < 290 ? { a: 'hang', b: 'up', t: M.smooth(ramp(f, 266, 286)) }
        : 'holdUp';
      const id = idle(f, 1);
      const bob = hook ? 0.025 * Math.abs(hookPh) : id.bob;
      out.push(makeActor(T, 'vincenzo', vx, bob, -1.92, 1.0, {
        expr, L, R,
        look: f < 90 ? 0 : f < 126 ? -0.65 : f < 150 ? 0.65 : f < 270 ? Math.sin(f * 0.22) * 0.7 : 0,
        headTilt: id.headTilt + (hook ? hookPh * 4.5 : 0),
        blink: blinkAt(f, 1) > 0.5,
        talk: talkAt('vincenzo', f),
        propR: isStolen ? 'painting' : null,
        squash: f >= 288 && f <= 298 ? -0.06 * Math.sin((f - 288) / 10 * Math.PI) : 0,
      }));
    }

    // 2. MUSEUM EXTRAS in Act 1 (Rule 21: 3+ characters on screen!)
    // Lady admiring art left-midground (reacts when Vincenzo unhooks!)
    {
      const lx = -1.22 + Math.sin(f * 0.012) * 0.24;
      const shock = f >= 290 && f < 360;
      const id = idle(f, 5);
      out.push(makeActor(T, 'lady', lx, id.bob, -1.05, 0.94, {
        expr: shock ? 'shock' : (f % 160 < 80 ? 'smile' : 'think'),
        L: shock ? 'mouth' : 'chin',
        R: shock ? 'up' : 'hang',
        look: shock ? 0.85 : Math.sin(f * 0.02) * 0.5,
        headTilt: id.headTilt,
        blink: blinkAt(f, 5) > 0.5,
      }));
    }
    // Gentleman with magnifier right-midground
    {
      const gx = 1.62 + Math.cos(f * 0.01) * 0.20;
      const shock = f >= 294 && f < 360;
      const id = idle(f, 6);
      out.push(makeActor(T, 'gent', gx, id.bob, -1.58, 0.96, {
        expr: shock ? 'nervous' : 'sly',
        L: shock ? 'up' : 'hip',
        R: 'hold',
        propR: 'magnifier',
        look: shock ? -0.8 : 0.4,
        headTilt: id.headTilt,
        blink: blinkAt(f, 6) > 0.5,
      }));
    }

    // 3. RICHIE (curator / security chief) — always in Louvre!
    {
      const panic = f >= 869;
      const jump = panic ? Math.max(0, 0.34 * Math.sin(clamp((f - 870) / 14) * Math.PI) + 0.16 * Math.sin(clamp((f - 912) / 12) * Math.PI)) : 0;
      const id = idle(f, 2);
      const rExpr = !panic ? (f >= 360 && f < 500 ? 'smirk' : 'smugsmile') : (f < 906 ? 'shock' : 'angry');
      out.push(makeActor(T, 'richie', 3.80, panic ? jump : id.bob, -1.10, 1.03, {
        expr: rExpr,
        L: panic ? 'up' : 'hip',
        R: panic ? 'up' : (f >= 360 && f < 500 ? { a: 'point', b: 'thumb', t: 0.5 + 0.5 * Math.sin(f * 0.08) } : 'hip'),
        look: panic ? Math.sin(f * 0.4) * 0.8 : -0.25,
        headTilt: id.headTilt + (panic ? Math.sin(f * 0.5) * 6 : 0),
        blink: !panic && blinkAt(f, 2) > 0.5,
        talk: talkAt('richie', f),
        squash: f >= 882 && f <= 890 ? 0.12 * Math.sin((f - 882) / 8 * Math.PI) : 0,
        noGlasses: panic,
      }));
    }

    // 4. SLEEPING GENDARME next to Richie (Rule 21 & comedic irony!)
    {
      const id = idle(f, 7);
      const wake = f >= 878;
      out.push(makeActor(T, 'gendarme', 5.10, id.bob, -1.35, 0.98, {
        expr: wake ? 'shock' : 'sleepy',
        L: wake ? 'up' : 'cross',
        R: wake ? 'wave' : 'cross',
        look: wake ? -0.9 : 0,
        headTilt: wake ? -5 : 9 + Math.sin(f * 0.06) * 3,
        blink: !wake,
      }));
    }

    // 5. WADDLING VINCENZO sneaking visibly behind-right of Richie (356..512)
    if (f >= 352 && f < 514) {
      const u = ramp(f, 356, 510);
      const wk = walk(f, 356, 1.25, 0.55);
      const freeze = f >= 416 && f <= 430;
      const wx = lerp(4.15, 5.75, u);
      out.push(makeActor(T, 'vincenzo', wx, freeze ? 0 : 0.02 * Math.abs(Math.sin(wk.phase * Math.PI * 2)), -1.85, 0.98, {
        expr: freeze ? 'shock' : 'nervous',
        L: 'hang',
        R: 'hold',
        propR: 'smockBulge',
        walk: freeze ? 0 : wk.phase,
        look: freeze ? -0.9 : 0.6,
        headTilt: Math.sin(f * 0.18) * 3,
        blink: blinkAt(f, 1) > 0.5,
      }));
    }

    // 6. EXIT DOOR BEAT: VINCENZO + TIMMY + strolling Paris extra (508..732)
    if (f >= 506 && f < 732) {
      const walkOut = M.smooth(ramp(f, 668, 725));
      const rattle = f >= 522 && f <= 570 ? Math.sin(f * 1.4) * 0.04 : 0;
      const vx = lerp(7.92, 8.56, walkOut) + rattle;
      const vz = lerp(-1.38, -2.55, walkOut);
      const wk = walk(f, 668, 1.0, 0.5);
      const id = idle(f, 1);
      out.push(makeActor(T, 'vincenzo', vx, id.bob, vz, 1.0, {
        expr: f < 636 ? 'nervous' : 'beam',
        L: 'hold',
        R: f < 636 ? 'hang' : 'wave',
        propL: 'smockBulge',
        look: f < 622 ? 0.2 : 0.7,
        walk: walkOut > 0.01 ? wk.phase : null,
        talk: talkAt('vincenzo', f),
        blink: blinkAt(f, 1) > 0.5,
      }));

      // Timmy rushes in with brass key & wrench!
      const enter = M.smooth(ramp(f, 608, 632));
      const tx = lerp(9.85, 9.05, enter);
      const tz = lerp(-1.10, -1.35, enter);
      const idT = idle(f, 3);
      out.push(makeActor(T, 'timmy', tx, idT.bob + (f >= 632 && f <= 665 ? 0.06 * Math.abs(Math.sin(f * 0.4)) : 0), tz, 0.90, {
        expr: f < 636 ? 'grin' : f < 688 ? 'laugh' : 'wink',
        L: f >= 624 && f <= 640 ? 'point' : 'wave',
        R: f >= 682 ? 'point' : 'holdUp',
        propL: 'key',
        propR: 'wrench',
        look: -0.6,
        walk: enter < 0.98 ? walk(f, 608, 1.3, 0.5).phase : null,
        talk: talkAt('timmy', f),
        blink: blinkAt(f, 3) > 0.5,
      }));
    }

    // 7. DEADPAN JACK + STUDENT staring at empty "BRB — PHOTOS?" frame (730..872)
    if (f >= 728 && f < 872) {
      const id = idle(f, 4);
      out.push(makeActor(T, 'jack', -0.22, id.bob, -1.35, 1.0, {
        expr: f >= 764 && f <= 786 ? 'bored' : 'neutral',
        L: f >= 766 && f <= 780 ? 'thumb' : 'hang',
        R: 'hold',
        propR: 'coffee',
        look: f >= 798 && f <= 830 ? 0.75 : 0,
        headTilt: id.headTilt,
        talk: talkAt('jack', f),
        blink: blinkAt(f, 4) > 0.5,
      }));
      const idS = idle(f, 8);
      out.push(makeActor(T, 'student', 0.68, idS.bob, -1.55, 0.88, {
        expr: f % 90 < 45 ? 'shock' : 'think',
        L: 'hang',
        R: 'holdUp',
        propR: 'phone',
        look: -0.5,
        headTilt: idS.headTilt,
        blink: blinkAt(f, 8) > 0.5,
      }));
    }
  } else if (sid === 'closet_act2') {
    // COZY CLOSET PAYOFF: Vincenzo proudly seated on crate beside the crooked Mona Lisa!
    const id = idle(f, 1);
    const pop = f >= 1068 && f <= 1082 ? Math.sin((f - 1068) / 14 * Math.PI) * 0.08 : 0;
    out.push(makeActor(T, 'vincenzo', 59.76, 0.52 + id.bob, -0.02, 1.0, {
      pose: 'sit',
      expr: f >= 1068 ? 'laugh' : 'smugsmile',
      L: 'hip',
      R: f >= 1068 ? 'point' : 'hip',
      look: f >= 1024 && f <= 1052 ? 0.75 : 0,
      headTilt: id.headTilt + (f >= 1068 ? 4 : -2),
      talk: talkAt('vincenzo', f),
      blink: blinkAt(f, 1) > 0.5,
      squash: -pop,
    }));
  } else if (sid === 'louvre_out') {
    // GRAND SPECTACLE OUTRO: Jack deadpan + 3 excited tourists snapping camera flashes of the empty wall!
    const id = idle(f, 4);
    out.push(makeActor(T, 'jack', -0.18, id.bob, -1.25, 1.0, {
      expr: 'bored',
      L: 'hang',
      R: 'hold',
      propR: 'coffee',
      look: 0,
      headTilt: id.headTilt,
      talk: talkAt('jack', f),
      blink: blinkAt(f, 4) > 0.5,
    }));
    const fl1 = f >= 1141 && f <= 1149;
    const fl2 = f >= 1167 && f <= 1175;
    const fl3 = f >= 1193 && f <= 1201;
    out.push(makeActor(T, 'lady', -1.08, idle(f, 5).bob + (fl1 ? 0.05 : 0), -1.62, 0.94, {
      expr: fl1 ? 'beam' : 'smile',
      L: 'holdUp',
      R: 'point',
      propL: 'phone',
      look: 0.4,
      blink: blinkAt(f, 5) > 0.5,
    }));
    out.push(makeActor(T, 'student', 0.92, idle(f, 8).bob + (fl2 ? 0.06 : 0), -1.58, 0.88, {
      expr: fl2 ? 'laugh' : 'grin',
      L: 'wave',
      R: 'holdUp',
      propR: 'phone',
      look: -0.45,
      blink: blinkAt(f, 8) > 0.5,
    }));
    out.push(makeActor(T, 'gent', 0.46, idle(f, 6).bob + (fl3 ? 0.04 : 0), -1.86, 0.92, {
      expr: fl3 ? 'shock' : 'think',
      L: 'holdUp',
      R: 'hold',
      propR: 'magnifier',
      look: -0.25,
      blink: blinkAt(f, 6) > 0.5,
    }));
  }

  return out;
};
