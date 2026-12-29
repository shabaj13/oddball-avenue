// Oddball Avenue Character Spec v2.5 Extension Module
// Additive wardrobe, hair library, emotion marks/tints (D2a), full-body poses,
// body-language presets, and multi-view card bucket swap (Conflict 1 & 2 Option A).

export const VIEW_BUCKETS = ['V0', 'V1L', 'V1R', 'V2L', 'V2R', 'V3L', 'V3R', 'V4'];
export const BACK_VIEWS = new Set(['V3L', 'V3R', 'V4']);
export const HYSTERESIS_DEG = 5.0;
export const CROSSFADE_FRAMES = 2;
const BUCKET_LIMITS = [22.5, 67.5, 112.5, 157.5, 180.0];

const wrap180 = (deg) => {
  let d = ((deg + 180) % 360 + 360) % 360 - 180;
  return d === -180 ? 180 : d;
};

export function faceViewForBucket(bucket) {
  if (BACK_VIEWS.has(bucket)) return null;
  if (bucket === 'V0') return 'front';
  if (bucket === 'V1L' || bucket === 'V1R') return 'q';
  return 'side';
}

/** Multi-view bucket resolver (CAST_SPEC v2.1 §8.1/§8.3):
 *  rel = wrap180(atan2(cam.x - char.x, cam.z - char.z) - char.facingDeg) */
export function setView(facingDeg, camPos, charPos, prevState = null) {
  const camDirDeg = (Math.atan2(camPos[0] - charPos[0], camPos[2] - charPos[2]) * 180) / Math.PI;
  const relDeg = wrap180(camDirDeg - facingDeg);
  const a = Math.abs(relDeg);
  let idx = 4;
  for (let i = 0; i < BUCKET_LIMITS.length; i++) {
    if (a < BUCKET_LIMITS[i]) { idx = i; break; }
  }
  if (prevState && prevState.bucketIdx != null && idx !== prevState.bucketIdx) {
    const lower = idx === 0 ? 0 : BUCKET_LIMITS[idx - 1];
    const upper = BUCKET_LIMITS[idx];
    if (Math.abs(a - lower) < HYSTERESIS_DEG || Math.abs(a - upper) < HYSTERESIS_DEG) {
      idx = prevState.bucketIdx;
    }
  }
  const side = relDeg < 0 ? 'L' : 'R';
  const bucket = idx === 0 || idx === 4 ? `V${idx}` : `V${idx}${side}`;
  return {
    bucket,
    bucketIdx: idx,
    side: idx === 0 || idx === 4 ? null : side,
    faceView: faceViewForBucket(bucket),
    showFace: !BACK_VIEWS.has(bucket),
    relDeg: Math.round(relDeg * 10) / 10,
  };
}

/** On-demand export helper (CAST_SPEC v2.1 §8.5): union of shots.json views_used. */
export function collectViewsUsed(shotsDoc) {
  const s = new Set();
  for (const sh of (shotsDoc && shotsDoc.shots) || []) {
    for (const v of sh.views_used || []) if (VIEW_BUCKETS.includes(v)) s.add(v);
  }
  return s.size ? [...s].sort() : [...VIEW_BUCKETS];
}

export function viewCacheKey({ toonHash, specHash, poseKey, viewBucket, kind, browserVersion, kitVersion = '2.5', exportScale = 1.87 }) {
  return [toonHash, specHash, poseKey, viewBucket, kind, browserVersion, kitVersion, exportScale].join('|');
}

export const isFaceVisibleForView = (bucket) => !BACK_VIEWS.has(bucket);

/** Quantize blend factor (4 steps for multi-view cache efficiency, 8 single-view). */
export const quantizeBlend = (t, steps = 4) => {
  const s = Math.max(2, steps);
  const clamped = Math.max(0, Math.min(1, t));
  return Math.round(clamped * (s - 1)) / (s - 1);
};

// ---------------- 1. Wardrobe Modules (D1a full-coverage default) ----------------
export const WARDROBE_DEFAULTS = {
  arms: 'sleeve_full',
  legs: 'pants_full',
  feet: 'shoes',
};

