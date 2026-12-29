// Browser exporter v2.3.0: tight-trimmed cards + 8% margin, feet anchor & faceBox metadata,
// near-lossless WebP quality 0.95, and 12x21 pose-sheet regression generator (D11 / CAST_SPEC.md).
import * as T from './toon.js';
import { TOTAL, SHOTS, XF, shotAt, camAt, dofAt, actorsAt } from './story.js';
import { TEXTURES } from './textures.js';

const CW = 960, CH = 1600;
const CM_WORLD = 2.25; // original reference full-card world height (m)
const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
const g = cv.getContext('2d', { willReadFrequently: true });
const trimCv = document.createElement('canvas');
const tg = trimCv.getContext('2d');
const seen = new Map();

// Feet anchor in 600x1000 logical coords maps to (300/600 * CW, 975/1000 * CH)
const ANCHOR_X_PX = (300 / 600) * CW;
const ANCHOR_Y_PX = (975 / 1000) * CH;
const PX_PER_METRE = CH / CM_WORLD;

window.TOTAL = TOTAL;
window.texture = (name) => TEXTURES[name]().toDataURL('image/png');
window.textureNames = Object.keys(TEXTURES);
window.castPalette = () => (T.castPalette ? T.castPalette() : {});

function computeTightTrim() {
  const img = g.getImageData(0, 0, CW, CH).data;
  let x0 = CW, y0 = CH, x1 = 0, y1 = 0;
  for (let y = 0; y < CH; y++) {
    const row = y * CW * 4;
    for (let x = 0; x < CW; x++) {
      if (img[row + x * 4 + 3] > 8) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 <= x0 || y1 <= y0) return { x0: 0, y0: 0, w: CW, h: CH };
  // Add 8% safety margin around content bbox (D11)
  const padX = Math.round((x1 - x0) * 0.08);
  const padY = Math.round((y1 - y0) * 0.08);
  x0 = Math.max(0, x0 - padX);
  y0 = Math.max(0, y0 - padY);
  x1 = Math.min(CW - 1, x1 + padX);
  y1 = Math.min(CH - 1, y1 + padY);
  return { x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

const state = (f, sid, newCards) => {
  const C = camAt(f, sid), D = dofAt(f, sid), list = actorsAt(f, T, sid), out = [];
  for (const a of list) {
    let meta = seen.get(a.key);
    if (meta === undefined) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, CW, CH);
      g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
      a.draw({ g });
      const bb = computeTightTrim();
      trimCv.width = bb.w;
      trimCv.height = bb.h;
      tg.clearRect(0, 0, bb.w, bb.h);
      tg.drawImage(cv, bb.x0, bb.y0, bb.w, bb.h, 0, 0, bb.w, bb.h);
      const id = seen.size;
      const anchorX = (ANCHOR_X_PX - bb.x0) / bb.w; // 0..1 across trimmed width
      const anchorY = (ANCHOR_Y_PX - bb.y0) / bb.h; // ~0.95..1.0 from top (or bottom-relative below)
      const cardWm = bb.w / PX_PER_METRE;
      const cardHm = bb.h / PX_PER_METRE;
      // Normalized face region inside trimmed card for qa_still occlusion checks (D9)
      const faceBox = [0.22, 0.08, 0.78, 0.44];
      meta = { id, anchorX: +anchorX.toFixed(4), anchorY: +anchorY.toFixed(4), cardW: +cardWm.toFixed(4), cardH: +cardHm.toFixed(4), pxPerMetre: +PX_PER_METRE.toFixed(2), faceBox };
      seen.set(a.key, meta);
      newCards.push([id, trimCv.toDataURL('image/webp', 0.95)]);
    }
    out.push({ ...meta, who: JSON.parse(a.key)[0], x: a.x, y: a.y, z: a.z, s: a.s || 1 });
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

/** Generate 12 arm poses x 21 expressions regression contact sheet for visual diffing (D11 / CAST_SPEC §6). */
window.exportPoseSheet = (who = 'sam') => {
  const exprs = Object.keys(T.FACES);
  const arms = ['hang', 'hip', 'wave', 'up', 'point', 'hold', 'holdUp', 'staff', 'chin', 'mouth', 'cross', 'thumb'];
  const cw = 150, ch = 220;
  const sc = document.createElement('canvas');
  sc.width = arms.length * cw;
  sc.height = exprs.length * ch;
  const sg = sc.getContext('2d');
  sg.fillStyle = '#242b48';
  sg.fillRect(0, 0, sc.width, sc.height);
  sg.font = 'bold 13px sans-serif';
  exprs.forEach((expr, r) => {
    arms.forEach((arm, c) => {
      const ox = c * cw, oy = r * ch;
      sg.save();
      sg.fillStyle = (r + c) % 2 ? '#2c3556' : '#262e4c';
      sg.fillRect(ox + 2, oy + 2, cw - 4, ch - 4);
      sg.fillStyle = '#d7e2ff';
      sg.fillText(`${expr}/${arm}`, ox + 6, oy + 16);
      T.drawCast(sg, who, ox + cw / 2, oy + ch - 12, 0.25, { expr, L: arm, R: 'hang' });
      sg.restore();
    });
  });
  return { w: sc.width, h: sc.height, exprs: exprs.length, arms: arms.length, dataUrl: sc.toDataURL('image/png') };
};

window.ready = true;
