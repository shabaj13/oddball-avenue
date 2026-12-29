// Motion & Acting API v2.3.0 (Oddball Avenue RULES.md D6, D10, E2, E6, PERF_API.md).
// Single global FPS + seconds-based helpers so 30 <-> 60 fps produces identical real-world timing.
export const FPS = 30;

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const ramp = (f, a, b) => clamp((f - a) / (b - a));
export const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
/** Quantize continuous arm blend t to 8 steps (0.125) for deterministic card caching (D11). */
export const qStep = (t, step = 0.125) => clamp(Math.round(t / step) * step, 0, 1);

export const M = {
  smooth: (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); },
  easeOut: (t) => 1 - Math.pow(1 - clamp(t), 3),
  easeIn: (t) => Math.pow(clamp(t), 3),
  back: (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; },
  anticip: (t, s = 0.12) => { t = clamp(t); return t < 0.25 ? -s * Math.sin((t / 0.25) * Math.PI) : M.back((t - 0.25) / 0.75); },
  spring: (t, freq = 3, damp = 5) => { t = Math.max(0, t); return 1 - Math.exp(-damp * t) * Math.cos(freq * 2 * Math.PI * t); },
};

/** Centripetal Catmull-Rom through 3D points; u in [0,1]. */
export const spline = (pts, u) => {
  const n = pts.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  return p1.map((_, k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t));
};

/** Camera from keys {f,pos,look,fov,roll,ease?}. Elevation clamped by caller/shot planner (D7). */
export const camFromKeys = (K, f, { creep = 0.0012, kicks = [] } = {}) => {
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else {
    const i = K.findIndex((k, j) => f >= k.f && f <= K[j + 1].f), a = K[i], b = K[i + 1];
    const ease = M[b.ease || 'smooth'], t = ease((f - a.f) / (b.f - a.f));
    if (b.path) {
      const pts = [a.pos, ...b.path, b.pos];
      c = { pos: spline(pts, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
    } else {
      c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
    }
  }
  c.fov *= 1 - creep * Math.max(0, f - K[0].f) * 0.15;
  for (const k of kicks) {
    const d = f - k.f;
    if (d >= 0 && d < 7) {
      const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7);
      c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2];
      c.roll = (c.roll || 0) + s * 20;
    }
  }
  return c;
};

/** Channel staggering table (D10 / PERF_API.md): lag (s), dur (s), overshoot (0..1). */
export const CHANNELS = {
  eyes:  { lag: 0.000, dur: 0.067, over: 0.00 },
  brows: { lag: 0.033, dur: 0.117, over: 0.06 },
  mouth: { lag: 0.000, dur: 0.050, over: 0.00 },
  head:  { lag: 0.067, dur: 0.217, over: 0.09 },
  arm:   { lag: 0.100, dur: 0.333, over: 0.08 },
  body:  { lag: 0.133, dur: 0.467, over: 0.05 },
};

/** Compute staggered eased progress (0..1, with optional overshoot) for a named acting channel. */
export const staggerCurve = (tSec, t0, channel = 'head') => {
  const ch = CHANNELS[channel] || CHANNELS.head;
  const u = clamp((tSec - t0 - ch.lag) / Math.max(0.016, ch.dur), 0, 1);
  if (ch.over <= 0) return M.smooth(u);
  return M.back(u, 1.0 + ch.over * 12.0);
};

/** Unit-fixed idle breathing (D10 / CAST_SPEC.md):
 *  bob = 0.8% peak-to-peak of charH at 0.27 Hz (deterministic per seed, global time). */
export const idle = (tSec, seed = 1, charH = 1.7) => {
  const ph = seed * 1.97;
  return {
    bob: 0.004 * charH * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.27 * tSec + ph)),
    tilt: 1.2 * Math.sin(2 * Math.PI * 0.19 * tSec + ph * 0.7),
    headTilt: 1.5 * Math.sin(2 * Math.PI * 0.17 * tSec + ph + 1.0),
  };
};

/** Deterministic hash in [0,1) for blink cadence & double-blinks. */
const _hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

/** Global-time blink (D6 / PERF_API.md):
 *  period 2.0-4.0 s, duration 0.09-0.11 s, 15% double-blink chance, suppressed on shock/hard-cuts. */
