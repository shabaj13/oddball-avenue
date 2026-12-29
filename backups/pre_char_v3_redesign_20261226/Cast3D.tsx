import React, {useMemo} from 'react';
import * as THREE from 'three';
import {TOON_RAMP} from '../../videos/19_ep6_smart_toaster/PaintedTextures';
import {CHARACTER_PROFILES, type CastWho} from './profiles';
import type {PerfExpr} from './performance';

export type {CastWho};
export type CastExpr = PerfExpr;

const INK_COL = '#0E0D11';
const LIMB_COL = '#0E0D11';

export type LimbPose = {
  armL: [[number, number, number], [number, number, number]];
  armR: [[number, number, number], [number, number, number]];
  legL: [[number, number, number], [number, number, number]];
  legR: [[number, number, number], [number, number, number]];
};

export type CastProps = {
  who: CastWho;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  expr: CastExpr;
  gaze?: [number, number];
  mouthOpen?: number;
  sweat?: boolean;
  sit?: boolean;
  headTilt?: [number, number, number];
  torsoTilt?: [number, number, number];
  limbs?: Partial<LimbPose>;
  coffeeInRight?: boolean;
  goldCardInRight?: boolean;
  friesInRight?: boolean;
  milkshakeInRight?: boolean;
  tabletInLeft?: boolean;
  tabletTex?: THREE.Texture;
  charcoalToastInRight?: boolean;
  toastBitten?: boolean;
  phoneInLeft?: boolean;
  phoneTex?: THREE.Texture;
  receiptInLeft?: boolean;
  receiptTex?: THREE.Texture;
  squash?: [number, number, number];
  /** Legacy prop kept for compatibility; positive now gently lifts/peeks sunglasses. */
  shadesDrop?: number;
  /** Preferred control: -1 peeks down over nose, +1 lifts high onto forehead (canonical SHOCKED look). */
  shadesLift?: number;
  /** When true, renders a pure flat ink silhouette for silhouette-readability testing. */
  silhouetteMode?: boolean;
};

const _cache = new Map<string, THREE.CanvasTexture>();

function makeCanvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const hit = _cache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  _cache.set(key, t);
  return t;
}

function torsoTex(who: CastWho): THREE.CanvasTexture {
  return makeCanvasTex(`cast5_torso_${who}`, 512, 256, (g, w, h) => {
    const cx = w * 0.5;
    if (who === 'mr_zero') {
      g.fillStyle = '#18191C'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.moveTo(cx - 42, 0); g.lineTo(cx + 42, 0); g.lineTo(cx, 138); g.closePath(); g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 4.5; g.stroke();
      g.fillStyle = '#D61F26';
      g.beginPath(); g.moveTo(cx - 11, 8); g.lineTo(cx + 11, 8); g.lineTo(cx + 15, 118); g.lineTo(cx, 146); g.lineTo(cx - 15, 118); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#282A30';
      g.beginPath(); g.moveTo(cx - 42, 0); g.lineTo(cx - 66, 56); g.lineTo(cx - 12, 142); g.lineTo(cx, 138); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx + 42, 0); g.lineTo(cx + 66, 56); g.lineTo(cx + 12, 142); g.lineTo(cx, 138); g.closePath(); g.fill(); g.stroke();
    } else if (who === 'richie') {
      g.fillStyle = '#6A28C6'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.moveTo(cx - 44, 0); g.lineTo(cx + 44, 0); g.lineTo(cx, 130); g.closePath(); g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 4.5; g.stroke();
      // Tailored jacket lapels
      g.fillStyle = '#531DA3';
      g.beginPath(); g.moveTo(cx - 44, 0); g.lineTo(cx - 68, 54); g.lineTo(cx - 12, 138); g.lineTo(cx, 130); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx + 44, 0); g.lineTo(cx + 68, 54); g.lineTo(cx + 12, 138); g.lineTo(cx, 130); g.closePath(); g.fill(); g.stroke();
      // Pocket square & jacket buttons
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.moveTo(cx + 42, 118); g.lineTo(cx + 64, 114); g.lineTo(cx + 60, 128); g.lineTo(cx + 44, 128); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#2B114E';
      g.beginPath(); g.arc(cx, 168, 6, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cx, 198, 6, 0, Math.PI * 2); g.fill();
      // Gold chain & medallion
      g.strokeStyle = INK_COL; g.lineWidth = 15;
      g.beginPath(); g.arc(cx, 24, 56, 0.25, Math.PI - 0.25); g.stroke();
      g.strokeStyle = '#F2B705'; g.lineWidth = 9;
      g.beginPath(); g.arc(cx, 24, 56, 0.25, Math.PI - 0.25); g.stroke();
      g.fillStyle = '#F2B705';
      g.beginPath(); g.arc(cx, 94, 21, 0, Math.PI * 2); g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 4; g.stroke();
      // Back collar chain loop
      g.strokeStyle = '#F2B705'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(26, 26); g.lineTo(100, 26); g.stroke();
      g.beginPath(); g.moveTo(w - 100, 26); g.lineTo(w - 26, 26); g.stroke();
    } else if (who === 'lexi') {
      g.fillStyle = '#6E1FA8'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#232630'; g.fillRect(cx - 38, 0, 76, h);
      g.strokeStyle = INK_COL; g.lineWidth = 5;
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(cx + s * 38, 12); g.lineTo(cx + s * 38, h); g.stroke();
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(cx + s * 58, 165); g.lineTo(cx + s * 92, 195); g.stroke();
      }
      g.fillStyle = '#50157E'; g.fillRect(0, h - 18, w, 18);
    } else if (who === 'timmy') {
      g.fillStyle = '#1FA84F'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#17833C'; g.fillRect(0, h - 22, w, 22);
      g.strokeStyle = INK_COL; g.lineWidth = 5;
      g.beginPath(); g.moveTo(cx - 56, 36); g.quadraticCurveTo(cx, 72, cx + 56, 36); g.stroke();
      for (const s of [-1, 1]) {
        g.strokeStyle = INK_COL; g.lineWidth = 10;
        g.beginPath(); g.moveTo(cx + s * 17, 50); g.quadraticCurveTo(cx + s * 22, 108, cx + s * 18, 148); g.stroke();
        g.strokeStyle = '#F7F5EE'; g.lineWidth = 5;
        g.beginPath(); g.moveTo(cx + s * 17, 50); g.quadraticCurveTo(cx + s * 22, 108, cx + s * 18, 148); g.stroke();
      }
      g.fillStyle = '#1A9143';
      g.beginPath(); g.moveTo(cx - 52, 152); g.lineTo(cx + 52, 152); g.lineTo(cx + 66, 214); g.lineTo(cx - 66, 214); g.closePath();
      g.fill(); g.strokeStyle = INK_COL; g.lineWidth = 4; g.stroke();
    } else if (who === 'bobby') {
      g.fillStyle = '#E62E2D'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#B81E1E'; g.fillRect(0, h - 24, w, 24);
      g.strokeStyle = INK_COL; g.lineWidth = 5.5;
      g.beginPath(); g.moveTo(cx - 60, 34); g.quadraticCurveTo(cx, 74, cx + 60, 34); g.stroke();
      for (const s of [-1, 1]) {
        g.strokeStyle = INK_COL; g.lineWidth = 11;
        g.beginPath(); g.moveTo(cx + s * 18, 52); g.quadraticCurveTo(cx + s * 24, 110, cx + s * 20, 150); g.stroke();
        g.strokeStyle = '#F7F5EE'; g.lineWidth = 5.5;
        g.beginPath(); g.moveTo(cx + s * 18, 52); g.quadraticCurveTo(cx + s * 24, 110, cx + s * 20, 150); g.stroke();
      }
      // Front kangaroo pouch pocket
      g.fillStyle = '#CF2424';
      g.beginPath(); g.moveTo(cx - 56, 150); g.lineTo(cx + 56, 150); g.lineTo(cx + 68, 214); g.lineTo(cx - 68, 214); g.closePath();
      g.fill(); g.strokeStyle = INK_COL; g.lineWidth = 4.5; g.stroke();
    } else {
      // Jack Miller — open blue zip jacket over orange crew tee
      g.fillStyle = '#0077E6'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#FF6B00'; g.fillRect(cx - 42, 0, 84, h);
      g.strokeStyle = INK_COL; g.lineWidth = 5;
      g.beginPath(); g.arc(cx, 32, 34, 0.15, Math.PI - 0.15); g.stroke();
      g.fillStyle = '#005BB5';
      for (const s of [-1, 1]) {
        g.fillRect(cx + s * 42 - (s < 0 ? 12 : 0), 18, 12, h - 18);
        g.beginPath(); g.moveTo(cx + s * 42, 10); g.lineTo(cx + s * 42, h); g.stroke();
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(cx + s * 62, 165); g.lineTo(cx + s * 98, 195); g.stroke();
      }
      g.fillStyle = '#0059B0'; g.fillRect(0, h - 18, cx - 42, 18); g.fillRect(cx + 42, h - 18, w - (cx + 42), 18);
    }
  });
}