export const WARDROBE_MODULES = {
  sleeve_full: { part: 'arms', start: 0.0, end: 0.92, bareHand: true },
  sleeve_short: { part: 'arms', start: 0.0, end: 0.45, bareHand: true },
  pants_full: { part: 'legs', start: 0.0, end: 0.94, bareFoot: false },
  pants_short: { part: 'legs', start: 0.0, end: 0.48, bareFoot: false },
  shoes: { part: 'feet', ankle: false, rxScale: 0.30, ryScale: 0.14 },
  boots: { part: 'feet', ankle: true, rxScale: 0.32, ryScale: 0.22 },
};

/** Draws a wardrobe sleeve or pants fill strictly INSIDE the 11.5 U limb outline. */
export function drawLimbWardrobe(g, pts, widthU, color, moduleKey = 'sleeve_full') {
  const mod = WARDROBE_MODULES[moduleKey] || WARDROBE_MODULES.sleeve_full;
  if (!pts || pts.length < 2) return;
  const endIdx = Math.max(1, Math.round((pts.length - 1) * mod.end));
  g.save();
  g.strokeStyle = color;
  g.lineWidth = Math.max(2, widthU - 3.0); // stays inside outer brush stroke!
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= endIdx; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke();
  g.restore();
}

// ---------------- 2. Hair Library (D1 brow clearance >= 6 U) ----------------
export const HAIR_LIBRARY = {
  short: ['short_crop', 'buzz', 'side_part', 'messy_short'],
  medium: ['bob', 'shoulder', 'wavy_medium'],
  long: ['long_straight', 'long_wavy', 'ponytail', 'braid'],
  up: ['bun', 'top_knot', 'pixie'],
  textured: ['curly', 'afro', 'spiky', 'mohawk'],
  facial: ['mustache', 'beard_short', 'beard_full', 'stubble'],
  headwear: ['cap', 'flatcap', 'bowler', 'gendarme', 'hood'],
};

export const HAIR_MIN_BROW_CLEARANCE_U = 6;

