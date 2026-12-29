// Browser exporter v2.4.0: true dual-layer split export (body + transparent face overlay),
// EXPORT_SCALE=1.87 (~1253 px tall adult body card), tight bbox trim + 8% margin,
// WebP q=0.95, and 12x21 pose sheet + 6-pair blend strip regression!
import * as T from './toon.js';
import { TOTAL, SHOTS, XF, shotAt, camAt, dofAt, actorsAt } from './story.js';
import { TEXTURES } from './textures.js';

// Logical coordinate canvas is 600x1000 U (adult H ~ 670 U -> 1253 px at 1.87x!)
const EXPORT_SCALE = 1.87;
const CW = Math.round(600 * EXPORT_SCALE); // 1122
const CH = Math.round(1000 * EXPORT_SCALE); // 1870
const CM_WORLD = 2.25; // maps 1000 logical U -> 2.25 m (reference full card height)
const ANCHOR_X_PX = 300 * EXPORT_SCALE;
const ANCHOR_Y_PX = 975 * EXPORT_SCALE;
const PX_PER_METRE = CH / CM_WORLD;

const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
const g = cv.getContext('2d', { willReadFrequently: true });
const trimCv = document.createElement('canvas');
const tg = trimCv.getContext('2d');
const seenBody = new Map();
const seenFace = new Map();

window.TOTAL = TOTAL;
window.texture = (name) => TEXTURES[name]().toDataURL('image/png');
window.textureNames = Object.keys(TEXTURES);
window.castPalette = () => (T.castPalette ? T.castPalette() : {});