export const blinkAt = (tSec, seed = 1, { suppress = false } = {}) => {
  if (suppress) return 0;
  const basePeriod = 2.0 + ((seed * 0.73) % 2.0); // 2.0..4.0 s
  const offset = _hash(seed * 19.3) * basePeriod;
  const gt = Math.max(0, tSec + offset);
  const idx = Math.floor(gt / basePeriod);
  const lt = gt - idx * basePeriod;
  const dur = 0.09 + _hash(seed * 7.1 + idx * 3.7) * 0.02; // 0.09..0.11 s
  if (lt < dur) return lt < dur * 0.25 || lt > dur * 0.75 ? 0.5 : 1;
  // 15% chance of double-blink 0.16 s later
  if (_hash(seed * 13.7 + idx * 11.3) < 0.15) {
    const lt2 = lt - (dur + 0.14);
    if (lt2 >= 0 && lt2 < dur) return lt2 < dur * 0.25 || lt2 > dur * 0.75 ? 0.5 : 1;
  }
  return 0;
};

/** Unit-fixed hop with anticipation squash + 8% height jump + damped spring landing (D10 / CAST_SPEC.md). */
export const hop = (tSec, t0, charH = 1.7, dur = 0.44) => {
  const antic = 0.11; // ~3.3f @30fps
  const settle = 0.24; // ~7.2f @30fps
  const dt = tSec - t0;
  if (dt < 0) return { y: 0, squash: 0 };
  if (dt < antic) {
    const u = dt / antic;
    return { y: 0, squash: 0.14 * Math.sin(u * Math.PI * 0.5) };
  }
  const air = dt - antic;
  if (air < dur) {
    const u = air / dur;
    return {
      y: 0.08 * charH * Math.sin(u * Math.PI),
      squash: -0.09 * Math.sin(u * Math.PI),
    };
  }
  const sd = air - dur;
  if (sd < settle) {
    const u = sd / settle;
    return { y: 0, squash: 0.12 * Math.exp(-5.0 * u) * Math.cos(u * 2.0 * Math.PI * 1.4) };
  }
  return { y: 0, squash: 0 };
};

/** Unit-fixed walk cycle tied to root travel so feet never skate (CAST_SPEC.md).
 *  speed (m/s), stride (m), legLenPx (px@card: 255 adult, 175 kid). */
export const walk = (tSec, t0, speed = 0.85, stride = 0.72, legLenPx = 255) => {
  const t = Math.max(0, tSec - t0);
  const dist = t * speed;
  const phase = (dist / (2 * stride)) % 1;
  return {
    dist,
    phase,
    swingPx: 0.10 * legLenPx,
    liftPx: 0.13 * legLenPx,
  };
};

/** 3D lookAt(actorPos, targetPos) -> { look, lookY, headTilt } with clamped ±12° tilt (D6 / D10). */
export const lookAt = (actorPos, targetPos, { charH = 1.7, maxTiltDeg = 12 } = {}) => {
  const headY = actorPos[1] + charH * 0.78;
  const dx = targetPos[0] - actorPos[0];
  const dy = targetPos[1] - headY;
  const dz = targetPos[2] - actorPos[2];
  const distXZ = Math.max(0.4, Math.hypot(dx, dz));
  const look = clamp(dx / Math.max(0.9, distXZ * 0.65), -1, 1);
  const lookY = clamp(-dy / Math.max(0.9, distXZ * 0.65), -1, 1);
  const headTilt = clamp(-dx * 4.5 + dy * 1.8, -maxTiltDeg, maxTiltDeg);
  return { look: q(look, 2), lookY: q(lookY, 2), headTilt: q(headTilt, 1) };
};

/** Suggest arm pose pointing toward a 3D world target (side: -1 left, +1 right). */
export const pointAt = (actorPos, targetPos, { charH = 1.7 } = {}) => {
  const dy = targetPos[1] - (actorPos[1] + charH * 0.72);
  if (dy > 0.85) return 'up';
  if (dy > 0.35) return { a: 'point', b: 'up', t: qStep(clamp((dy - 0.35) / 0.5, 0, 1)) };
  return 'point';
};