export function drawBackHair(g, style, hcx, hcy, color = '#2b1d1c') {
  g.save();
  g.fillStyle = color;
  g.strokeStyle = '#2e1a0e';
  g.lineWidth = 10;
  g.beginPath();
  if (style === 'afro') g.ellipse(hcx, hcy - 18, 122, 112, 0, 0, Math.PI * 2);
  else if (style === 'long_straight' || style === 'long_wavy' || style === 'braid') g.roundRect(hcx - 102, hcy - 92, 204, 210, 64);
  else if (style === 'bob' || style === 'shoulder' || style === 'wavy_medium') g.roundRect(hcx - 102, hcy - 90, 204, 152, 60);
  else g.ellipse(hcx, hcy - 8, 104, 96, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  if (style === 'bun' || style === 'top_knot') {
    g.beginPath();
    g.arc(hcx, style === 'top_knot' ? hcy - 118 : hcy - 96, 32, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  } else if (style === 'ponytail') {
    g.beginPath();
    g.ellipse(hcx, hcy + 10, 26, 62, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

// ---------------- 3. Emotion Marks (8 Types) & Optional Capped Tints (D2a) ----------------
export const EMOTION_VARIANTS = {
  angry:       { mark: 'anger_vein',  color: '#e03e3e', tint: '#FFECEC', satPct: 7.5, luma255: 240 },
  scared:      { mark: 'sweat_drop',  color: '#4da6ff', tint: '#E8EEF5', satPct: 5.3, luma255: 237 },
  nervous:     { mark: 'sweat_drop',  color: '#4da6ff', tint: null,      satPct: 0.0, luma255: 255 },
  sick:        { mark: 'sick_patches',color: '#7cc46b', tint: '#E8F0E0', satPct: 6.7, luma255: 237 },
  embarrassed: { mark: 'blush',       color: '#f28ca6', tint: '#FFECEC', satPct: 7.5, luma255: 240 },
  shy:         { mark: 'blush',       color: '#f28ca6', tint: null,      satPct: 0.0, luma255: 255 },
  tired:       { mark: 'undereye',    color: '#9aa0a8', tint: '#EDEDED', satPct: 0.0, luma255: 237 },
  laugh:       { mark: 'blush',       color: '#f28ca6', tint: null,      satPct: 0.0, luma255: 255 },
  awe:         { mark: 'sparkle',     color: '#bfe6ff', tint: null,      satPct: 0.0, luma255: 255 },
  wince:       { mark: 'wince_lines', color: '#2e1a0e', tint: null,      satPct: 0.0, luma255: 255 },
  sad:         { mark: 'tear',        color: '#4da6ff', tint: null,      satPct: 0.0, luma255: 255 },
  shock:       { mark: 'none',        color: null,      tint: null,      satPct: 0.0, luma255: 255 },
};

/** Marks draw ABOVE face fill and BELOW eyes/brows/mouth (CAST_SPEC v2.1 §6.2.1). */
export function drawEmotionMark(g, expr, hcx, hcy, phase = 0) {
  const v = EMOTION_VARIANTS[expr];
  if (!v || !v.mark || v.mark === 'none') return;
  g.save();
  if (v.mark === 'anger_vein') {
    const x = hcx + 58, y = hcy - 54;
    g.strokeStyle = v.color; g.lineWidth = 6; g.lineCap = 'round';
    for (const [dx, dy] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) {
      g.beginPath(); g.moveTo(x + dx * 0.4, y + dy * 0.4); g.lineTo(x + dx, y + dy); g.stroke();
    }
  } else if (v.mark === 'sweat_drop' || v.mark === 'tear') {
    const x = v.mark === 'tear' ? hcx + 36 : hcx + 68;
    const y = (v.mark === 'tear' ? hcy + 20 : hcy - 30) + (phase % 2) * 8;
    g.fillStyle = v.color; g.strokeStyle = '#1b4f85'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(x, y - 16); g.quadraticCurveTo(x + 12, y + 6, x, y + 14); g.quadraticCurveTo(x - 12, y + 6, x, y - 16);
    g.fill(); g.stroke();
  } else if (v.mark === 'blush' || v.mark === 'sick_patches') {
    g.fillStyle = v.color; g.globalAlpha = 0.55;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(hcx + s * 52, hcy + 26, 18, 10, 0, 0, Math.PI * 2); g.fill(); }
  } else if (v.mark === 'undereye') {
    g.strokeStyle = v.color; g.lineWidth = 4; g.lineCap = 'round';
    for (const s of [-1, 1]) { g.beginPath(); g.arc(hcx + s * 32, hcy + 14, 14, 0.2, Math.PI - 0.2); g.stroke(); }
  } else if (v.mark === 'sparkle') {
    g.fillStyle = v.color;
    for (const [dx, dy, r] of [[62, -48, 12], [78, -28, 7]]) {
      g.beginPath();
      g.moveTo(hcx + dx, hcy + dy - r); g.lineTo(hcx + dx + r * 0.3, hcy + dy - r * 0.3);
      g.lineTo(hcx + dx + r, hcy + dy); g.lineTo(hcx + dx + r * 0.3, hcy + dy + r * 0.3);
      g.lineTo(hcx + dx, hcy + dy + r); g.lineTo(hcx + dx - r * 0.3, hcy + dy + r * 0.3);
      g.lineTo(hcx + dx - r, hcy + dy); g.lineTo(hcx + dx - r * 0.3, hcy + dy - r * 0.3);
      g.closePath(); g.fill();
    }
  } else if (v.mark === 'wince_lines') {
    g.strokeStyle = v.color; g.lineWidth = 3.5; g.lineCap = 'round';
    for (const dy of [-8, 0, 8]) {
      g.beginPath(); g.moveTo(hcx + 52, hcy + dy); g.lineTo(hcx + 68, hcy + dy * 1.4); g.stroke();
    }
  }
  g.restore();
}

/** Distinct per-view face geometry descriptor (CAST_SPEC v2.1 §8.2: 'front'|'q'|'side'). */
export function faceGeometryForView(view = 'front') {
  if (view === 'side') return { eyes: 1, brows: 1, mouth: 'profile_line_jaw', farScale: 0.0 };
  if (view === 'q') return { eyes: 2, brows: 2, mouth: 'arc_3q', farScale: 0.62 };
  return { eyes: 2, brows: 2, mouth: 'full', farScale: 1.0 };
}

// ---------------- 4. Full-Body Pose Library (28 Poses) ----------------
export const FULL_BODY_POSES = {
  // Stationary
  stand:        { cat: 'stat', legs: 'stand', armL: 'hang', armR: 'hang', leanDeg: 0, headTiltDeg: 0, weight: 0 },
  sit:          { cat: 'stat', legs: 'sit', armL: 'hang', armR: 'hang', leanDeg: 0, headTiltDeg: 0, weight: 0 },
  crouch:       { cat: 'stat', legs: 'crouch', armL: 'hold', armR: 'hold', leanDeg: 10, headTiltDeg: -6, weight: -0.4 },
  kneel:        { cat: 'stat', legs: 'kneel', armL: 'hip', armR: 'hang', leanDeg: 6, headTiltDeg: -4, weight: -0.2 },
  lean_wall:    { cat: 'stat', legs: 'stand', armL: 'cross', armR: 'cross', leanDeg: -6, headTiltDeg: 4, weight: -0.2 },
  lean_forward: { cat: 'stat', legs: 'stand', armL: 'hip', armR: 'point', leanDeg: 8, headTiltDeg: -3, weight: 0.3 },
  slouch:       { cat: 'stat', legs: 'stand', armL: 'hang', armR: 'hang', leanDeg: 9, headTiltDeg: 8, weight: -0.3 },
  // Locomotion
  walk:         { cat: 'loco', legs: 'walk', armL: 'hang', armR: 'hang', leanDeg: 3, headTiltDeg: 0, weight: 0.1 },
  run:          { cat: 'loco', legs: 'run', armL: 'hold', armR: 'hold', leanDeg: 11, headTiltDeg: -4, weight: 0.4 },
  tiptoe:       { cat: 'loco', legs: 'tiptoe', armL: 'holdUp', armR: 'hold', leanDeg: 5, headTiltDeg: 4, weight: 0.1 },
  sneak:        { cat: 'loco', legs: 'sneak', armL: 'hold', armR: 'hold', leanDeg: 10, headTiltDeg: 5, weight: 0.05 },
  jump:         { cat: 'loco', legs: 'jump', armL: 'up', armR: 'up', leanDeg: -3, headTiltDeg: -5, weight: 0.5 },
  // Gesture
  point:        { cat: 'gest', legs: 'stand', armL: 'hip', armR: 'point', leanDeg: 2, headTiltDeg: -2, weight: 0.2 },
  wave:         { cat: 'gest', legs: 'stand', armL: 'hang', armR: 'wave', leanDeg: -2, headTiltDeg: 3, weight: 0.1 },
  beckon:       { cat: 'gest', legs: 'stand', armL: 'hip', armR: 'holdUp', leanDeg: 3, headTiltDeg: -3, weight: 0.2 },
  shrug:        { cat: 'gest', legs: 'stand', armL: 'holdUp', armR: 'holdUp', leanDeg: 0, headTiltDeg: 5, weight: 0 },
  thumbs_up:    { cat: 'gest', legs: 'stand', armL: 'hip', armR: 'thumb', leanDeg: -2, headTiltDeg: -3, weight: 0.2 },
  chin_think:   { cat: 'gest', legs: 'stand', armL: 'hip', armR: 'chin', leanDeg: 2, headTiltDeg: 4, weight: 0 },
  hand_hip:     { cat: 'gest', legs: 'stand', armL: 'hip', armR: 'hang', leanDeg: -3, headTiltDeg: -2, weight: 0.25 },
  arms_cross:   { cat: 'gest', legs: 'stand', armL: 'cross', armR: 'cross', leanDeg: -2, headTiltDeg: 0, weight: 0.2 },
  facepalm:     { cat: 'gest', legs: 'stand', armL: 'hang', armR: 'mouth', leanDeg: 5, headTiltDeg: 9, weight: -0.2 },
  stretch:      { cat: 'gest', legs: 'stand', armL: 'up', armR: 'up', leanDeg: -5, headTiltDeg: -4, weight: 0.1 },
  // Interaction
  hold:               { cat: 'inter', legs: 'stand', armL: 'hold', armR: 'hold', leanDeg: 1, headTiltDeg: 0, weight: 0.1 },
  hold_up:            { cat: 'inter', legs: 'stand', armL: 'hang', armR: 'holdUp', leanDeg: -2, headTiltDeg: -3, weight: 0.2 },
  hold_over_shoulder: { cat: 'inter', legs: 'stand', armL: 'hip', armR: 'up', leanDeg: -3, headTiltDeg: -2, weight: 0.2 },
  push:               { cat: 'inter', legs: 'walk', armL: 'point', armR: 'point', leanDeg: 12, headTiltDeg: -4, weight: 0.5 },
  pull:               { cat: 'inter', legs: 'walk', armL: 'hold', armR: 'hold', leanDeg: -10, headTiltDeg: 4, weight: -0.4 },
  open_door:          { cat: 'inter', legs: 'stand', armL: 'hang', armR: 'point', leanDeg: 4, headTiltDeg: -2, weight: 0.2 },
};

export function setPose(name) {
  return FULL_BODY_POSES[name] || FULL_BODY_POSES.stand;
}

export function blendFullPose(nameA, nameB, t, steps = 4) {
  const qt = quantizeBlend(t, steps);
  const A = setPose(nameA), B = setPose(nameB);
  // Cross-category blends pass through neutral stand at midpoint (t = 0.5)
  if (A.cat !== B.cat) return qt < 0.34 ? A : (qt < 0.67 ? FULL_BODY_POSES.stand : B);
  return {
    cat: A.cat,
    legs: qt < 0.5 ? A.legs : B.legs,
    armL: A.armL === B.armL ? A.armL : { a: A.armL, b: B.armL, t: qt },
    armR: A.armR === B.armR ? A.armR : { a: A.armR, b: B.armR, t: qt },
    leanDeg: A.leanDeg + (B.leanDeg - A.leanDeg) * qt,
    headTiltDeg: A.headTiltDeg + (B.headTiltDeg - A.headTiltDeg) * qt,
    weight: A.weight + (B.weight - A.weight) * qt,
  };
}

// ---------------- 5. Body Language Presets (10 Composites) ----------------
export const BODY_LANGUAGE_PRESETS = {
  confident: { pose: 'hand_hip',   weight: 0.3,  headTiltDeg: -3, expr: 'smugsmile', breathHz: 0.24, blinkScale: 0.9 },
  shy:       { pose: 'stand',      weight: -0.2, headTiltDeg: 5,  expr: 'nervous',   breathHz: 0.36, blinkScale: 1.3 },
  angry:     { pose: 'arms_cross', weight: 0.4,  headTiltDeg: 0,  expr: 'angry',     breathHz: 0.48, blinkScale: 0.8 },
  scared:    { pose: 'crouch',     weight: -0.5, headTiltDeg: -8, expr: 'shock',     breathHz: 0.55, blinkScale: 1.4 },
  tired:     { pose: 'slouch',     weight: -0.3, headTiltDeg: 8,  expr: 'tired',     breathHz: 0.18, blinkScale: 0.7 },
  smug:      { pose: 'hand_hip',   weight: 0.2,  headTiltDeg: -5, expr: 'smirk',     breathHz: 0.22, blinkScale: 0.75 },
  thinking:  { pose: 'chin_think', weight: 0.0,  headTiltDeg: 3,  expr: 'think',     breathHz: 0.24, blinkScale: 0.9 },
  sneaky:    { pose: 'sneak',      weight: 0.1,  headTiltDeg: 4,  expr: 'sly',       breathHz: 0.26, blinkScale: 0.85 },
  proud:     { pose: 'hand_hip',   weight: 0.3,  headTiltDeg: -2, expr: 'beam',      breathHz: 0.24, blinkScale: 0.95 },
  defeated:  { pose: 'slouch',     weight: -0.4, headTiltDeg: 12, expr: 'wince',     breathHz: 0.17, blinkScale: 0.7 },
};

export function setBodyLanguage(name, tSec = 0, t0 = 0) {
  const pre = BODY_LANGUAGE_PRESETS[name] || BODY_LANGUAGE_PRESETS.confident;
  const pose = setPose(pre.pose);
  const dt = Math.max(0, tSec - t0);
  // Standard D10 channel stagger (seconds at 30 fps)
  return {
    name,
    poseName: pre.pose,
    pose,
    expr: pre.expr,
    weight: pre.weight,
    headTiltDeg: pre.headTiltDeg,
    breathHz: pre.breathHz,
    blinkScale: pre.blinkScale,
    channelProgress: {
      eyes:  Math.min(1, Math.max(0, (dt - 0.000) / 0.067)),
      brows: Math.min(1, Math.max(0, (dt - 0.033) / 0.117)),
      head:  Math.min(1, Math.max(0, (dt - 0.067) / 0.217)),
      arm:   Math.min(1, Math.max(0, (dt - 0.100) / 0.333)),
      body:  Math.min(1, Math.max(0, (dt - 0.133) / 0.467)),
    },
  };
}