function computeTrim(padFrac = 0.08) {
  const img = g.getImageData(0, 0, CW, CH).data;
  let x0 = CW, y0 = CH, x1 = 0, y1 = 0;
  for (let y = 0; y < CH; y++) {
    const row = y * CW * 4;
    for (let x = 0; x < CW; x++) {
      if (img[row + x * 4 + 3] > 6) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 <= x0 || y1 <= y0) return null;
  const padX = Math.max(8, Math.round((x1 - x0) * padFrac));
  const padY = Math.max(8, Math.round((y1 - y0) * padFrac));
  x0 = Math.max(0, x0 - padX);
  y0 = Math.max(0, y0 - padY);
  x1 = Math.min(CW - 1, x1 + padX);
  y1 = Math.min(CH - 1, y1 + padY);
  return { x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

function renderLayer(drawFn, padFrac = 0.08) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, CW, CH);
  g.setTransform(EXPORT_SCALE, 0, 0, EXPORT_SCALE, 0, 0);
  drawFn({ g });
  const bb = computeTrim(padFrac);
  if (!bb) return null;
  trimCv.width = bb.w;
  trimCv.height = bb.h;
  tg.clearRect(0, 0, bb.w, bb.h);
  tg.drawImage(cv, bb.x0, bb.y0, bb.w, bb.h, 0, 0, bb.w, bb.h);
  return {
    anchorX: +((ANCHOR_X_PX - bb.x0) / bb.w).toFixed(5),
    anchorY: +((ANCHOR_Y_PX - bb.y0) / bb.h).toFixed(5),
    cardW: +(bb.w / PX_PER_METRE).toFixed(4),
    cardH: +(bb.h / PX_PER_METRE).toFixed(4),
    pxW: bb.w,
    pxH: bb.h,
    dataUrl: trimCv.toDataURL('image/webp', 0.95),
  };
}

const state = (f, sid, newCards) => {
  const C = camAt(f, sid), D = dofAt(f, sid), list = actorsAt(f, T, sid), out = [];
  for (const a of list) {
    let bm = seenBody.get(a.bodyKey);
    if (!bm) {
      const r = renderLayer(a.drawBody, 0.08);
      bm = { id: `b_${seenBody.size}`, key: a.bodyKey, anchorX: r.anchorX, anchorY: r.anchorY, cardW: r.cardW, cardH: r.cardH, pxW: r.pxW, pxH: r.pxH };
      seenBody.set(a.bodyKey, bm);
      newCards.push({ kind: 'body', id: bm.id, key: a.bodyKey, dataUrl: r.dataUrl });
    }
    let fm = seenFace.get(a.faceKey);
    if (!fm) {
      const r = renderLayer(a.drawFace, 0.12);
      if (r) {
        fm = { id: `f_${seenFace.size}`, key: a.faceKey, anchorX: r.anchorX, anchorY: r.anchorY, cardW: r.cardW, cardH: r.cardH, pxW: r.pxW, pxH: r.pxH };
      } else {
        fm = { id: null };
      }
      seenFace.set(a.faceKey, fm);
      if (fm.id) newCards.push({ kind: 'face', id: fm.id, key: a.faceKey, dataUrl: r.dataUrl });
    }
    out.push({
      who: a.who, x: a.x, y: a.y, z: a.z, s: a.s || 1,
      bodyId: bm.id, bodyAnchorX: bm.anchorX, bodyAnchorY: bm.anchorY, bodyW: bm.cardW, bodyH: bm.cardH,
      faceId: fm.id, faceAnchorX: fm.anchorX ?? 0.5, faceAnchorY: fm.anchorY ?? 0.5, faceW: fm.cardW ?? 0.01, faceH: fm.cardH ?? 0.01,
      faceBox: [0.22, 0.08, 0.78, 0.44],
      pxPerMetre: +PX_PER_METRE.toFixed(1),
    });
  }
  return { sid, set: (SHOTS.find((x) => x.id === sid) || {}).set, cam: { pos: C.pos, look: C.look, fov: C.fov, roll: C.roll || 0 }, dof: D, actors: out };
};

window.exportFrame = (f) => {
  const newCards = [], S = shotAt(f), r = { f, ...state(f, S.id, newCards) }, i = SHOTS.indexOf(S);
  if (i < SHOTS.length - 1 && f > S.b - XF) {
    const w = (f - (S.b - XF)) / (XF + 1);
    r.blend = { w, ...state(f, SHOTS[i + 1].id, newCards) };
  }
  r.newCards = newCards;
  return r;
};

/** 12 arm poses x 21 expressions grid + 6-pair blend strip (incl. cross-set hip<->hold swap!). */
window.exportPoseSheet = (who = 'sam') => {
  const exprs = Object.keys(T.FACES);
  const arms = ['hang', 'hip', 'wave', 'up', 'point', 'hold', 'holdUp', 'staff', 'chin', 'mouth', 'cross', 'thumb'];
  const blends = [
    ['hang', 'hip'], ['hip', 'wave'], ['wave', 'up'],
    ['up', 'point'], ['hold', 'chin'], ['hip', 'hold'], // last tests cross-depth-set swap!
  ];
  const cw = 140, ch = 205;
  const cols = Math.max(arms.length, 5);
  const rows = exprs.length + blends.length;
  const sc = document.createElement('canvas');
  sc.width = cols * cw;
  sc.height = rows * ch;
  const sg = sc.getContext('2d');
  sg.fillStyle = '#242b48';
  sg.fillRect(0, 0, sc.width, sc.height);
  sg.font = 'bold 12px sans-serif';
  exprs.forEach((expr, r) => {
    arms.forEach((arm, c) => {
      const ox = c * cw, oy = r * ch;
      sg.fillStyle = (r + c) % 2 ? '#2c3556' : '#262e4c';
      sg.fillRect(ox + 2, oy + 2, cw - 4, ch - 4);
      sg.fillStyle = '#d7e2ff';
      sg.fillText(`${expr}/${arm}`, ox + 6, oy + 15);
      T.drawCast(sg, who, ox + cw / 2, oy + ch - 12, 0.24, { expr, L: arm, R: 'hang' });
    });
  });
  // Blend strip (t = 0, 0.25, 0.5, 0.75, 1)
  const ts = [0, 0.25, 0.5, 0.75, 1];
  blends.forEach(([a, b], bi) => {
    const r = exprs.length + bi;
    ts.forEach((tv, c) => {
      const ox = c * cw, oy = r * ch;
      sg.fillStyle = '#1f2842';
      sg.fillRect(ox + 2, oy + 2, cw - 4, ch - 4);
      sg.fillStyle = '#ffd166';
      sg.fillText(`${a}->${b} t=${tv}`, ox + 6, oy + 15);
      T.drawCast(sg, who, ox + cw / 2, oy + ch - 12, 0.24, { expr: 'grin', L: { a, b, t: tv }, R: 'hang' });
    });
  });
  return { w: sc.width, h: sc.height, exprs: exprs.length, arms: arms.length, blends: blends.length, dataUrl: sc.toDataURL('image/png') };
};

window.ready = true;