function faceTex(who: CastWho, expr: CastExpr, gx: number, gy: number, mouthOpen: number, sweat: boolean): THREE.CanvasTexture {
  const qx = Math.round(gx * 3);
  const qy = Math.round(gy * 3);
  const mo = Math.round(mouthOpen * 4);
  return makeCanvasTex(`cast5_face_${who}_${expr}_${qx}_${qy}_${mo}_${sweat ? 1 : 0}`, 256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const eyeY = who === 'timmy' ? 126 : 122;
    const eyeDx = who === 'timmy' ? 35 : 34;
    const px = qx * 2.8;
    const py = qy * 2.4;

    // Emotional blush / heat flush on cheeks or upper brow
    if (expr === 'rage' || expr === 'angry' || expr === 'frustrated') {
      const rg = g.createRadialGradient(cx, 84, 12, cx, 84, 88);
      rg.addColorStop(0, expr === 'rage' ? 'rgba(235,45,45,0.46)' : 'rgba(235,65,55,0.24)');
      rg.addColorStop(1, 'rgba(235,45,45,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(cx, 84, 88, 0, Math.PI * 2); g.fill();
    } else if (expr === 'sad') {
      const rg = g.createRadialGradient(cx, 92, 10, cx, 92, 92);
      rg.addColorStop(0, 'rgba(110,145,205,0.22)');
      rg.addColorStop(1, 'rgba(110,145,205,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(cx, 92, 92, 0, Math.PI * 2); g.fill();
    }

    // Soft cheek blush + Timmy's signature freckles
    g.fillStyle = expr === 'panic' || expr === 'rage' || expr === 'shocked' ? 'rgba(255,85,80,0.26)' : 'rgba(240,120,115,0.16)';
    for (const s of [-1, 1]) {
      g.beginPath(); g.ellipse(cx + s * 56, 152, 16, 9, 0, 0, Math.PI * 2); g.fill();
      if (who === 'timmy') {
        g.fillStyle = '#8A6238';
        for (const [fx, fy] of [[-9, -2], [-2, 6], [6, -1], [11, 7]]) {
          g.beginPath(); g.arc(cx + s * 54 + fx, 149 + fy, 2.7, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = 'rgba(240,120,115,0.16)';
      }
    }

    // ================= EYES =================
    for (const s of [-1, 1]) {
      const ex = cx + s * eyeDx;
      if (expr === 'blink') {
        g.strokeStyle = INK_COL; g.lineWidth = 7;
        g.beginPath(); g.moveTo(ex - 16, eyeY + 4); g.lineTo(ex + 16, eyeY + 4); g.stroke();
      } else if (expr === 'laughing') {
        g.strokeStyle = INK_COL; g.lineWidth = 7.5;
        g.beginPath(); g.arc(ex, eyeY + 7, 15, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
      } else if (expr === 'halfblink' || expr === 'suspicious') {
        const yOff = expr === 'suspicious' && s > 0 ? -3 : 0;
        const ry = expr === 'suspicious' && s > 0 ? 12 : 7;
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY + 2 + yOff, 17, ry, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 5; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px * 0.9, eyeY + 2 + yOff, 5.0, 0, Math.PI * 2); g.fill();
      } else if (expr === 'shocked' || expr === 'panic' || expr === 'surprised') {
        // Wide white circular eyes with tiny black pupils (CHARACTER_BIBLE shock rule!)
        const rad = expr === 'shocked' ? 23 : expr === 'panic' ? 22 : 20;
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY, rad - 2, rad, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 6.5; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px * 0.65, eyeY + py * 0.65, expr === 'shocked' ? 4.2 : 5.2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(ex + px * 0.65 - 1.5, eyeY + py * 0.65 - 1.5, 1.8, 0, Math.PI * 2); g.fill();
      } else if (expr === 'sad') {
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY + 4, 16, 17, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 5.5; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px * 0.6, eyeY + 6 + py * 0.5, 6.4, 0, Math.PI * 2); g.fill();
        // Glossy tear sheen on lower rim
        g.fillStyle = '#8CD3FF';
        g.beginPath(); g.ellipse(ex - s * 4, eyeY + 17, 5.5, 3.0, 0, 0, Math.PI * 2); g.fill();
      } else if (expr === 'angry' || expr === 'rage' || expr === 'frustrated' || expr === 'happy' || expr === 'excited' || expr === 'confused' || expr === 'nervous' || expr === 'dazed') {
        const ry = expr === 'rage' || expr === 'excited' ? 23 : expr === 'confused' ? (s < 0 ? 22 : 14) : expr === 'frustrated' ? 16 : expr === 'happy' ? 19 : 20;
        const rx = expr === 'excited' ? 19 : 18;
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY, rx, ry, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 6.2; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px, eyeY + py, expr === 'frustrated' ? 5.6 : 6.4, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(ex + px - 2, eyeY + py - 2, expr === 'excited' ? 4.0 : 2.5, 0, Math.PI * 2); g.fill();
      } else {
        // Classic cool deadpan / neutral / smug half-lidded eyes
        g.save();
        g.beginPath(); g.rect(ex - 24, eyeY - 3, 48, 34); g.clip();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY, 16, 19, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 5.5; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px, eyeY + 4 + py * 0.5, 6.2, 0, Math.PI * 2); g.fill();
        g.restore();
        g.strokeStyle = INK_COL; g.lineWidth = 6.5;
        g.beginPath(); g.moveTo(ex - 19, eyeY - 3); g.lineTo(ex + 19, eyeY - 3); g.stroke();
      }
    }

    // ================= EYEBROWS =================
    // Shift Richie's brows higher so they read cleanly ABOVE his sunglasses rims!
    const browLift = who === 'richie' ? -13 : 0;
    for (const s of [-1, 1]) {
      const bx0 = cx + s * 16;
      const bx1 = cx + s * 52;
      g.strokeStyle = INK_COL;
      g.lineWidth = who === 'bobby' ? 9.5 : 8.5;
      if (expr === 'rage' || expr === 'angry') {
        g.beginPath(); g.moveTo(bx0, eyeY - (expr === 'rage' ? 16 : 19) + browLift); g.lineTo(bx1, eyeY - 35 + browLift); g.stroke();
      } else if (expr === 'frustrated') {
        g.beginPath(); g.moveTo(bx0, eyeY - 19 + browLift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 29 + browLift, bx1, eyeY - 30 + browLift); g.stroke();
      } else if (expr === 'sad') {
        g.beginPath(); g.moveTo(bx0, eyeY - 30 + browLift); g.lineTo(bx1, eyeY - 17 + browLift); g.stroke();
      } else if (expr === 'confused') {
        if (s > 0) {
          g.beginPath(); g.moveTo(bx0, eyeY - 30 + browLift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 42 + browLift, bx1, eyeY - 27 + browLift); g.stroke();
        } else {
          g.beginPath(); g.moveTo(bx0, eyeY - 20 + browLift); g.lineTo(bx1, eyeY - 17 + browLift); g.stroke();
        }
      } else if (expr === 'suspicious') {
        if (s > 0) {
          g.beginPath(); g.moveTo(bx0, eyeY - 28 + browLift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 38 + browLift, bx1, eyeY - 25 + browLift); g.stroke();
        } else {
          g.beginPath(); g.moveTo(bx0, eyeY - 17 + browLift); g.lineTo(bx1, eyeY - 19 + browLift); g.stroke();
        }
      } else if (expr === 'shocked' || expr === 'surprised' || expr === 'panic' || expr === 'nervous') {
        const extra = expr === 'shocked' ? -12 : expr === 'surprised' ? -10 : expr === 'panic' ? -9 : -2;
        g.beginPath(); g.moveTo(bx0, eyeY - 31 + extra + browLift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 40 + extra + browLift, bx1, eyeY - 24 + extra + browLift); g.stroke();
      } else if (expr === 'smirk' || expr === 'smug') {
        if (s > 0) {
          g.beginPath(); g.moveTo(bx0, eyeY - 29 + browLift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 39 + browLift, bx1, eyeY - 27 + browLift); g.stroke();
        } else {
          g.beginPath(); g.moveTo(bx0, eyeY - 19 + browLift); g.lineTo(bx1, eyeY - 21 + browLift); g.stroke();
        }
      } else if (expr === 'happy' || expr === 'laughing' || expr === 'excited') {
        g.beginPath(); g.moveTo(bx0, eyeY - 28 + browLift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 39 + browLift, bx1, eyeY - 26 + browLift); g.stroke();
      } else {
        g.beginPath(); g.moveTo(bx0, eyeY - 22 + browLift); g.lineTo(bx1, eyeY - 24 + browLift); g.stroke();
      }
    }

    // ================= MOUTHS (always lip-sync aware!) =================
    const my = 173;
    g.strokeStyle = INK_COL;
    g.lineWidth = 6;
    if (expr === 'rage' || expr === 'angry' || expr === 'frustrated') {
      const hShout = (expr === 'frustrated' ? 18 : 22) + mouthOpen * 18;
      g.fillStyle = '#5B111C';
      g.beginPath(); g.roundRect(cx - 28, my - 10, 56, hShout, 8); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF';
      g.fillRect(cx - 24, my - 8, 48, 9);
      if (mouthOpen > 0.35 || expr === 'rage') {
        g.fillStyle = '#E8747C';
        g.beginPath(); g.ellipse(cx, my + hShout - 16, 14, 6, 0, 0, Math.PI * 2); g.fill();
      }
    } else if (expr === 'shocked' || expr === 'panic' || expr === 'dazed') {
      const ry = expr === 'shocked' ? 23 : 19;
      g.fillStyle = '#6E1E2B';
      g.beginPath(); g.ellipse(cx, my + 5, 16, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#E8747C';
      g.beginPath(); g.ellipse(cx, my + 14, 9, 6, 0, 0, Math.PI * 2); g.fill();
    } else if (expr === 'surprised') {
      g.fillStyle = '#6E1E2B';
      g.beginPath(); g.ellipse(cx, my + 3, 13, 14 + mouthOpen * 5, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (mouthOpen > 0.20) {
      const rx = 13 + mouthOpen * 10;
      const ry = 6 + mouthOpen * 12;
      g.fillStyle = '#6E1E2B';
      g.beginPath(); g.ellipse(cx, my + 2, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      if (mouthOpen > 0.45) {
        g.fillStyle = '#FFFFFF';
        g.fillRect(cx - rx * 0.55, my - ry * 0.65, rx * 1.1, 6);
      }
      g.fillStyle = '#E8747C';
      g.beginPath(); g.ellipse(cx, my + ry * 0.52, rx * 0.55, ry * 0.35, 0, 0, Math.PI * 2); g.fill();
    } else if (expr === 'laughing' || expr === 'excited') {
      g.fillStyle = '#6E1E2B';
      g.beginPath(); g.arc(cx, my - 2, 24, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF';
      g.fillRect(cx - 20, my - 1, 40, 7);
    } else if (expr === 'sad') {
      g.beginPath(); g.arc(cx, my + 22, 20, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
    } else if (expr === 'confused' || expr === 'nervous') {
      g.beginPath();
      g.moveTo(cx - 22, my + 4);
      g.quadraticCurveTo(cx - 12, my - 5, cx - 3, my + 4);
      g.quadraticCurveTo(cx + 6, my + 12, cx + 14, my + 1);
      g.quadraticCurveTo(cx + 20, my - 5, cx + 25, my + 3);
      g.stroke();
    } else if (expr === 'smirk' || expr === 'smug' || expr === 'happy') {
      g.beginPath(); g.moveTo(cx - 18, my + 2); g.quadraticCurveTo(cx + 2, my + (expr === 'happy' ? 16 : 11), cx + 22, my - 4); g.stroke();
    } else {
      g.beginPath(); g.moveTo(cx - 15, my + 3); g.quadraticCurveTo(cx, my + 5, cx + 16, my + 1); g.stroke();
    }

    // Sweat drop (nervous/frustrated/shocked/panic)
    if (sweat) {
      const sx = cx - 58, sy = 76;
      g.fillStyle = '#8AD2F4';
      g.strokeStyle = INK_COL; g.lineWidth = 4.5;
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(sx + 15, sy + 20, sx + 9, sy + 31);
      g.quadraticCurveTo(sx, sy + 38, sx - 9, sy + 31);
      g.quadraticCurveTo(sx - 15, sy + 20, sx, sy);
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.ellipse(sx - 3, sy + 24, 2.5, 4.5, -0.2, 0, Math.PI * 2); g.fill();
    }

    // Comic anger vein / shock burst ticks above brow
    if (expr === 'rage' || expr === 'shocked') {
      g.strokeStyle = expr === 'rage' ? '#E62E2D' : INK_COL;
      g.lineWidth = 5;
      for (const [x0, y0, x1, y1] of [[cx + 62, 58, cx + 76, 46], [cx + 66, 74, cx + 82, 72], [cx - 64, 58, cx - 78, 46]]) {
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      }
    }
  });
}

const _up = new THREE.Vector3(0, 1, 0);

const InkTube: React.FC<{a: [number, number, number]; b: [number, number, number]; r?: number}> = ({a, b, r = 0.028}) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = Math.max(0.01, dir.length());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize());
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[r, r, len, 10]} />
      <meshBasicMaterial color={LIMB_COL} />
    </mesh>
  );
};

const HairTuft: React.FC<{pos: [number, number, number]; rot?: [number, number, number]; scale?: [number, number, number]; color: string; sil?: boolean}> = ({pos, rot = [0, 0, 0], scale = [1, 1, 1], color, sil}) => (
  <group position={pos} rotation={rot} scale={scale}>
    <mesh><sphereGeometry args={[0.085, 14, 10]} />{sil ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color={color} gradientMap={TOON_RAMP} />}</mesh>
    {!sil && <mesh scale={1.09}><sphereGeometry args={[0.085, 14, 10]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
  </group>
);

const HandOrb: React.FC<{
  pos: [number, number, number];
  radius?: number;
  sil?: boolean;
  watchGold?: boolean;
  coffee?: boolean;
  goldCard?: boolean;
  fries?: boolean;
  milkshake?: boolean;
  tablet?: boolean;
  tabletTex?: THREE.Texture;
  charcoalToast?: boolean;
  toastBitten?: boolean;
  phone?: boolean;
  phoneTex?: THREE.Texture;
  receipt?: boolean;
  receiptTex?: THREE.Texture;
}> = ({pos, radius = 0.056, sil, watchGold, coffee, goldCard, fries, milkshake, tablet, tabletTex, charcoalToast, toastBitten, phone, phoneTex, receipt, receiptTex}) => (
  <group position={pos}>
    <mesh>
      <sphereGeometry args={[radius, 14, 12]} />
      {sil ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#FBF9F4" gradientMap={TOON_RAMP} />}
    </mesh>
    {!sil && (
      <mesh scale={1.16}>
        <sphereGeometry args={[radius, 14, 12]} />
        <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
      </mesh>
    )}
    {/* Richie's signature left-wrist gold watch */}
    {watchGold && !sil && (
      <mesh position={[0, -0.02, -0.015]} rotation={[0.45, 0, 0.25]}>
        <torusGeometry args={[0.036, 0.012, 8, 16]} />
        <meshToonMaterial color="#F2B705" gradientMap={TOON_RAMP} />
      </mesh>
    )}
    {coffee && (
      <group position={[0.04, 0.04, 0.04]} rotation={[0.08, 0, -0.14]}>
        <mesh><cylinderGeometry args={[0.058, 0.042, 0.14, 16]} /><meshToonMaterial color="#9C6644" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.07, 1.04, 1.07]}><cylinderGeometry args={[0.058, 0.042, 0.14, 16]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.064, 0.062, 0.022, 16]} /><meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} /></mesh>
      </group>
    )}
    {goldCard && (
      <group position={[0.04, 0.03, 0.05]} rotation={[-0.25, -0.2, 0.1]}>
        <mesh><boxGeometry args={[0.17, 0.105, 0.014]} /><meshToonMaterial color="#F7C738" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.04, 1.06, 1.2]}><boxGeometry args={[0.17, 0.105, 0.014]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        <mesh position={[-0.042, 0.01, 0.009]}><boxGeometry args={[0.036, 0.026, 0.004]} /><meshBasicMaterial color="#FFF8DC" /></mesh>
        <mesh position={[0.025, 0.01, 0.009]}><boxGeometry args={[0.065, 0.014, 0.004]} /><meshBasicMaterial color="#D61F26" /></mesh>
      </group>
    )}
    {fries && (
      <group position={[0.02, 0.06, 0.04]} rotation={[0.1, 0, -0.08]}>
        <mesh><boxGeometry args={[0.12, 0.11, 0.07]} /><meshToonMaterial color="#E62E2D" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.06, 1.06, 1.08]}><boxGeometry args={[0.12, 0.11, 0.07]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        {[-0.038, -0.012, 0.014, 0.04].map((fx, i) => (
          <mesh key={i} position={[fx, 0.075, 0]} rotation={[0, 0, fx * -2.2]}>
            <boxGeometry args={[0.020, 0.095, 0.020]} />
            <meshToonMaterial color="#FFD23F" gradientMap={TOON_RAMP} />
          </mesh>
        ))}
      </group>
    )}
    {milkshake && (
      <group position={[0.03, 0.06, 0.05]} rotation={[0.08, 0, -0.10]}>
        <mesh><cylinderGeometry args={[0.052, 0.038, 0.16, 14]} /><meshToonMaterial color="#FF9EBB" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.07, 1.04, 1.07]}><cylinderGeometry args={[0.052, 0.038, 0.16, 14]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        <mesh position={[0, 0.09, 0]}><sphereGeometry args={[0.050, 12, 10]} /><meshToonMaterial color="#FFF8EE" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.145, 0]}><sphereGeometry args={[0.016, 8, 8]} /><meshToonMaterial color="#E62E2D" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0.015, 0.16, 0]} rotation={[0.22, 0, -0.12]}><cylinderGeometry args={[0.008, 0.008, 0.16, 8]} /><meshToonMaterial color="#FF3B4D" gradientMap={TOON_RAMP} /></mesh>
      </group>
    )}
    {tablet && (
      <group position={[-0.04, 0.08, 0.10]} rotation={[-0.25, 0.2, 0.08]}>
        <mesh><boxGeometry args={[0.28, 0.22, 0.024]} /><meshToonMaterial color="#252834" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.04, 1.05, 1.1]}><boxGeometry args={[0.28, 0.22, 0.024]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        {tabletTex && <mesh position={[0, 0, 0.014]}><planeGeometry args={[0.24, 0.18]} /><meshBasicMaterial map={tabletTex} /></mesh>}
      </group>
    )}
    {charcoalToast && (
      <group position={[0.04, 0.08, 0.05]} rotation={[0.10, -0.15, -0.16]}>
        <mesh><boxGeometry args={[0.15, toastBitten ? 0.11 : 0.15, 0.028]} /><meshToonMaterial color="#1F1C1E" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.07, 1.07, 1.25]}><boxGeometry args={[0.15, toastBitten ? 0.11 : 0.15, 0.028]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        <mesh position={[0, toastBitten ? 0.05 : 0.072, 0]} scale={[1.05, 0.52, 0.28]}>
          <sphereGeometry args={[0.082, 12, 10]} /><meshToonMaterial color="#2A2628" gradientMap={TOON_RAMP} />
        </mesh>
        <mesh position={[-0.03, 0.01, 0.016]}><boxGeometry args={[0.035, 0.02, 0.004]} /><meshBasicMaterial color="#4A4548" /></mesh>
        <mesh position={[0.03, -0.03, 0.016]}><boxGeometry args={[0.028, 0.02, 0.004]} /><meshBasicMaterial color="#585256" /></mesh>
      </group>
    )}
    {phone && (
      <group position={[-0.04, 0.07, 0.09]} rotation={[-0.18, 0.22, 0.10]}>
        <mesh><boxGeometry args={[0.11, 0.20, 0.018]} /><meshToonMaterial color="#161820" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.07, 1.05, 1.18]}><boxGeometry args={[0.11, 0.20, 0.018]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        {phoneTex && <mesh position={[0, 0, 0.011]}><planeGeometry args={[0.092, 0.172]} /><meshBasicMaterial map={phoneTex} /></mesh>}
      </group>
    )}
    {receipt && (
      <group position={[-0.05, 0.08, 0.08]} rotation={[-0.10, 0.18, 0.14]}>
        <mesh><boxGeometry args={[0.16, 0.28, 0.010]} /><meshToonMaterial color="#FCFBF5" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.05, 1.04, 1.3]}><boxGeometry args={[0.16, 0.28, 0.010]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        {receiptTex && <mesh position={[0, 0, 0.007]}><planeGeometry args={[0.142, 0.256]} /><meshBasicMaterial map={receiptTex} /></mesh>}
      </group>
    )}
  </group>
);

const ShoeMesh: React.FC<{pos: [number, number, number]; color: string; shoeScale: [number, number, number]; stripe?: boolean; sil?: boolean}> = ({pos, color, shoeScale, stripe, sil}) => (
  <group position={pos}>
    <group position={[0, 0.046, 0.055]} scale={shoeScale}>
      <mesh castShadow receiveShadow><sphereGeometry args={[0.072, 18, 14]} />{sil ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color={color} gradientMap={TOON_RAMP} />}</mesh>
      {!sil && <mesh scale={[1.08, 1.14, 1.06]}><sphereGeometry args={[0.072, 18, 14]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
      {stripe && !sil && (
        <mesh position={[0, -0.025, 0.02]} scale={[1.04, 0.32, 0.92]}>
          <sphereGeometry args={[0.070, 14, 10]} />
          <meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} />
        </mesh>
      )}
    </group>
  </group>
);

export const Cast3D: React.FC<CastProps> = ({
  who, position, rotation = [0, 0, 0], scale = 1, expr,
  gaze = [0, 0], mouthOpen = 0, sweat = false, sit = false,
  headTilt = [0, 0, 0], torsoTilt = [0, 0, 0], limbs,
  coffeeInRight = false, goldCardInRight = false, friesInRight = false,
  milkshakeInRight = false, tabletInLeft = false, tabletTex,
  charcoalToastInRight = false, toastBitten = false, phoneInLeft = false, phoneTex, receiptInLeft = false, receiptTex,
  squash = [1, 1, 1], shadesDrop = 0, shadesLift, silhouetteMode = false,
}) => {
  const sil = CHARACTER_PROFILES[who].silhouette;
  const tTex = useMemo(() => torsoTex(who), [who]);
  const fTex = useMemo(() => faceTex(who, expr, gaze[0], gaze[1], mouthOpen, sweat), [who, expr, gaze[0], gaze[1], mouthOpen, sweat]);

  const shoeCol = sil.palette.shoe;
  const hasWhiteSole = who === 'bobby' || who === 'jack' || who === 'timmy' || who === 'lexi';

  const effScale = scale * sil.heightScale;
  const hipY = sit ? sil.hipY * 0.66 : sil.hipY;
  const shL: [number, number, number] = [-sil.shoulderX, sil.shoulderY, 0.02];
  const shR: [number, number, number] = [sil.shoulderX, sil.shoulderY, 0.02];
  const hL: [number, number, number] = [-sil.hipX, 0.02, 0.0];
  const hR: [number, number, number] = [sil.hipX, 0.02, 0.0];

  // Legs adapt cleanly to each character's hipY so shoes always plant flush at Y=0!
  const footY = -(hipY - 0.002);
  const kneeY = footY * 0.50;
  const defaultLimbs: LimbPose = {
    armL: [[-sil.shoulderX - 0.09, sil.shoulderY - 0.17, 0.05], [-sil.shoulderX - 0.05, 0.05, 0.08]],
    armR: [[sil.shoulderX + 0.09, sil.shoulderY - 0.17, 0.05], [sil.shoulderX + 0.05, 0.05, 0.08]],
    legL: [[-sil.hipX - 0.01, kneeY, 0.02], [-sil.hipX - 0.01, footY, 0.02]],
    legR: [[sil.hipX + 0.01, kneeY, 0.02], [sil.hipX + 0.01, footY, 0.02]],
  };
  const L: LimbPose = {
    armL: limbs?.armL ?? defaultLimbs.armL,
    armR: limbs?.armR ?? defaultLimbs.armR,
    legL: limbs?.legL ?? defaultLimbs.legL,
    legR: limbs?.legR ?? defaultLimbs.legR,
  };

  // Compute sunglasses lift cleanly (+1 = up on forehead like SHOCKED ref sheet; -1 = peeking down)
  const resolvedLift = shadesLift !== undefined ? shadesLift : (shadesDrop > 0 ? -Math.min(1, shadesDrop) : 0);
  const shadesY = 0.016 + resolvedLift * 0.095;
  const shadesRotX = resolvedLift > 0 ? -resolvedLift * 0.35 : -resolvedLift * 0.25;

  return (
    <group position={position} rotation={rotation} scale={[effScale * squash[0], effScale * squash[1], effScale * squash[2]]}>
      <group position={[0, hipY, 0]}>
        {!sit && (
          <>
            <InkTube a={hL} b={L.legL[0]} r={sil.legRadius} />
            <mesh position={L.legL[0]}><sphereGeometry args={[sil.legRadius, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
            <InkTube a={L.legL[0]} b={L.legL[1]} r={sil.legRadius * 0.96} />
            <ShoeMesh pos={L.legL[1]} color={shoeCol} shoeScale={sil.shoeScale} stripe={hasWhiteSole} sil={silhouetteMode} />

            <InkTube a={hR} b={L.legR[0]} r={sil.legRadius} />
            <mesh position={L.legR[0]}><sphereGeometry args={[sil.legRadius, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
            <InkTube a={L.legR[0]} b={L.legR[1]} r={sil.legRadius * 0.96} />
            <ShoeMesh pos={L.legR[1]} color={shoeCol} shoeScale={sil.shoeScale} stripe={hasWhiteSole} sil={silhouetteMode} />
          </>
        )}

        <group rotation={torsoTilt}>
          {/* CHARACTER-PROPORTIONED TORSO */}
          <group position={[0, sil.torsoY, 0]} scale={[sil.torsoWidthMul, 1, sil.torsoDepthMul]}>
            <mesh rotation={[0, -Math.PI * 0.5, 0]} castShadow>
              <capsuleGeometry args={[sil.torsoRadius, sil.torsoLen, 12, 24]} />
              {silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial map={tTex} gradientMap={TOON_RAMP} />}
            </mesh>
            {!silhouetteMode && (
              <mesh scale={1.06}>
                <capsuleGeometry args={[sil.torsoRadius, sil.torsoLen, 12, 24]} />
                <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
              </mesh>
            )}
          </group>

          {/* Richie's tailored broad suit shoulder pads (instant silhouette recognition!) */}
          {who === 'richie' && (
            <group position={[0, sil.shoulderY + 0.01, 0]}>
              {[-1, 1].map((s) => (
                <group key={'pad' + s} position={[s * 0.145, 0, 0]} scale={[1.28, 0.72, 0.95]}>
                  <mesh>{<sphereGeometry args={[0.088, 14, 10]} />}{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#6A28C6" gradientMap={TOON_RAMP} />}</mesh>
                  {!silhouetteMode && <mesh scale={1.09}><sphereGeometry args={[0.088, 14, 10]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                </group>
              ))}
            </group>
          )}

          {/* Hoodie back hood bump for Bobby & Timmy (canonical side/back silhouette!) */}
          {(who === 'bobby' || who === 'timmy') && (
            <group position={[0, sil.shoulderY + 0.04, -0.155]} rotation={[0.42, 0, 0]} scale={[1.28, 0.78, 0.92]}>
              <mesh><sphereGeometry args={[0.105, 14, 10]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color={sil.palette.primary} gradientMap={TOON_RAMP} />}</mesh>
              {!silhouetteMode && <mesh scale={1.08}><sphereGeometry args={[0.105, 14, 10]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
            </group>
          )}

          {/* ARMS */}
          <InkTube a={shL} b={L.armL[0]} r={sil.armRadius} />
          <mesh position={L.armL[0]}><sphereGeometry args={[sil.armRadius, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
          <InkTube a={L.armL[0]} b={L.armL[1]} r={sil.armRadius * 0.95} />
          <HandOrb pos={L.armL[1]} radius={sil.handRadius} sil={silhouetteMode} watchGold={who === 'richie'} tablet={tabletInLeft} tabletTex={tabletTex} phone={phoneInLeft} phoneTex={phoneTex} receipt={receiptInLeft} receiptTex={receiptTex} />

          <InkTube a={shR} b={L.armR[0]} r={sil.armRadius} />
          <mesh position={L.armR[0]}><sphereGeometry args={[sil.armRadius, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
          <InkTube a={L.armR[0]} b={L.armR[1]} r={sil.armRadius * 0.95} />
          <HandOrb pos={L.armR[1]} radius={sil.handRadius} sil={silhouetteMode} coffee={coffeeInRight} goldCard={goldCardInRight} fries={friesInRight} milkshake={milkshakeInRight} charcoalToast={charcoalToastInRight} toastBitten={toastBitten} />

          {/* HEAD + EARS + CURVED FACE + CHARACTER-SPECIFIC HAIR/ACCESSORIES */}
          <group position={[0, sil.headY, 0]} rotation={headTilt}>
            <group scale={sil.headScale}>
              <mesh>
                <sphereGeometry args={[0.248, 28, 22]} />
                {silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#FBF9F4" gradientMap={TOON_RAMP} />}
              </mesh>
              {!silhouetteMode && (
                <mesh scale={1.055}>
                  <sphereGeometry args={[0.248, 28, 22]} />
                  <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
                </mesh>
              )}
              {sil.ears && [-1, 1].map((s) => (
                <group key={'ear' + s} position={[s * 0.244, -0.015, -0.012]} scale={[0.58, 0.92, 0.62]}>
                  <mesh><sphereGeometry args={[0.056, 12, 10]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#FBF9F4" gradientMap={TOON_RAMP} />}</mesh>
                  {!silhouetteMode && <mesh scale={1.16}><sphereGeometry args={[0.056, 12, 10]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                </group>
              ))}
              {!silhouetteMode && (
                <mesh renderOrder={2}>
                  <sphereGeometry args={[0.252, 24, 18, Math.PI * 0.5 - 0.64, 1.28, Math.PI * 0.5 - 0.62, 1.22]} />
                  <meshBasicMaterial map={fTex} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
                </mesh>
              )}
            </group>

            {who === 'mr_zero' && (
              <group position={[0, 0.082, -0.022]} rotation={[-0.18, 0, 0]}>
                <mesh scale={[1.01, 0.88, 1.05]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#141418" gradientMap={TOON_RAMP} />}</mesh>
                {!silhouetteMode && <mesh scale={[1.06, 0.93, 1.10]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                <HairTuft pos={[0, 0.135, 0.165]} rot={[0.20, 0, 0]} scale={[1.28, 0.36, 0.72]} color="#141418" sil={silhouetteMode} />
                <HairTuft pos={[-0.08, 0.155, 0.135]} rot={[0.18, 0.2, 0.28]} scale={[0.95, 0.38, 0.68]} color="#141418" sil={silhouetteMode} />
                <HairTuft pos={[0.08, 0.155, 0.135]} rot={[0.18, -0.2, -0.28]} scale={[0.95, 0.38, 0.68]} color="#141418" sil={silhouetteMode} />
              </group>
            )}

            {who === 'richie' && (
              <group>
                {/* Sleek sculpted pompadour wave matching OA_CHAR_04_RichieRich_Ref_v1.jpg */}
                <group position={[0, 0.082, -0.020]} rotation={[-0.18, 0, 0]}>
                  <mesh scale={[1.02, 0.88, 1.04]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#18181C" gradientMap={TOON_RAMP} />}</mesh>
                  {!silhouetteMode && <mesh scale={[1.07, 0.93, 1.09]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                  <HairTuft pos={[0.05, 0.195, 0.125]} rot={[0.18, -0.15, -0.26]} scale={[1.45, 0.58, 0.88]} color="#18181C" sil={silhouetteMode} />
                  <HairTuft pos={[-0.08, 0.165, 0.138]} rot={[0.18, 0.15, 0.25]} scale={[1.08, 0.44, 0.72]} color="#18181C" sil={silhouetteMode} />
                  <HairTuft pos={[0.145, 0.168, 0.04]} rot={[0.10, -0.28, -0.45]} scale={[0.85, 0.40, 0.70]} color="#18181C" sil={silhouetteMode} />
                </group>
                {/* Iconic sunglasses with gold temple arms — lift UP onto forehead on shock! */}
                {!silhouetteMode && (
                  <group position={[0, shadesY, 0.242]} rotation={[shadesRotX, 0, 0]}>
                    {[-0.068, 0.068].map((lx, i) => (
                      <group key={i} position={[lx, 0, 0]}>
                        <mesh rotation={[Math.PI * 0.5, 0, 0]} scale={[1.18, 1.0, 0.86]}><cylinderGeometry args={[0.048, 0.048, 0.010, 16]} /><meshBasicMaterial color="#111116" /></mesh>
                        <mesh rotation={[Math.PI * 0.5, 0, 0]} scale={[1.28, 1.12, 0.96]}><cylinderGeometry args={[0.048, 0.048, 0.010, 16]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                        {/* Subtle specular slash across dark lens */}
                        <mesh position={[-0.016, 0.012, 0.007]} rotation={[0, 0, 0.55]}><planeGeometry args={[0.010, 0.046]} /><meshBasicMaterial color="#464A5C" /></mesh>
                      </group>
                    ))}
                    <mesh position={[0, 0.022, 0.003]}><boxGeometry args={[0.24, 0.012, 0.009]} /><meshBasicMaterial color="#111116" /></mesh>
                    {/* Gold temple arms */}
                    {[-0.125, 0.125].map((tx, i) => (
                      <mesh key={'arm' + i} position={[tx, 0.018, -0.075]}><boxGeometry args={[0.010, 0.014, 0.15]} /><meshToonMaterial color="#F2B705" gradientMap={TOON_RAMP} /></mesh>
                    ))}
                  </group>
                )}
              </group>
            )}

            {who === 'lexi' && (
              <group position={[0, 0.080, -0.018]} rotation={[-0.16, 0, 0]}>
                <mesh scale={[1.05, 0.89, 1.06]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.51]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#1A1A1F" gradientMap={TOON_RAMP} />}</mesh>
                {!silhouetteMode && <mesh scale={[1.10, 0.94, 1.11]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.51]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                <HairTuft pos={[-0.07, 0.145, 0.16]} rot={[0.22, 0.15, 0.30]} scale={[1.28, 0.45, 0.72]} color="#1A1A1F" sil={silhouetteMode} />
                <HairTuft pos={[0.06, 0.155, 0.15]} rot={[0.20, -0.15, -0.25]} scale={[0.98, 0.40, 0.68]} color="#1A1A1F" sil={silhouetteMode} />
                <mesh position={[0, 0.205, -0.14]} rotation={[0.45, 0, 0]}><torusGeometry args={[0.056, 0.022, 10, 18]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#6E1FA8" gradientMap={TOON_RAMP} />}</mesh>
                <group position={[0, 0.16, -0.20]} rotation={[-0.55, 0, 0]}>
                  <mesh scale={[0.75, 1.5, 0.75]}><sphereGeometry args={[0.11, 16, 12]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#1A1A1F" gradientMap={TOON_RAMP} />}</mesh>
                  {!silhouetteMode && <mesh scale={[0.82, 1.57, 0.82]}><sphereGeometry args={[0.11, 16, 12]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                </group>
              </group>
            )}

            {who === 'timmy' && (
              <group position={[0, 0.080, -0.020]} rotation={[-0.18, 0, 0]}>
                <mesh scale={[1.09, 0.90, 1.07]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#B68D5C" gradientMap={TOON_RAMP} />}</mesh>
                {!silhouetteMode && <mesh scale={[1.14, 0.95, 1.12]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                {/* Distinct spiky youthful sandy hair silhouette */}
                <HairTuft pos={[-0.12, 0.18, 0.11]} rot={[0.22, 0.25, 0.55]} scale={[1.28, 0.56, 0.82]} color="#B68D5C" sil={silhouetteMode} />
                <HairTuft pos={[0.0, 0.22, 0.09]} rot={[0.15, 0, -0.18]} scale={[1.38, 0.62, 0.85]} color="#B68D5C" sil={silhouetteMode} />
                <HairTuft pos={[0.14, 0.185, 0.10]} rot={[0.20, -0.25, -0.55]} scale={[1.22, 0.54, 0.80]} color="#B68D5C" sil={silhouetteMode} />
                <HairTuft pos={[0.08, 0.20, -0.12]} rot={[-0.25, 0, -0.35]} scale={[1.12, 0.52, 0.80]} color="#B68D5C" sil={silhouetteMode} />
              </group>
            )}

            {who === 'bobby' && (
              <group>
                {/* Canonical Bobby backwards orange cap + snapback arch + dark-brown hair tuft! */}
                <group position={[0, 0.095, -0.01]} rotation={[-0.14, 0, 0]}>
                  <mesh scale={[1.07, 0.90, 1.06]}><sphereGeometry args={[0.246, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.53]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#F27D16" gradientMap={TOON_RAMP} />}</mesh>
                  {!silhouetteMode && <mesh scale={[1.12, 0.95, 1.11]}><sphereGeometry args={[0.246, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.53]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                  {/* Top cap button */}
                  <mesh position={[0, 0.226, 0]}><sphereGeometry args={[0.028, 10, 8]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#F27D16" gradientMap={TOON_RAMP} />}</mesh>
                  {/* Pronounced backwards brim projecting clearly behind head */}
                  <group position={[0, 0.025, -0.28]} rotation={[0.24, 0, 0]}>
                    <mesh scale={[1.08, 0.14, 1.28]}><cylinderGeometry args={[0.175, 0.185, 0.085, 18]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#F27D16" gradientMap={TOON_RAMP} />}</mesh>
                    {!silhouetteMode && <mesh scale={[1.14, 0.24, 1.33]}><cylinderGeometry args={[0.175, 0.185, 0.085, 18]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                  </group>
                  {/* Front snapback strap + rounded dark hair tuft popping out of opening */}
                  {!silhouetteMode && (
                    <>
                      <mesh position={[0, 0.032, 0.252]}><boxGeometry args={[0.145, 0.030, 0.022]} /><meshToonMaterial color="#C85E0B" gradientMap={TOON_RAMP} /></mesh>
                      <mesh position={[0, 0.068, 0.228]} scale={[0.92, 0.56, 0.42]}><sphereGeometry args={[0.088, 14, 10]} /><meshToonMaterial color="#3B281B" gradientMap={TOON_RAMP} /></mesh>
                    </>
                  )}
                  <HairTuft pos={[-0.035, 0.125, 0.238]} rot={[-0.18, 0.12, 0.35]} scale={[0.72, 0.42, 0.56]} color="#3B281B" sil={silhouetteMode} />
                  <HairTuft pos={[0.042, 0.122, 0.236]} rot={[-0.18, -0.12, -0.32]} scale={[0.68, 0.38, 0.54]} color="#3B281B" sil={silhouetteMode} />
                </group>
                {/* Lower back hair peeking below backwards cap */}
                <mesh position={[0, 0.055, -0.055]} scale={[1.03, 0.48, 0.96]}>
                  <sphereGeometry args={[0.240, 20, 14, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.42]} />
                  {silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#3B281B" gradientMap={TOON_RAMP} />}
                </mesh>
              </group>
            )}

            {who === 'jack' && (
              <group position={[0, 0.082, -0.020]} rotation={[-0.18, 0, 0]}>
                <mesh scale={[1.03, 0.88, 1.05]}><sphereGeometry args={[0.248, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#4A3525" gradientMap={TOON_RAMP} />}</mesh>
                {!silhouetteMode && <mesh scale={[1.08, 0.93, 1.10]}><sphereGeometry args={[0.248, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                {/* Relaxed tousled side-swept hair curls matching OA_CHAR_01_JackMiller_Ref_v1.jpg */}
                <HairTuft pos={[-0.085, 0.175, 0.12]} rot={[0.22, 0.22, 0.36]} scale={[1.24, 0.48, 0.78]} color="#4A3525" sil={silhouetteMode} />
                <HairTuft pos={[0.025, 0.20, 0.105]} rot={[0.18, -0.1, -0.20]} scale={[1.32, 0.52, 0.82]} color="#4A3525" sil={silhouetteMode} />
                <HairTuft pos={[0.12, 0.165, 0.12]} rot={[0.20, -0.22, -0.45]} scale={[1.10, 0.46, 0.76]} color="#4A3525" sil={silhouetteMode} />
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
