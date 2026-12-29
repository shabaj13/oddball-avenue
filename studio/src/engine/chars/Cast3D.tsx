import React, {useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useFrame} from '@react-three/fiber';
import {TOON_RAMP} from '../../videos/19_ep6_smart_toaster/PaintedTextures';
import {CHARACTER_PROFILES, type CastWho} from './profiles';
import type {PerfExpr} from './performance';
import {createInkOutlineMat, createOddballToonMat, findSceneKeyLightDir} from './OddballToon';

export type {CastWho};
export type CastExpr = PerfExpr;

const INK_COL = '#111111';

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
  showSeatedLegs?: boolean;
  headTilt?: [number, number, number];
  torsoTilt?: [number, number, number];
  limbs?: Partial<LimbPose>;
  coffeeInRight?: boolean;
  teacupInRight?: boolean;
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
  monaLisaInRight?: boolean;
  monaTex?: THREE.Texture;
  wrenchInRight?: boolean;
  brassKeyInLeft?: boolean;
  smockBulge?: boolean;
  squash?: [number, number, number];
  shadesDrop?: number;
  shadesLift?: number;
  silhouetteMode?: boolean;
  /** Optional upright Y-billboard head lock. Default: false (head turns naturally with body & acting). */
  billboardHead?: boolean;
};

type GarmentColors = {
  sleeve: string;
  cuff: string;
  pants: string;
  pantCuff?: string;
  collar: string;
  shoe: string;
  isDressShoe?: boolean;
  hasHood?: boolean;
  isSuit?: boolean;
  isOpenJacket?: boolean;
};

const GARMENTS: Record<CastWho, GarmentColors> = {
  bobby:   {sleeve: '#E62E2D', cuff: '#B81E1E', pants: '#2F353B', pantCuff: '#4B5563', collar: '#C82222', shoe: '#E62E2D', hasHood: true},
  jack:    {sleeve: '#0077E6', cuff: '#005BB5', pants: '#3B4248',                      collar: '#005BB5', shoe: '#0077E6', isOpenJacket: true},
  timmy:   {sleeve: '#1FA84F', cuff: '#17833C', pants: '#C2A679', pantCuff: '#D8C098', collar: '#188F42', shoe: '#1FA84F', hasHood: true},
  richie:  {sleeve: '#6A28C6', cuff: '#FFFFFF', pants: '#6A28C6',                      collar: '#FFFFFF', shoe: '#1A1A22', isDressShoe: true, isSuit: true},
  lexi:     {sleeve: '#6E1FA8', cuff: '#4E1478', pants: '#2D303A', pantCuff: '#434857', collar: '#531680', shoe: '#6E1FA8', isOpenJacket: true},
  mr_zero:  {sleeve: '#18191C', cuff: '#FFFFFF', pants: '#3A3D42',                      collar: '#FFFFFF', shoe: '#141519', isDressShoe: true, isSuit: true},
  vincenzo: {sleeve: '#6B8BA4', cuff: '#4E697F', pants: '#3E322C',                      collar: '#F4F1E8', shoe: '#4B3629'},
};

const _cache = new Map<string, THREE.CanvasTexture>();
const _geoCache = new Map<string, THREE.BufferGeometry>();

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

/** Tapered stylized cartoon torso geometry with flat bottom hem & real shoulders (NO egg pills!). */
function getTorsoGeo(who: CastWho, r: number, h: number): THREE.BufferGeometry {
  const key = `torso_lathe_v3_${who}_${r.toFixed(3)}_${h.toFixed(3)}`;
  const hit = _geoCache.get(key);
  if (hit) return hit;

  const isSuit = GARMENTS[who].isSuit;
  const isHood = GARMENTS[who].hasHood;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -h * 0.50),
    new THREE.Vector2(r * (isSuit ? 0.90 : 0.88), -h * 0.50),
    new THREE.Vector2(r * (isSuit ? 0.95 : 0.96), -h * 0.44),
    new THREE.Vector2(r * (isHood ? 1.03 : 0.94), -h * 0.14),
    new THREE.Vector2(r * (isSuit ? 1.04 : 0.98),  h * 0.22),
    new THREE.Vector2(r * (isSuit ? 1.06 : 0.96),  h * 0.36),
    new THREE.Vector2(r * (isSuit ? 0.90 : 0.80),  h * 0.46),
    new THREE.Vector2(r * 0.42,  h * 0.50),
    new THREE.Vector2(0.001, h * 0.50),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  // Three.js LatheGeometry places u=0.5 (cx = w*0.5, chest art) at -Z; rotate PI so it faces +Z (front)!
  geo.rotateY(Math.PI);
  geo.computeVertexNormals();
  _geoCache.set(key, geo);
  return geo;
}

/** Sharp curved swept hair spike / lock using ExtrudeGeometry (NO mushy sphere blobs!). */
function getHairSpikeGeo(len: number, width: number, bend: number, depth: number): THREE.BufferGeometry {
  const key = `spike_${len.toFixed(2)}_${width.toFixed(2)}_${bend.toFixed(2)}_${depth.toFixed(2)}`;
  const hit = _geoCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-width * 0.5, 0);
  s.quadraticCurveTo(-width * 0.35 + bend * 0.35, len * 0.58, bend, len);
  s.quadraticCurveTo(width * 0.40 + bend * 0.20, len * 0.52, width * 0.5, 0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: Math.min(0.012, depth * 0.35),
    bevelSize: Math.min(0.010, width * 0.12),
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.translate(0, 0, -depth * 0.5);
  geo.computeVertexNormals();
  _geoCache.set(key, geo);
  return geo;
}

/** Sleek Wayfarer-style trapezoidal sunglasses lens (matching Richie's canonical ref!). */
function getWayfarerLensGeo(): THREE.BufferGeometry {
  const key = 'wayfarer_lens_v3';
  const hit = _geoCache.get(key);
  if (hit) return hit;

  const s = new THREE.Shape();
  s.moveTo(-0.062,  0.036);
  s.lineTo( 0.062,  0.036);
  s.quadraticCurveTo( 0.072,  0.036,  0.068,  0.016);
  s.lineTo( 0.056, -0.028);
  s.quadraticCurveTo( 0.048, -0.044,  0.022, -0.044);
  s.lineTo(-0.022, -0.044);
  s.quadraticCurveTo(-0.048, -0.044, -0.056, -0.028);
  s.lineTo(-0.068,  0.016);
  s.quadraticCurveTo(-0.072,  0.036, -0.062,  0.036);
  const geo = new THREE.ExtrudeGeometry(s, {depth: 0.014, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2});
  geo.translate(0, 0, -0.007);
  geo.computeVertexNormals();
  _geoCache.set(key, geo);
  return geo;
}

function torsoTex(who: CastWho): THREE.CanvasTexture {
  return makeCanvasTex(`cast6_v3_torso_${who}`, 512, 256, (g, w, h) => {
    const cx = w * 0.5;
    if (who === 'mr_zero') {
      g.fillStyle = '#18191C'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.moveTo(cx - 44, 0); g.lineTo(cx + 44, 0); g.lineTo(cx, 134); g.closePath(); g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 5; g.stroke();
      g.fillStyle = '#D61F26';
      g.beginPath(); g.moveTo(cx - 12, 8); g.lineTo(cx + 12, 8); g.lineTo(cx + 16, 118); g.lineTo(cx, 146); g.lineTo(cx - 16, 118); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#282A30';
      g.beginPath(); g.moveTo(cx - 44, 0); g.lineTo(cx - 68, 56); g.lineTo(cx - 12, 142); g.lineTo(cx, 134); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx + 44, 0); g.lineTo(cx + 68, 56); g.lineTo(cx + 12, 142); g.lineTo(cx, 134); g.closePath(); g.fill(); g.stroke();
    } else if (who === 'richie') {
      g.fillStyle = '#6A28C6'; g.fillRect(0, 0, w, h);
      // Open-collar white dress shirt V
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.moveTo(cx - 48, 0); g.lineTo(cx + 48, 0); g.lineTo(cx, 136); g.closePath(); g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 5; g.stroke();
      // Sharp tailored lapels
      g.fillStyle = '#531DA3';
      g.beginPath(); g.moveTo(cx - 48, 0); g.lineTo(cx - 76, 52); g.lineTo(cx - 14, 146); g.lineTo(cx, 136); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx + 48, 0); g.lineTo(cx + 76, 52); g.lineTo(cx + 14, 146); g.lineTo(cx, 136); g.closePath(); g.fill(); g.stroke();
      // Front center seam & suit buttons
      g.strokeStyle = INK_COL; g.lineWidth = 4;
      g.beginPath(); g.moveTo(cx, 138); g.lineTo(cx, h); g.stroke();
      g.fillStyle = '#240E44';
      for (const by of [168, 204]) {
        g.beginPath(); g.arc(cx, by, 7, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      // Crisp pocket square + breast pocket welt
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.moveTo(cx + 44, 114); g.lineTo(cx + 68, 108); g.lineTo(cx + 64, 126); g.lineTo(cx + 44, 126); g.closePath(); g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 4; g.stroke();
      // Side flap pockets
      for (const s of [-1, 1]) {
        g.fillStyle = '#5A1FA8';
        g.fillRect(cx + s * 62 - 22, 186, 44, 10);
        g.strokeRect(cx + s * 62 - 22, 186, 44, 10);
      }
      // Chunky gold chain links & medallion
      g.strokeStyle = INK_COL; g.lineWidth = 17;
      g.beginPath(); g.arc(cx, 22, 56, 0.28, Math.PI - 0.28); g.stroke();
      g.strokeStyle = '#F2B705'; g.lineWidth = 10;
      g.beginPath(); g.arc(cx, 22, 56, 0.28, Math.PI - 0.28); g.stroke();
      g.fillStyle = '#F2B705';
      g.beginPath(); g.arc(cx, 92, 23, 0, Math.PI * 2); g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 4.5; g.stroke();
      g.strokeStyle = '#FFE478'; g.lineWidth = 3;
      g.beginPath(); g.arc(cx, 92, 14, -2.3, -0.4); g.stroke();
      // Gold chain around back of collar
      g.strokeStyle = '#F2B705'; g.lineWidth = 7;
      g.beginPath(); g.moveTo(0, 22); g.lineTo(118, 22); g.stroke();
      g.beginPath(); g.moveTo(w - 118, 22); g.lineTo(w, 22); g.stroke();
    } else if (who === 'lexi') {
      g.fillStyle = '#6E1FA8'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#232630'; g.fillRect(cx - 38, 0, 76, h);
      g.strokeStyle = INK_COL; g.lineWidth = 5;
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(cx + s * 38, 12); g.lineTo(cx + s * 38, h); g.stroke();
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(cx + s * 58, 165); g.lineTo(cx + s * 92, 195); g.stroke();
      }
      g.fillStyle = '#50157E'; g.fillRect(0, h - 24, w, 24);
    } else if (who === 'timmy') {
      g.fillStyle = '#1FA84F'; g.fillRect(0, 0, w, h);
      // Ribbed waist hem
      g.fillStyle = '#17833C'; g.fillRect(0, h - 28, w, 28);
      g.strokeStyle = INK_COL; g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, h - 28); g.lineTo(w, h - 28); g.stroke();
      // Hood neckline & drawstrings
      g.strokeStyle = INK_COL; g.lineWidth = 6;
      g.beginPath(); g.moveTo(cx - 58, 28); g.quadraticCurveTo(cx, 72, cx + 58, 28); g.stroke();
      for (const s of [-1, 1]) {
        g.strokeStyle = INK_COL; g.lineWidth = 12;
        g.beginPath(); g.moveTo(cx + s * 18, 48); g.quadraticCurveTo(cx + s * 22, 102, cx + s * 18, 138); g.stroke();
        g.strokeStyle = '#FFFFFF'; g.lineWidth = 6;
        g.beginPath(); g.moveTo(cx + s * 18, 48); g.quadraticCurveTo(cx + s * 22, 102, cx + s * 18, 138); g.stroke();
      }
      // Front kangaroo pouch
      g.fillStyle = '#1A9143';
      g.beginPath(); g.moveTo(cx - 56, 146); g.lineTo(cx + 56, 146); g.lineTo(cx + 72, 214); g.lineTo(cx - 72, 214); g.closePath();
      g.fill(); g.strokeStyle = INK_COL; g.lineWidth = 4.5; g.stroke();
    } else if (who === 'bobby') {
      g.fillStyle = '#E62E2D'; g.fillRect(0, 0, w, h);
      // Ribbed waist hem
      g.fillStyle = '#B81E1E'; g.fillRect(0, h - 28, w, 28);
      g.strokeStyle = INK_COL; g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, h - 28); g.lineTo(w, h - 28); g.stroke();
      // Hood neckline & drawstrings
      g.strokeStyle = INK_COL; g.lineWidth = 6.5;
      g.beginPath(); g.moveTo(cx - 60, 28); g.quadraticCurveTo(cx, 74, cx + 60, 28); g.stroke();
      for (const s of [-1, 1]) {
        g.strokeStyle = INK_COL; g.lineWidth = 12;
        g.beginPath(); g.moveTo(cx + s * 19, 48); g.quadraticCurveTo(cx + s * 23, 104, cx + s * 19, 140); g.stroke();
        g.strokeStyle = '#FFFFFF'; g.lineWidth = 6;
        g.beginPath(); g.moveTo(cx + s * 19, 48); g.quadraticCurveTo(cx + s * 23, 104, cx + s * 19, 140); g.stroke();
      }
      // Front kangaroo pouch
      g.fillStyle = '#CF2424';
      g.beginPath(); g.moveTo(cx - 58, 146); g.lineTo(cx + 58, 146); g.lineTo(cx + 76, 214); g.lineTo(cx - 76, 214); g.closePath();
      g.fill(); g.strokeStyle = INK_COL; g.lineWidth = 5; g.stroke();
    } else if (who === 'vincenzo') {
      // 1911 Louvre painter's cream smock apron over pale slate-blue striped work shirt
      g.fillStyle = '#6B8BA4'; g.fillRect(0, 0, w, h);
      // Subtle vertical work-shirt pinstripes
      g.fillStyle = 'rgba(255,255,255,0.22)';
      for (let x = 16; x < w; x += 28) g.fillRect(x, 0, 6, h);
      // Cream canvas apron/smock body covering front + waist tie wrapping back
      g.fillStyle = '#F4F1E8';
      g.fillRect(cx - 88, 36, 176, h - 36);
      g.strokeStyle = INK_COL; g.lineWidth = 5.5;
      g.strokeRect(cx - 88, 36, 176, h - 36);
      // Apron neck shoulder straps
      for (const s of [-1, 1]) {
        g.fillStyle = '#EDE8D8';
        g.fillRect(cx + s * 62 - 12, 0, 24, 42);
        g.strokeRect(cx + s * 62 - 12, 0, 24, 42);
        // Brass apron rivets
        g.fillStyle = '#C89B3C';
        g.beginPath(); g.arc(cx + s * 62, 46, 6, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 3; g.stroke();
      }
      // Horizontal cream apron waist strap wrapping around back
      g.fillStyle = '#E5DEC9';
      g.fillRect(0, 148, w, 24);
      g.strokeStyle = INK_COL; g.lineWidth = 4.5;
      g.beginPath(); g.moveTo(0, 148); g.lineTo(w, 148); g.stroke();
      g.beginPath(); g.moveTo(0, 172); g.lineTo(w, 172); g.stroke();
      // Front tool pocket + peeking paintbrush with red tip!
      g.fillStyle = '#EAE3CE';
      g.fillRect(cx - 52, 162, 104, 62);
      g.strokeRect(cx - 52, 162, 104, 62);
      // Wooden paintbrush handle sticking out of right pocket corner
      g.save();
      g.translate(cx + 28, 160);
      g.rotate(0.24);
      g.fillStyle = '#C88A3B'; g.fillRect(-6, -42, 12, 44); g.strokeRect(-6, -42, 12, 44);
      g.fillStyle = '#CBD5E1'; g.fillRect(-7, -54, 14, 12); g.strokeRect(-7, -54, 14, 12);
      g.fillStyle = '#E62E2D'; g.fillRect(-6, -68, 12, 14); g.strokeRect(-6, -68, 12, 14);
      g.restore();
      // Smock vertical center seam button line
      g.strokeStyle = '#C8BFA8'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(cx, 44); g.lineTo(cx, 150); g.stroke();
    } else {
      // Jack Miller — open blue zip jacket over orange crew-neck tee
      g.fillStyle = '#0077E6'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#FF6B00'; g.fillRect(cx - 46, 0, 92, h);
      // Crew neck collar on orange shirt
      g.strokeStyle = INK_COL; g.lineWidth = 5.5;
      g.beginPath(); g.arc(cx, 24, 34, 0.12, Math.PI - 0.12); g.stroke();
      // Jacket zipper edge bands + slanted pockets
      for (const s of [-1, 1]) {
        g.fillStyle = '#005BB5';
        g.fillRect(cx + s * 46 - (s < 0 ? 12 : 0), 0, 12, h);
        g.strokeStyle = INK_COL; g.lineWidth = 5;
        g.beginPath(); g.moveTo(cx + s * 46, 0); g.lineTo(cx + s * 46, h); g.stroke();
        g.lineWidth = 4.5;
        g.beginPath(); g.moveTo(cx + s * 62, 160); g.lineTo(cx + s * 98, 198); g.stroke();
      }
      // Ribbed waist hem on blue jacket flaps
      g.fillStyle = '#0059B0';
      g.fillRect(0, h - 26, cx - 46, 26);
      g.fillRect(cx + 46, h - 26, w - (cx + 46), 26);
      g.strokeStyle = INK_COL; g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, h - 26); g.lineTo(cx - 46, h - 26); g.stroke();
      g.beginPath(); g.moveTo(cx + 46, h - 26); g.lineTo(w, h - 26); g.stroke();
    }
  });
}

/**
 * HD 512x512 Signature Oddball Avenue Face Renderer (v3):
 *  - Soft cool blue-gray cel shadow crescent (#DCE3EB) under lower jaw/chin
 *  - Iconic large glossy black pill/oval eyes (#111111) for default acting
 *  - Wide white circular eyes with tiny black pupils reserved strictly for SHOCK / SURPRISE / PANIC / RAGE
 *  - Bigger, bolder, cleaner brows & lip-sync mouth shapes
 */
function faceTex(who: CastWho, expr: CastExpr, gx: number, gy: number, mouthOpen: number, sweat: boolean): THREE.CanvasTexture {
  const qx = Math.round(gx * 3);
  const qy = Math.round(gy * 3);
  const mo = Math.round(mouthOpen * 4);
  return makeCanvasTex(`cast6_v3_face_${who}_${expr}_${qx}_${qy}_${mo}_${sweat ? 1 : 0}`, 512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const eyeY = who === 'timmy' ? 250 : 244;
    const eyeDx = who === 'timmy' ? 84 : 82;
    const px = qx * 6.0;
    const py = qy * 4.8;

    // NOTE: Static chin shadow oval REMOVED — real face shadow now follows the scene's
    // actual DirectionalLight via OddballToon GLSL shader!

    // Anger heat flush / sad blue tint
    if (expr === 'rage' || expr === 'angry' || expr === 'frustrated') {
      const rg = g.createRadialGradient(cx, 158, 22, cx, 158, 178);
      rg.addColorStop(0, expr === 'rage' ? 'rgba(235,45,45,0.42)' : 'rgba(235,65,55,0.22)');
      rg.addColorStop(1, 'rgba(235,45,45,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(cx, 158, 178, 0, Math.PI * 2); g.fill();
    } else if (expr === 'sad') {
      const rg = g.createRadialGradient(cx, 172, 18, cx, 172, 184);
      rg.addColorStop(0, 'rgba(110,145,205,0.20)');
      rg.addColorStop(1, 'rgba(110,145,205,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(cx, 172, 184, 0, Math.PI * 2); g.fill();
    }

    // Cheek blush + Timmy's crisp signature freckles
    g.fillStyle = expr === 'panic' || expr === 'rage' || expr === 'shocked' ? 'rgba(255,85,80,0.24)' : 'rgba(244,140,136,0.18)';
    for (const s of [-1, 1]) {
      g.beginPath(); g.ellipse(cx + s * 116, 304, 30, 16, 0, 0, Math.PI * 2); g.fill();
      if (who === 'timmy') {
        g.fillStyle = '#8A6238';
        for (const [fx, fy] of [[-20, -4], [-4, 10], [14, -4], [24, 12]]) {
          g.beginPath(); g.arc(cx + s * 116 + fx, 298 + fy, 5.2, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = 'rgba(244,140,136,0.18)';
      }
    }

    // ================= EYES =================
    const isShockEyes = expr === 'shocked' || expr === 'panic' || expr === 'surprised' || expr === 'rage';
    for (const s of [-1, 1]) {
      const ex = cx + s * eyeDx;
      if (expr === 'blink') {
        g.strokeStyle = INK_COL; g.lineWidth = 14;
        g.beginPath(); g.moveTo(ex - 28, eyeY + 8); g.lineTo(ex + 28, eyeY + 8); g.stroke();
      } else if (expr === 'laughing') {
        g.strokeStyle = INK_COL; g.lineWidth = 15;
        g.beginPath(); g.arc(ex, eyeY + 14, 28, Math.PI * 1.10, Math.PI * 1.90); g.stroke();
      } else if (expr === 'halfblink' || expr === 'deadpan') {
        // Signature cool tired half-lidded glossy pill eye!
        g.save();
        g.beginPath(); g.rect(ex - 40, eyeY - 4, 80, 62); g.clip();
        g.fillStyle = INK_COL;
        g.beginPath(); g.ellipse(ex + px * 0.7, eyeY + 8 + py * 0.4, 20, 28, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(ex + px * 0.7 - 6, eyeY + 1, 5.5, 0, Math.PI * 2); g.fill();
        g.restore();
        g.strokeStyle = INK_COL; g.lineWidth = 13;
        g.beginPath(); g.moveTo(ex - 32, eyeY - 4); g.lineTo(ex + 32, eyeY - 4); g.stroke();
      } else if (expr === 'suspicious') {
        const yOff = s > 0 ? -6 : 2;
        const ry = s > 0 ? 25 : 14;
        g.fillStyle = INK_COL;
        g.beginPath(); g.ellipse(ex + px * 0.75, eyeY + yOff, 19, ry, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(ex + px * 0.75 - 5, eyeY + yOff - 6, 4.8, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 12;
        g.beginPath(); g.moveTo(ex - 30, eyeY - ry - 2 + yOff); g.lineTo(ex + 30, eyeY - ry + 2 + yOff); g.stroke();
      } else if (isShockEyes) {
        // Canonical CHARACTER_BIBLE shock/rage rule: wide white circles + tiny black pupils!
        const rad = expr === 'shocked' ? 46 : expr === 'panic' ? 44 : 40;
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY, rad - 4, rad, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 13; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px * 0.65, eyeY + py * 0.65, expr === 'shocked' ? 9 : 11, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(ex + px * 0.65 - 3, eyeY + py * 0.65 - 3, 3.6, 0, Math.PI * 2); g.fill();
      } else {
        // Iconic glossy black pill/oval eyes matching OA_CHAR_01..04 (bold & readable at all distances!)
        const rx = expr === 'excited' ? 29 : 26;
        const ry = expr === 'excited' ? 40 : expr === 'frustrated' ? 30 : expr === 'confused' ? (s < 0 ? 39 : 28) : 37;
        g.fillStyle = INK_COL;
        g.beginPath(); g.ellipse(ex + px * 0.75, eyeY + (expr === 'sad' ? 6 : 0) + py * 0.5, rx, ry, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex + px * 0.75 - 7, eyeY - ry * 0.34 + (expr === 'sad' ? 6 : 0), 7.2, 9.6, -0.25, 0, Math.PI * 2); g.fill();
        if (expr === 'sad') {
          g.fillStyle = '#8CD3FF';
          g.beginPath(); g.ellipse(ex - s * 8, eyeY + 42, 13, 7, 0, 0, Math.PI * 2); g.fill();
        }
      }
    }

    // ================= BOLD EYEBROWS =================
    const browLift = who === 'richie' ? -30 : 0;
    for (const s of [-1, 1]) {
      const bx0 = cx + s * 34;
      const bx1 = cx + s * 104;
      g.strokeStyle = INK_COL;
      g.lineWidth = who === 'bobby' ? 19 : 16;
      if (expr === 'rage' || expr === 'angry') {
        g.beginPath(); g.moveTo(bx0, eyeY - (expr === 'rage' ? 36 : 42) + browLift); g.lineTo(bx1, eyeY - 76 + browLift); g.stroke();
      } else if (expr === 'frustrated') {
        g.beginPath(); g.moveTo(bx0, eyeY - 40 + browLift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 62 + browLift, bx1, eyeY - 60 + browLift); g.stroke();
      } else if (expr === 'sad') {
        g.beginPath(); g.moveTo(bx0, eyeY - 66 + browLift); g.lineTo(bx1, eyeY - 38 + browLift); g.stroke();
      } else if (expr === 'confused') {
        if (s > 0) {
          g.beginPath(); g.moveTo(bx0, eyeY - 62 + browLift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 88 + browLift, bx1, eyeY - 56 + browLift); g.stroke();
        } else {
          g.beginPath(); g.moveTo(bx0, eyeY - 42 + browLift); g.lineTo(bx1, eyeY - 36 + browLift); g.stroke();
        }
      } else if (expr === 'suspicious') {
        if (s > 0) {
          g.beginPath(); g.moveTo(bx0, eyeY - 60 + browLift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 82 + browLift, bx1, eyeY - 52 + browLift); g.stroke();
        } else {
          g.beginPath(); g.moveTo(bx0, eyeY - 36 + browLift); g.lineTo(bx1, eyeY - 42 + browLift); g.stroke();
        }
      } else if (expr === 'shocked' || expr === 'surprised' || expr === 'panic' || expr === 'nervous') {
        const extra = expr === 'shocked' ? -24 : expr === 'surprised' ? -20 : expr === 'panic' ? -18 : -4;
        g.beginPath(); g.moveTo(bx0, eyeY - 64 + extra + browLift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 84 + extra + browLift, bx1, eyeY - 50 + extra + browLift); g.stroke();
      } else if (expr === 'smirk' || expr === 'smug') {
        if (s > 0) {
          g.beginPath(); g.moveTo(bx0, eyeY - 60 + browLift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 82 + browLift, bx1, eyeY - 56 + browLift); g.stroke();
        } else {
          g.beginPath(); g.moveTo(bx0, eyeY - 42 + browLift); g.lineTo(bx1, eyeY - 46 + browLift); g.stroke();
        }
      } else if (expr === 'happy' || expr === 'laughing' || expr === 'excited') {
        g.beginPath(); g.moveTo(bx0, eyeY - 58 + browLift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 82 + browLift, bx1, eyeY - 54 + browLift); g.stroke();
      } else {
        g.beginPath(); g.moveTo(bx0, eyeY - 48 + browLift); g.lineTo(bx1, eyeY - 50 + browLift); g.stroke();
      }
    }

    // ================= MOUTHS (always lip-sync active!) =================
    const my = who === 'vincenzo' ? 356 : 342;
    g.strokeStyle = INK_COL;
    g.lineWidth = 12;
    if (expr === 'rage' || expr === 'angry' || expr === 'frustrated') {
      const hShout = (expr === 'frustrated' ? 40 : 48) + mouthOpen * 36;
      g.fillStyle = '#1A1A1A';
      g.beginPath(); g.roundRect(cx - 58, my - 18, 116, hShout, 18); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF';
      g.fillRect(cx - 48, my - 12, 96, 18);
      if (mouthOpen > 0.30 || expr === 'rage') {
        g.fillStyle = '#E06C75';
        g.beginPath(); g.ellipse(cx, my + hShout - 30, 30, 12, 0, 0, Math.PI * 2); g.fill();
      }
    } else if (expr === 'shocked' || expr === 'panic' || expr === 'dazed') {
      const ry = expr === 'shocked' ? 48 : 40;
      g.fillStyle = '#1A1A1A';
      g.beginPath(); g.ellipse(cx, my + 12, 34, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#E06C75';
      g.beginPath(); g.ellipse(cx, my + 32, 20, 12, 0, 0, Math.PI * 2); g.fill();
    } else if (expr === 'surprised') {
      g.fillStyle = '#1A1A1A';
      g.beginPath(); g.ellipse(cx, my + 8, 26, 30 + mouthOpen * 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (mouthOpen > 0.20) {
      const rx = 28 + mouthOpen * 22;
      const ry = 14 + mouthOpen * 26;
      g.fillStyle = '#1A1A1A';
      g.beginPath(); g.ellipse(cx, my + 6, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      if (mouthOpen > 0.42) {
        g.fillStyle = '#FFFFFF';
        g.fillRect(cx - rx * 0.56, my - ry * 0.65, rx * 1.12, 13);
      }
      g.fillStyle = '#E06C75';
      g.beginPath(); g.ellipse(cx, my + ry * 0.52, rx * 0.58, ry * 0.36, 0, 0, Math.PI * 2); g.fill();
    } else if (expr === 'laughing' || expr === 'excited') {
      g.fillStyle = '#1A1A1A';
      g.beginPath(); g.arc(cx, my - 4, 52, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF';
      g.fillRect(cx - 44, my - 2, 88, 16);
      g.fillStyle = '#E06C75';
      g.beginPath(); g.ellipse(cx, my + 32, 26, 12, 0, 0, Math.PI * 2); g.fill();
    } else if (expr === 'sad') {
      g.beginPath(); g.arc(cx, my + 48, 42, Math.PI * 1.16, Math.PI * 1.84); g.stroke();
    } else if (expr === 'confused' || expr === 'nervous') {
      g.beginPath();
      g.moveTo(cx - 44, my + 10);
      g.quadraticCurveTo(cx - 24, my - 10, cx - 6, my + 8);
      g.quadraticCurveTo(cx + 12, my + 24, cx + 28, my + 4);
      g.quadraticCurveTo(cx + 40, my - 10, cx + 50, my + 6);
      g.stroke();
    } else if (expr === 'smirk' || expr === 'smug' || expr === 'happy') {
      g.beginPath(); g.moveTo(cx - 38, my + 4); g.quadraticCurveTo(cx + 4, my + (expr === 'happy' ? 36 : 24), cx + 44, my - 8); g.stroke();
    } else if (expr === 'deadpan') {
      g.beginPath(); g.moveTo(cx - 32, my + 6); g.lineTo(cx + 34, my + 4); g.stroke();
    } else {
      g.beginPath(); g.moveTo(cx - 30, my + 6); g.quadraticCurveTo(cx, my + 14, cx + 32, my + 4); g.stroke();
    }

    // Sweat drop
    if (sweat) {
      const sx = cx - 120, sy = 148;
      g.fillStyle = '#8AD2F4';
      g.strokeStyle = INK_COL; g.lineWidth = 9;
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(sx + 30, sy + 40, sx + 18, sy + 64);
      g.quadraticCurveTo(sx, sy + 76, sx - 18, sy + 64);
      g.quadraticCurveTo(sx - 30, sy + 40, sx, sy);
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.ellipse(sx - 6, sy + 48, 5, 9, -0.2, 0, Math.PI * 2); g.fill();
    }

    // Comic anger / shock accent ticks
    if (expr === 'rage' || expr === 'shocked') {
      g.strokeStyle = expr === 'rage' ? '#E62E2D' : INK_COL;
      g.lineWidth = 10;
      for (const [x0, y0, x1, y1] of [[cx + 128, 114, cx + 158, 90], [cx + 136, 148, cx + 168, 142], [cx - 132, 114, cx - 162, 90]]) {
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      }
    }

    // Vincenzo's signature thick curled 1911 handlebar mustache!
    if (who === 'vincenzo') {
      const mLift = expr === 'shocked' || expr === 'panic' ? -14 : expr === 'smug' || expr === 'happy' ? -6 : 0;
      const mySt = 304 + mLift;
      g.fillStyle = '#2B1D16';
      g.strokeStyle = INK_COL;
      g.lineWidth = 10;
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(cx, mySt + 4);
        g.bezierCurveTo(cx + s * 28, mySt - 26, cx + s * 78, mySt - 22, cx + s * 98, mySt + 12);
        g.bezierCurveTo(cx + s * 116, mySt + 30, cx + s * 126, mySt + 6, cx + s * 116, mySt - 10);
        g.bezierCurveTo(cx + s * 102, mySt + 16, cx + s * 86, mySt + 2, cx + s * 68, mySt + 18);
        g.bezierCurveTo(cx + s * 42, mySt + 32, cx + s * 16, mySt + 28, cx, mySt + 18);
        g.closePath();
        g.fill();
        g.stroke();
      }
    }
  });
}

const _up = new THREE.Vector3(0, 1, 0);

/** Colored cartoon sleeve or trouser tube with crisp #111111 ink outline! */
const ClothTube: React.FC<{a: [number, number, number]; b: [number, number, number]; rTop: number; rBot: number; color: string; sil?: boolean}> = ({a, b, rTop, rBot, color, sil}) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = Math.max(0.01, dir.length());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize());
  return (
    <group position={mid} quaternion={q}>
      <mesh>
        <cylinderGeometry args={[rTop, rBot, len, 14]} />
        {sil ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color={color} gradientMap={TOON_RAMP} />}
      </mesh>
      {!sil && (
        <mesh scale={[1.18, 1.02, 1.18]}>
          <cylinderGeometry args={[rTop, rBot, len, 14]} />
          <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
        </mesh>
      )}
    </group>
  );
};

/** Joint ball matching sleeve/pant color with ink outline for seamless elbow/knee bends. */
const ClothJoint: React.FC<{pos: [number, number, number]; r: number; color: string; sil?: boolean}> = ({pos, r, color, sil}) => (
  <group position={pos}>
    <mesh><sphereGeometry args={[r, 12, 10]} />{sil ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color={color} gradientMap={TOON_RAMP} />}</mesh>
    {!sil && <mesh scale={1.18}><sphereGeometry args={[r, 12, 10]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
  </group>
);

/** Crisp ribbed cuff band on sleeves (or white dress shirt cuff) & rolled cuffs on jeans/khakis. */
const CuffBand: React.FC<{a: [number, number, number]; b: [number, number, number]; r: number; color: string; sil?: boolean}> = ({a, b, r, color, sil}) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va).normalize();
  const pos = vb.clone().sub(dir.clone().multiplyScalar(0.025));
  const q = new THREE.Quaternion().setFromUnitVectors(_up, dir);
  return (
    <group position={pos} quaternion={q}>
      <mesh><cylinderGeometry args={[r, r * 1.02, 0.052, 14]} />{sil ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color={color} gradientMap={TOON_RAMP} />}</mesh>
      {!sil && <mesh scale={[1.16, 1.10, 1.16]}><cylinderGeometry args={[r, r * 1.02, 0.052, 14]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
    </group>
  );
};

/** Sculpted swept hair spike / lock with crisp ink outline. */
const HairSpike: React.FC<{
  pos: [number, number, number];
  rot?: [number, number, number];
  len: number;
  width: number;
  bend: number;
  depth?: number;
  color: string;
  sil?: boolean;
}> = ({pos, rot = [0, 0, 0], len, width, bend, depth = 0.052, color, sil}) => {
  const geo = useMemo(() => getHairSpikeGeo(len, width, bend, depth), [len, width, bend, depth]);
  return (
    <group position={pos} rotation={rot}>
      <mesh geometry={geo}>{sil ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color={color} gradientMap={TOON_RAMP} />}</mesh>
      {!sil && <mesh geometry={geo} scale={[1.12, 1.08, 1.14]}><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
    </group>
  );
};

/** Stylized cartoon hand with rounded palm + thumb lobe + optional clenched fist & wrist watch! */
const CartoonHand: React.FC<{
  pos: [number, number, number];
  side: -1 | 1;
  radius?: number;
  fist?: boolean;
  sil?: boolean;
  watchGold?: boolean;
  coffee?: boolean;
  teacup?: boolean;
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
  monaLisa?: boolean;
  monaTex?: THREE.Texture;
  wrench?: boolean;
  brassKey?: boolean;
}> = ({pos, side, radius = 0.054, fist = false, sil, watchGold, coffee, teacup, goldCard, fries, milkshake, tablet, tabletTex, charcoalToast, toastBitten, phone, phoneTex, receipt, receiptTex, monaLisa, monaTex, wrench, brassKey}) => (
  <group position={pos}>
    {/* Flattened palm */}
    <mesh scale={fist ? [1.05, 0.96, 1.0] : [0.95, 1.12, 0.72]}>
      <sphereGeometry args={[radius, 14, 12]} />
      {sil ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} />}
    </mesh>
    {!sil && (
      <mesh scale={fist ? [1.20, 1.12, 1.15] : [1.12, 1.26, 0.90]}>
        <sphereGeometry args={[radius, 14, 12]} />
        <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
      </mesh>
    )}
    {/* Rounded cartoon thumb */}
    <group position={[-side * radius * 0.72, radius * 0.16, radius * 0.24]} rotation={[0, 0, side * 0.55]}>
      <mesh scale={[0.56, 0.85, 0.62]}><sphereGeometry args={[radius * 0.58, 10, 8]} />{sil ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} />}</mesh>
      {!sil && <mesh scale={[0.72, 1.02, 0.78]}><sphereGeometry args={[radius * 0.58, 10, 8]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
    </group>
    {/* Knuckle/finger ridges when clenched (Bobby's hothead silhouette) */}
    {!sil && fist && [-0.45, 0, 0.45].map((off, i) => (
      <mesh key={i} position={[off * radius * 0.68, -radius * 0.24, radius * 0.72]}>
        <sphereGeometry args={[radius * 0.26, 8, 6]} />
        <meshToonMaterial color="#F2F4F8" gradientMap={TOON_RAMP} />
      </mesh>
    ))}
    {/* Richie's gold wristwatch */}
    {watchGold && !sil && (
      <group position={[0, radius * 0.95, 0]} rotation={[Math.PI * 0.5, 0, 0]}>
        <mesh><torusGeometry args={[0.044, 0.012, 8, 16]} /><meshToonMaterial color="#F2B705" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.044, 0]}><cylinderGeometry args={[0.020, 0.020, 0.010, 12]} /><meshToonMaterial color="#FFF3A0" gradientMap={TOON_RAMP} /></mesh>
      </group>
    )}
    {coffee && (
      <group position={[0.04, 0.04, 0.05]} rotation={[0.08, 0, -0.14]}>
        <mesh><cylinderGeometry args={[0.058, 0.042, 0.14, 16]} /><meshToonMaterial color="#9C6644" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.07, 1.04, 1.07]}><cylinderGeometry args={[0.058, 0.042, 0.14, 16]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.064, 0.062, 0.022, 16]} /><meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} /></mesh>
      </group>
    )}
    {teacup && (
      <group position={[0.03, 0.05, 0.05]} rotation={[0.06, 0, -0.06]}>
        {/* Porcelain saucer */}
        <mesh position={[0, -0.032, 0]}><cylinderGeometry args={[0.072, 0.052, 0.016, 16]} /><meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, -0.032, 0]} scale={[1.08, 1.25, 1.08]}><cylinderGeometry args={[0.072, 0.052, 0.016, 16]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        {/* Gold-rimmed museum teacup */}
        <mesh position={[0, 0.012, 0]}><cylinderGeometry args={[0.048, 0.036, 0.074, 16]} /><meshToonMaterial color="#FFF8EC" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.012, 0]} scale={[1.09, 1.06, 1.09]}><cylinderGeometry args={[0.048, 0.036, 0.074, 16]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        <mesh position={[0, 0.046, 0]}><cylinderGeometry args={[0.049, 0.049, 0.010, 16]} /><meshToonMaterial color="#EAB308" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0.048, 0.012, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.020, 0.007, 8, 12, Math.PI]} /><meshBasicMaterial color="#EAB308" /></mesh>
      </group>
    )}
    {goldCard && (
      <group position={[0.04, 0.03, 0.06]} rotation={[-0.22, -0.2, 0.1]}>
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
            <boxGeometry args={[0.020, 0.095, 0.020]} /><meshToonMaterial color="#FFD23F" gradientMap={TOON_RAMP} />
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
    {monaLisa && (
      <group position={[0.09, 0.14, 0.10]} rotation={[-0.06, -0.16, 0.05]}>
        {/* Unframed wooden Mona Lisa panel — sized closer to wall canvas for crisp P5 continuity! */}
        <mesh><boxGeometry args={[0.40, 0.55, 0.022]} /><meshToonMaterial color="#6B4A2E" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.04, 1.03, 1.25]}><boxGeometry args={[0.40, 0.55, 0.022]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        {monaTex && <mesh position={[0, 0, 0.013]}><planeGeometry args={[0.37, 0.52]} /><meshBasicMaterial map={monaTex} /></mesh>}
      </group>
    )}
    {wrench && (
      <group position={[0.03, 0.06, 0.04]} rotation={[0.10, 0.0, -0.58]}>
        <mesh><boxGeometry args={[0.036, 0.28, 0.020]} /><meshToonMaterial color="#94A3B8" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.15, 1.05, 1.3]}><boxGeometry args={[0.036, 0.28, 0.020]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        <mesh position={[0, 0.14, 0]}><torusGeometry args={[0.040, 0.016, 8, 14, Math.PI * 1.45]} /><meshToonMaterial color="#94A3B8" gradientMap={TOON_RAMP} /></mesh>
      </group>
    )}
    {brassKey && (
      <group position={[-0.03, 0.05, 0.06]} rotation={[0.1, 0.15, 0.4]}>
        <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.012, 0.012, 0.16, 10]} /><meshToonMaterial color="#EAB308" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0, 0]}><torusGeometry args={[0.034, 0.010, 8, 14]} /><meshToonMaterial color="#EAB308" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0.024, 0.13, 0]}><boxGeometry args={[0.036, 0.022, 0.012]} /><meshToonMaterial color="#EAB308" gradientMap={TOON_RAMP} /></mesh>
      </group>
    )}
  </group>
);

/** Flat-bottomed sculpted cartoon sneaker (white rubber sole + toe cap + laces) or dress loafer! */
const ShoeMesh: React.FC<{pos: [number, number, number]; color: string; shoeScale: [number, number, number]; isDress?: boolean; sil?: boolean}> = ({pos, color, shoeScale, isDress, sil}) => (
  <group position={pos}>
    <group position={[0, 0.040, 0.060]} scale={[shoeScale[0], shoeScale[1], shoeScale[2]]}>
      {/* Upper shoe body */}
      <mesh castShadow receiveShadow position={[0, 0.018, 0]}>
        <sphereGeometry args={[0.068, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        {sil ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color={color} gradientMap={TOON_RAMP} />}
      </mesh>
      {!sil && (
        <mesh position={[0, 0.018, 0]} scale={[1.10, 1.14, 1.08]}>
          <sphereGeometry args={[0.068, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
        </mesh>
      )}
      {/* Flat crisp sole slab (white rubber for sneakers, dark sole for dress shoes) */}
      <mesh position={[0, -0.014, 0]}>
        <cylinderGeometry args={[0.070, 0.072, 0.036, 18]} />
        {sil ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color={isDress ? '#0E0E14' : '#FFFFFF'} gradientMap={TOON_RAMP} />}
      </mesh>
      {!sil && (
        <mesh position={[0, -0.014, 0]} scale={[1.09, 1.14, 1.07]}>
          <cylinderGeometry args={[0.070, 0.072, 0.036, 18]} />
          <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
        </mesh>
      )}
      {/* Sneaker white toe cap & lace bars */}
      {!isDress && !sil && (
        <>
          <mesh position={[0, 0.012, 0.048]} scale={[0.84, 0.42, 0.42]}>
            <sphereGeometry args={[0.062, 12, 10]} />
            <meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} />
          </mesh>
          {[0.008, 0.024].map((lz, i) => (
            <mesh key={i} position={[0, 0.056 - i * 0.008, lz]} rotation={[0.45, 0, 0]}>
              <boxGeometry args={[0.060, 0.008, 0.010]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
          ))}
        </>
      )}
    </group>
  </group>
);

export const Cast3D: React.FC<CastProps> = ({
  who, position, rotation = [0, 0, 0], scale = 1, expr,
  gaze = [0, 0], mouthOpen = 0, sweat = false, sit = false, showSeatedLegs = false,
  headTilt = [0, 0, 0], torsoTilt = [0, 0, 0], limbs,
  coffeeInRight = false, teacupInRight = false, goldCardInRight = false, friesInRight = false,
  milkshakeInRight = false, tabletInLeft = false, tabletTex,
  charcoalToastInRight = false, toastBitten = false, phoneInLeft = false, phoneTex, receiptInLeft = false, receiptTex,
  monaLisaInRight = false, monaTex, wrenchInRight = false, brassKeyInLeft = false, smockBulge = false,
  squash = [1, 1, 1], shadesDrop = 0, shadesLift, silhouetteMode = false, billboardHead = false,
}) => {
  const sil = CHARACTER_PROFILES[who].silhouette;
  const garm = GARMENTS[who];
  const tTex = useMemo(() => {
    const t = torsoTex(who);
    if (t) { t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; }
    return t;
  }, [who]);
  const fTex = useMemo(() => faceTex(who, expr, gaze[0], gaze[1], mouthOpen, sweat), [who, expr, gaze[0], gaze[1], mouthOpen, sweat]);
  const torsoH = sil.torsoLen + 0.25;
  const torsoGeo = useMemo(() => getTorsoGeo(who, sil.torsoRadius, torsoH), [who, sil.torsoRadius, torsoH]);
  const lensGeo = useMemo(() => getWayfarerLensGeo(), []);

  // Shared 2.5D shaders: real-light cel shadow + fixed specular shine + uniform-width ink outline!
  const headMat = useMemo(() => createOddballToonMat({color: '#FFFFFF', shadowTint: '#A290D0', shine: 0.62, shineSize: 0.855}), []);
  const torsoMat = useMemo(() => createOddballToonMat({map: tTex, shadowTint: '#8470BC', shine: 0.34, shineSize: 0.865}), [tTex]);
  const inkTorsoMat = useMemo(() => createInkOutlineMat(0.0105, 9 / 16, INK_COL), []);
  const inkHeadMat = useMemo(() => createInkOutlineMat(0.0085, 9 / 16, INK_COL), []);
  const inkEarMat = useMemo(() => createInkOutlineMat(0.0045, 9 / 16, INK_COL), []);

  const headRef = useRef<THREE.Group>(null);
  const tmpKeyDir = useMemo(() => new THREE.Vector3(), []);
  const tmpHeadWorld = useMemo(() => new THREE.Vector3(), []);
  const tmpParentQ = useMemo(() => new THREE.Quaternion(), []);
  const tmpYawQ = useMemo(() => new THREE.Quaternion(), []);
  const tmpTiltQ = useMemo(() => new THREE.Quaternion(), []);
  const tmpUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const tmpEuler = useMemo(() => new THREE.Euler(), []);

  useFrame(({camera, scene}) => {
    // 1. Sync face & torso cel shadows LIVE to the scene's actual dominant DirectionalLight!
    findSceneKeyLightDir(scene, tmpKeyDir);
    headMat.uniforms.uKeyDir.value.copy(tmpKeyDir);
    torsoMat.uniforms.uKeyDir.value.copy(tmpKeyDir);

    // 2. Keep head outline & torso outline width uniform regardless of camera aspect
    const asp = (camera as THREE.PerspectiveCamera).aspect || (9 / 16);
    inkTorsoMat.uniforms.uAspect.value = asp;
    inkHeadMat.uniforms.uAspect.value = asp;
    inkEarMat.uniforms.uAspect.value = asp;

    // 3. Head rotation (natural body/acting rotation by default; optional Y-billboard if explicitly enabled)
    const hObj = headRef.current;
    if (hObj) {
      if (billboardHead && hObj.parent) {
        hObj.parent.getWorldQuaternion(tmpParentQ);
        hObj.getWorldPosition(tmpHeadWorld);
        const dx = camera.position.x - tmpHeadWorld.x;
        const dz = camera.position.z - tmpHeadWorld.z;
        const yaw = Math.atan2(dx, dz);
        tmpYawQ.setFromAxisAngle(tmpUp, yaw);
        tmpEuler.set(headTilt[0], headTilt[1] * 0.25, headTilt[2]);
        tmpTiltQ.setFromEuler(tmpEuler);
        // localQ = parentQ^-1 * camYawQ * localTiltQ
        hObj.quaternion.copy(tmpParentQ).invert().multiply(tmpYawQ).multiply(tmpTiltQ);
      } else {
        hObj.rotation.set(headTilt[0], headTilt[1], headTilt[2]);
      }
    }
  });

  const effScale = scale * sil.heightScale;
  const hipY = sit ? sil.hipY * 0.66 : sil.hipY;
  const shL: [number, number, number] = [-sil.shoulderX * 0.96, sil.shoulderY, 0.01];
  const shR: [number, number, number] = [sil.shoulderX * 0.96, sil.shoulderY, 0.01];
  const hL: [number, number, number] = [-sil.hipX, 0.04, 0.0];
  const hR: [number, number, number] = [sil.hipX, 0.04, 0.0];

  const footY = -(hipY - 0.002);
  const kneeY = footY * 0.50;
  const defaultLimbs: LimbPose = {
    armL: [[-sil.shoulderX - 0.08, sil.shoulderY - 0.16, 0.04], [-sil.shoulderX - 0.05, 0.06, 0.07]],
    armR: [[sil.shoulderX + 0.08, sil.shoulderY - 0.16, 0.04], [sil.shoulderX + 0.05, 0.06, 0.07]],
    legL: [[-sil.hipX - 0.006, kneeY, 0.01], [-sil.hipX - 0.006, footY, 0.01]],
    legR: [[sil.hipX + 0.006, kneeY, 0.01], [sil.hipX + 0.006, footY, 0.01]],
  };
  const L: LimbPose = {
    armL: limbs?.armL ?? defaultLimbs.armL,
    armR: limbs?.armR ?? defaultLimbs.armR,
    legL: limbs?.legL ?? defaultLimbs.legL,
    legR: limbs?.legR ?? defaultLimbs.legR,
  };

  const sleeveR = sil.armRadius * 1.62;
  const pantR = sil.legRadius * 1.72;
  const bobbyFist = who === 'bobby' && (expr === 'angry' || expr === 'rage' || expr === 'frustrated' || expr === 'neutral');

  const resolvedLift = shadesLift !== undefined ? shadesLift : (shadesDrop > 0 ? -Math.min(1, shadesDrop) : 0);
  const shadesY = 0.022 + resolvedLift * 0.105;
  const shadesZ = 0.242 + (resolvedLift > 0.2 ? resolvedLift * 0.032 : 0);
  const shadesRotX = resolvedLift > 0 ? -resolvedLift * 0.34 : -resolvedLift * 0.24;

  return (
    <group position={position} rotation={rotation} scale={[effScale * squash[0], effScale * squash[1], effScale * squash[2]]}>
      <group position={[0, hipY, 0]}>
        {/* PROPER COLORED TROUSERS / JEANS + CUFFS + SCULPTED SNEAKERS/LOAFERS */}
        {(!sit || showSeatedLegs) && (() => {
          const legL0: [number, number, number] = sit ? [-sil.hipX - 0.052,  0.02, 0.32] : L.legL[0];
          const legL1: [number, number, number] = sit ? [-sil.hipX - 0.028, -0.41, 0.27] : L.legL[1];
          const legR0: [number, number, number] = sit ? [ sil.hipX + 0.052,  0.02, 0.32] : L.legR[0];
          const legR1: [number, number, number] = sit ? [ sil.hipX + 0.028, -0.41, 0.27] : L.legR[1];
          const hipLSit: [number, number, number] = sit ? [-sil.hipX, 0.03, 0.02] : hL;
          const hipRSit: [number, number, number] = sit ? [ sil.hipX, 0.03, 0.02] : hR;
          return (
          <>
            <ClothTube a={hipLSit} b={legL0} rTop={pantR * 1.06} rBot={pantR} color={garm.pants} sil={silhouetteMode} />
            <ClothJoint pos={legL0} r={pantR} color={garm.pants} sil={silhouetteMode} />
            <ClothTube a={legL0} b={legL1} rTop={pantR} rBot={pantR * 0.90} color={garm.pants} sil={silhouetteMode} />
            {garm.pantCuff && <CuffBand a={legL0} b={[legL1[0], legL1[1] + 0.055, legL1[2]]} r={pantR * 0.98} color={garm.pantCuff} sil={silhouetteMode} />}
            <ShoeMesh pos={legL1} color={garm.shoe} shoeScale={sil.shoeScale} isDress={garm.isDressShoe} sil={silhouetteMode} />

            <ClothTube a={hipRSit} b={legR0} rTop={pantR * 1.06} rBot={pantR} color={garm.pants} sil={silhouetteMode} />
            <ClothJoint pos={legR0} r={pantR} color={garm.pants} sil={silhouetteMode} />
            <ClothTube a={legR0} b={legR1} rTop={pantR} rBot={pantR * 0.90} color={garm.pants} sil={silhouetteMode} />
            {garm.pantCuff && <CuffBand a={legR0} b={[legR1[0], legR1[1] + 0.055, legR1[2]]} r={pantR * 0.98} color={garm.pantCuff} sil={silhouetteMode} />}
            <ShoeMesh pos={legR1} color={garm.shoe} shoeScale={sil.shoeScale} isDress={garm.isDressShoe} sil={silhouetteMode} />

            {/* Clean pelvis / waist cap joining legs smoothly into flat shirt hem */}
            <mesh position={[0, 0.025, 0]} scale={[sil.torsoWidthMul * 0.95, 0.55, sil.torsoDepthMul * 0.88]}>
              <cylinderGeometry args={[sil.torsoRadius * 0.86, sil.torsoRadius * 0.86, 0.14, 18]} />
              {silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color={garm.pants} gradientMap={TOON_RAMP} />}
            </mesh>
          </>
          );
        })()}

        <group rotation={torsoTilt}>
          {/* SCULPTED CYLINDRICAL TORSO (real-light cel + fixed shine + uniform-width ink outline!) */}
          <group position={[0, sil.torsoY, 0]} scale={[sil.torsoWidthMul, 1, sil.torsoDepthMul]}>
            <mesh geometry={torsoGeo} castShadow material={silhouetteMode ? undefined : torsoMat}>
              {silhouetteMode && <meshBasicMaterial color={INK_COL} />}
            </mesh>
            {!silhouetteMode && (
              <mesh geometry={torsoGeo} material={inkTorsoMat} />
            )}
          </group>

          {/* Mona Lisa visibly stuffed INSIDE Vincenzo's stretched painter's apron (straps, pocket, brush & peeking board corner!) */}
          {smockBulge && !silhouetteMode && (
            <group position={[0, sil.torsoY + 0.04, 0.14]} rotation={[0.07, 0, 0.05]}>
              {/* Peeking corner of the walnut Mona Lisa board poking out top-right behind the apron edge! */}
              <group position={[0.11, 0.21, -0.018]} rotation={[0, 0, -0.18]}>
                <mesh>
                  <boxGeometry args={[0.16, 0.14, 0.022]} />
                  <meshToonMaterial color="#6B4A2E" gradientMap={TOON_RAMP} />
                </mesh>
                <mesh scale={[1.08, 1.10, 1.25]}>
                  <boxGeometry args={[0.16, 0.14, 0.022]} />
                  <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
                </mesh>
                {monaTex && (
                  <mesh position={[0, 0, 0.013]}>
                    <planeGeometry args={[0.135, 0.115]} />
                    <meshBasicMaterial map={monaTex} />
                  </mesh>
                )}
              </group>
              {/* Stretched cream canvas smock tightly pulled over the rectangular painting */}
              <mesh scale={[1.0, 1.0, 1.0]}>
                <boxGeometry args={[0.35, 0.45, 0.082]} />
                <meshToonMaterial color="#F2EEE2" gradientMap={TOON_RAMP} />
              </mesh>
              <mesh scale={[1.04, 1.03, 1.14]}>
                <boxGeometry args={[0.35, 0.45, 0.082]} />
                <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
              </mesh>
              {/* Horizontal apron waist strap pulled tight across the bulge */}
              <mesh position={[0, -0.045, 0.004]}>
                <boxGeometry args={[0.365, 0.042, 0.088]} />
                <meshToonMaterial color="#DDD4BE" gradientMap={TOON_RAMP} />
              </mesh>
              <mesh position={[0, -0.045, 0.049]}>
                <boxGeometry args={[0.355, 0.008, 0.006]} />
                <meshBasicMaterial color={INK_COL} />
              </mesh>
              <mesh position={[0, -0.068, 0.049]}>
                <boxGeometry args={[0.355, 0.008, 0.006]} />
                <meshBasicMaterial color={INK_COL} />
              </mesh>
              {/* Front apron pocket + subtle tension creases + red-tipped paintbrush */}
              <mesh position={[0, -0.145, 0.044]}>
                <boxGeometry args={[0.19, 0.115, 0.014]} />
                <meshToonMaterial color="#E5DEC8" gradientMap={TOON_RAMP} />
              </mesh>
              <mesh position={[0, -0.145, 0.044]} scale={[1.05, 1.07, 1.25]}>
                <boxGeometry args={[0.19, 0.115, 0.014]} />
                <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
              </mesh>
              <group position={[0.055, -0.04, 0.052]} rotation={[0, 0, -0.18]}>
                <mesh><boxGeometry args={[0.018, 0.12, 0.012]} /><meshToonMaterial color="#C88A3B" gradientMap={TOON_RAMP} /></mesh>
                <mesh position={[0, 0.072, 0]}><boxGeometry args={[0.022, 0.026, 0.014]} /><meshToonMaterial color="#E62E2D" gradientMap={TOON_RAMP} /></mesh>
              </group>
              {/* Two crisp diagonal tension crease lines across top corners of stretched fabric */}
              <mesh position={[-0.10, 0.15, 0.043]} rotation={[0, 0, 0.55]}>
                <boxGeometry args={[0.09, 0.008, 0.005]} />
                <meshBasicMaterial color="#9B927F" />
              </mesh>
              <mesh position={[0.08, 0.12, 0.043]} rotation={[0, 0, -0.45]}>
                <boxGeometry args={[0.10, 0.008, 0.005]} />
                <meshBasicMaterial color="#9B927F" />
              </mesh>
            </group>
          )}

          {/* Short stylized neck grounding head onto shoulders */}
          <group position={[0, sil.torsoY + torsoH * 0.52, 0]}>
            <mesh><cylinderGeometry args={[0.058, 0.066, 0.12, 14]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#EBF0F6" gradientMap={TOON_RAMP} />}</mesh>
            {!silhouetteMode && <mesh scale={[1.18, 1.02, 1.18]}><cylinderGeometry args={[0.058, 0.066, 0.12, 14]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
          </group>

          {/* Richie's tailored broad suit shoulder pads */}
          {garm.isSuit && (
            <group position={[0, sil.shoulderY + 0.015, 0]}>
              {[-1, 1].map((s) => (
                <group key={'pad' + s} position={[s * 0.155, 0, 0]} scale={[1.15, 0.72, 0.92]}>
                  <mesh><sphereGeometry args={[0.088, 14, 10]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color={garm.sleeve} gradientMap={TOON_RAMP} />}</mesh>
                  {!silhouetteMode && <mesh scale={1.10}><sphereGeometry args={[0.088, 14, 10]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                </group>
              ))}
            </group>
          )}

          {/* Sculpted Hoodie Collar Ring + Back Hood Fold (Bobby & Timmy) */}
          {garm.hasHood && (
            <group position={[0, sil.torsoY + torsoH * 0.45, -0.02]}>
              <mesh rotation={[Math.PI * 0.46, 0, 0]} scale={[1.12, 0.98, 0.72]}>
                <torusGeometry args={[0.105, 0.042, 10, 20]} />
                {silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color={garm.sleeve} gradientMap={TOON_RAMP} />}
              </mesh>
              <group position={[0, 0.00, -0.14]} rotation={[0.45, 0, 0]} scale={[1.25, 0.74, 0.85]}>
                <mesh><sphereGeometry args={[0.11, 14, 10]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color={garm.sleeve} gradientMap={TOON_RAMP} />}</mesh>
                {!silhouetteMode && <mesh scale={1.09}><sphereGeometry args={[0.11, 14, 10]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
              </group>
            </group>
          )}

          {/* COLORED SLEEVES + RIBBED CUFFS + STYLIZED CARTOON HANDS */}
          <ClothJoint pos={shL} r={sleeveR * 1.05} color={garm.sleeve} sil={silhouetteMode} />
          <ClothTube a={shL} b={L.armL[0]} rTop={sleeveR * 1.02} rBot={sleeveR * 0.92} color={garm.sleeve} sil={silhouetteMode} />
          <ClothJoint pos={L.armL[0]} r={sleeveR * 0.92} color={garm.sleeve} sil={silhouetteMode} />
          <ClothTube a={L.armL[0]} b={L.armL[1]} rTop={sleeveR * 0.92} rBot={sleeveR * 0.80} color={garm.sleeve} sil={silhouetteMode} />
          <CuffBand a={L.armL[0]} b={L.armL[1]} r={sleeveR * 0.88} color={garm.cuff} sil={silhouetteMode} />
          <CartoonHand pos={L.armL[1]} side={-1} radius={sil.handRadius} fist={bobbyFist} sil={silhouetteMode} watchGold={who === 'richie'} tablet={tabletInLeft} tabletTex={tabletTex} phone={phoneInLeft} phoneTex={phoneTex} receipt={receiptInLeft} receiptTex={receiptTex} brassKey={brassKeyInLeft} />

          <ClothJoint pos={shR} r={sleeveR * 1.05} color={garm.sleeve} sil={silhouetteMode} />
          <ClothTube a={shR} b={L.armR[0]} rTop={sleeveR * 1.02} rBot={sleeveR * 0.92} color={garm.sleeve} sil={silhouetteMode} />
          <ClothJoint pos={L.armR[0]} r={sleeveR * 0.92} color={garm.sleeve} sil={silhouetteMode} />
          <ClothTube a={L.armR[0]} b={L.armR[1]} rTop={sleeveR * 0.92} rBot={sleeveR * 0.80} color={garm.sleeve} sil={silhouetteMode} />
          <CuffBand a={L.armR[0]} b={L.armR[1]} r={sleeveR * 0.88} color={garm.cuff} sil={silhouetteMode} />
          <CartoonHand pos={L.armR[1]} side={1} radius={sil.handRadius} fist={bobbyFist} sil={silhouetteMode} coffee={coffeeInRight} teacup={teacupInRight} goldCard={goldCardInRight} fries={friesInRight} milkshake={milkshakeInRight} charcoalToast={charcoalToastInRight} toastBitten={toastBitten} monaLisa={monaLisaInRight} monaTex={monaTex} wrench={wrenchInRight} />

          {/* HEAD (REAL-LIGHT SHADOW + FIXED SHINE + UNIFORM INK; turns naturally with body/acting) */}
          <group ref={headRef} position={[0, sil.headY, 0]} rotation={headTilt}>
            <group scale={sil.headScale}>
              <mesh material={silhouetteMode ? undefined : headMat}>
                <sphereGeometry args={[0.248, 30, 24]} />
                {silhouetteMode && <meshBasicMaterial color={INK_COL} />}
              </mesh>
              {!silhouetteMode && (
                <mesh material={inkHeadMat}>
                  <sphereGeometry args={[0.248, 30, 24]} />
                </mesh>
              )}
              {/* Cleanly seated cartoon side ears matching real-light shader */}
              {sil.ears && [-1, 1].map((s) => (
                <group key={'ear' + s} position={[s * 0.236, -0.020, -0.014]} scale={[0.56, 0.92, 0.62]}>
                  <mesh material={silhouetteMode ? undefined : headMat}><sphereGeometry args={[0.056, 12, 10]} />{silhouetteMode && <meshBasicMaterial color={INK_COL} />}</mesh>
                  {!silhouetteMode && <mesh material={inkEarMat}><sphereGeometry args={[0.056, 12, 10]} /></mesh>}
                </group>
              ))}
              {!silhouetteMode && (
                <mesh renderOrder={2}>
                  <sphereGeometry args={[0.252, 26, 20, Math.PI * 0.5 - 0.68, 1.36, Math.PI * 0.5 - 0.64, 1.28]} />
                  <meshBasicMaterial map={fTex} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
                </mesh>
              )}
            </group>

            {/* ---------- MR. ZERO ---------- */}
            {who === 'mr_zero' && (
              <group position={[0, 0.082, -0.022]} rotation={[-0.18, 0, 0]}>
                <mesh scale={[1.01, 0.88, 1.05]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#141418" gradientMap={TOON_RAMP} />}</mesh>
                {!silhouetteMode && <mesh scale={[1.06, 0.93, 1.10]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                <HairSpike pos={[-0.08, 0.14, 0.14]} rot={[0.55, 0.1, 0.35]} len={0.14} width={0.10} bend={-0.06} color="#141418" sil={silhouetteMode} />
                <HairSpike pos={[0.08, 0.14, 0.14]} rot={[0.55, -0.1, -0.35]} len={0.14} width={0.10} bend={0.06} color="#141418" sil={silhouetteMode} />
              </group>
            )}

            {/* ---------- RICHIE RICH: Sculpted Side-Parted Pompadour + Sideburns + Wayfarer Shades ---------- */}
            {who === 'richie' && (
              <group>
                <group position={[0, 0.072, -0.020]} rotation={[-0.16, 0, 0]}>
                  {/* Full rear/top hair crown */}
                  <mesh scale={[1.02, 0.90, 1.05]}><sphereGeometry args={[0.248, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#18181C" gradientMap={TOON_RAMP} />}</mesh>
                  {!silhouetteMode && <mesh scale={[1.07, 0.95, 1.10]}><sphereGeometry args={[0.248, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                  {/* Tapered sideburns hugging both sides of head */}
                  {[-1, 1].map((s) => (
                    <HairSpike key={'rsb' + s} pos={[s * 0.228, -0.005, 0.025]} rot={[0, s * Math.PI * 0.5, Math.PI]} len={0.12} width={0.082} bend={-s * 0.015} depth={0.036} color="#18181C" sil={silhouetteMode} />
                  ))}
                  {/* Sleek compact side-swept pompadour crest hugging the skull (NO giant shark fin!) */}
                  <HairSpike pos={[-0.08, 0.145, 0.11]} rot={[0.10, 0.15, -1.08]} len={0.14} width={0.12} bend={0.05} depth={0.095} color="#18181C" sil={silhouetteMode} />
                  <HairSpike pos={[ 0.03, 0.165, 0.11]} rot={[0.14, -0.10, -0.95]} len={0.13} width={0.115} bend={0.05} depth={0.088} color="#18181C" sil={silhouetteMode} />
                  <HairSpike pos={[ 0.14, 0.120, 0.09]} rot={[0.10, -0.35, -1.25]} len={0.095} width={0.085} bend={0.03} depth={0.060} color="#18181C" sil={silhouetteMode} />
                </group>
                {/* Sleek Wayfarer Sunglasses with Gold Temple Arms — lift UP onto forehead on SHOCKED! */}
                {!silhouetteMode && (
                  <group position={[0, shadesY, shadesZ]} rotation={[shadesRotX, 0, 0]}>
                    {[-0.072, 0.072].map((lx, i) => (
                      <group key={i} position={[lx, 0, 0]}>
                        <mesh geometry={lensGeo}><meshBasicMaterial color="#111116" /></mesh>
                        <mesh geometry={lensGeo} scale={[1.10, 1.12, 1.25]}><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                        {/* Crisp diagonal lens glint */}
                        <mesh position={[-0.018, 0.004, 0.012]} rotation={[0, 0, 0.52]}><planeGeometry args={[0.012, 0.052]} /><meshBasicMaterial color="#585D74" /></mesh>
                      </group>
                    ))}
                    <mesh position={[0, 0.028, 0.004]}><boxGeometry args={[0.26, 0.016, 0.012]} /><meshBasicMaterial color="#111116" /></mesh>
                    {[-0.138, 0.138].map((tx, i) => (
                      <mesh key={'arm' + i} position={[tx, 0.024, -0.080]}><boxGeometry args={[0.011, 0.016, 0.165]} /><meshToonMaterial color="#F2B705" gradientMap={TOON_RAMP} /></mesh>
                    ))}
                  </group>
                )}
              </group>
            )}

            {/* ---------- LEXI ---------- */}
            {who === 'lexi' && (
              <group position={[0, 0.075, -0.018]} rotation={[-0.16, 0, 0]}>
                <mesh scale={[1.04, 0.89, 1.06]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.54]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#1A1A1F" gradientMap={TOON_RAMP} />}</mesh>
                {!silhouetteMode && <mesh scale={[1.09, 0.94, 1.11]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.54]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                <HairSpike pos={[-0.08, 0.145, 0.14]} rot={[0.28, 0.18, 0.55]} len={0.18} width={0.12} bend={-0.08} color="#1A1A1F" sil={silhouetteMode} />
                <mesh position={[0, 0.205, -0.14]} rotation={[0.45, 0, 0]}><torusGeometry args={[0.056, 0.022, 10, 18]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#6E1FA8" gradientMap={TOON_RAMP} />}</mesh>
                <group position={[0, 0.16, -0.20]} rotation={[-0.55, 0, 0]}>
                  <mesh scale={[0.75, 1.5, 0.75]}><sphereGeometry args={[0.11, 16, 12]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#1A1A1F" gradientMap={TOON_RAMP} />}</mesh>
                  {!silhouetteMode && <mesh scale={[0.82, 1.57, 0.82]}><sphereGeometry args={[0.11, 16, 12]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                </group>
              </group>
            )}

            {/* ---------- TIMMY: Spiky Sandy-Tan Messy Hair + Sideburns ---------- */}
            {who === 'timmy' && (
              <group position={[0, 0.072, -0.020]} rotation={[-0.16, 0, 0]}>
                <mesh scale={[1.07, 0.90, 1.07]}><sphereGeometry args={[0.248, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#B68D5C" gradientMap={TOON_RAMP} />}</mesh>
                {!silhouetteMode && <mesh scale={[1.12, 0.95, 1.12]}><sphereGeometry args={[0.248, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                {/* Sideburns */}
                {[-1, 1].map((s) => (
                  <HairSpike key={'tsb' + s} pos={[s * 0.240, -0.01, 0.02]} rot={[0, s * Math.PI * 0.5, Math.PI]} len={0.11} width={0.088} bend={-s * 0.02} depth={0.04} color="#B68D5C" sil={silhouetteMode} />
                ))}
                {/* Soft skull-hugging tousled sandy tufts (matches OA_CHAR_03_Timmy_Ref_v1.jpg!) */}
                <HairSpike pos={[-0.14, 0.13, 0.08]} rot={[0.10, 0.25, 1.05]} len={0.11} width={0.10} bend={-0.03} depth={0.065} color="#B68D5C" sil={silhouetteMode} />
                <HairSpike pos={[-0.03, 0.175, 0.08]} rot={[0.12, 0, 0.65]} len={0.11} width={0.11} bend={0.04} depth={0.068} color="#B68D5C" sil={silhouetteMode} />
                <HairSpike pos={[0.09, 0.155, 0.08]} rot={[0.12, -0.18, -0.78]} len={0.11} width={0.105} bend={0.04} depth={0.065} color="#B68D5C" sil={silhouetteMode} />
                <HairSpike pos={[0.17, 0.11, 0.05]} rot={[0.06, -0.35, -1.25]} len={0.09} width={0.085} bend={0.02} depth={0.055} color="#B68D5C" sil={silhouetteMode} />
                <HairSpike pos={[0.02, 0.145, -0.13]} rot={[-0.95, 0, -0.30]} len={0.095} width={0.095} bend={0.03} depth={0.058} color="#B68D5C" sil={silhouetteMode} />
              </group>
            )}

            {/* ---------- BOBBY BROWN: Curved Backwards Snapback Cap + Arch + Spiky Bangs + Sideburns ---------- */}
            {who === 'bobby' && (
              <group>
                {/* Dark hair base peeking beneath sides & back ONLY (never clips white forehead!) */}
                <mesh position={[0, 0.042, -0.058]} scale={[1.01, 0.66, 0.94]}>
                  <sphereGeometry args={[0.244, 22, 16, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.42]} />
                  {silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#3B281B" gradientMap={TOON_RAMP} />}
                </mesh>
                {[-1, 1].map((s) => (
                  <HairSpike key={'bsb' + s} pos={[s * 0.232, 0.055, 0.015]} rot={[0, s * Math.PI * 0.5, Math.PI]} len={0.11} width={0.082} bend={-s * 0.015} depth={0.038} color="#3B281B" sil={silhouetteMode} />
                ))}
                {/* Curved Orange Baseball Cap (lifted slightly so furious brows read cleanly underneath!) */}
                <group position={[0, 0.108, -0.012]} rotation={[-0.22, 0, 0]}>
                  <mesh scale={[1.05, 0.90, 1.05]}><sphereGeometry args={[0.248, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.54]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#F27D16" gradientMap={TOON_RAMP} />}</mesh>
                  {!silhouetteMode && <mesh scale={[1.10, 0.95, 1.10]}><sphereGeometry args={[0.248, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.54]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                  {/* Top cap button */}
                  <mesh position={[0, 0.228, 0]}><sphereGeometry args={[0.028, 10, 8]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#F27D16" gradientMap={TOON_RAMP} />}</mesh>
                  {/* Thick curved backwards visor brim */}
                  <group position={[0, 0.016, -0.255]} rotation={[0.28, 0, 0]}>
                    <mesh scale={[1.08, 0.16, 1.24]}><cylinderGeometry args={[0.172, 0.184, 0.10, 20]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#F27D16" gradientMap={TOON_RAMP} />}</mesh>
                    {!silhouetteMode && <mesh scale={[1.14, 0.25, 1.29]}><cylinderGeometry args={[0.172, 0.184, 0.10, 20]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                  </group>
                  {/* Front snapback arch opening + strap + compact spiky dark-brown hair tufts */}
                  {!silhouetteMode && (
                    <>
                      <mesh position={[0, 0.028, 0.248]}><boxGeometry args={[0.155, 0.030, 0.024]} /><meshToonMaterial color="#C85E0B" gradientMap={TOON_RAMP} /></mesh>
                      <mesh position={[0, 0.056, 0.224]} rotation={[Math.PI * 0.5, 0, 0]} scale={[1.12, 0.55, 0.86]}>
                        <cylinderGeometry args={[0.070, 0.070, 0.048, 16, 1, false, 0, Math.PI]} />
                        <meshToonMaterial color="#3B281B" gradientMap={TOON_RAMP} />
                      </mesh>
                    </>
                  )}
                  <HairSpike pos={[-0.044, 0.068, 0.225]} rot={[-0.30, 0.15, 0.65]} len={0.080} width={0.064} bend={-0.02} depth={0.042} color="#3B281B" sil={silhouetteMode} />
                  <HairSpike pos={[ 0.004, 0.076, 0.228]} rot={[-0.25, 0.0,  0.15]} len={0.088} width={0.068} bend={ 0.02} depth={0.044} color="#3B281B" sil={silhouetteMode} />
                  <HairSpike pos={[ 0.050, 0.066, 0.222]} rot={[-0.30, -0.15,-0.62]} len={0.076} width={0.062} bend={ 0.02} depth={0.040} color="#3B281B" sil={silhouetteMode} />
                </group>
              </group>
            )}

            {/* ---------- JACK MILLER: Tousled Swept Dark-Brown Hair + Sideburns ---------- */}
            {who === 'jack' && (
              <group position={[0, 0.072, -0.020]} rotation={[-0.16, 0, 0]}>
                <mesh scale={[1.03, 0.89, 1.05]}><sphereGeometry args={[0.248, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} />{silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#4A3525" gradientMap={TOON_RAMP} />}</mesh>
                {!silhouetteMode && <mesh scale={[1.08, 0.94, 1.10]}><sphereGeometry args={[0.248, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>}
                {/* Sideburns */}
                {[-1, 1].map((s) => (
                  <HairSpike key={'jsb' + s} pos={[s * 0.232, -0.008, 0.022]} rot={[0, s * Math.PI * 0.5, Math.PI]} len={0.115} width={0.084} bend={-s * 0.015} depth={0.038} color="#4A3525" sil={silhouetteMode} />
                ))}
                {/* Soft skull-hugging tousled brown locks matching OA_CHAR_01_JackMiller_Ref_v1.jpg */}
                <HairSpike pos={[-0.12, 0.135, 0.09]} rot={[0.10, 0.20, 1.02]} len={0.105} width={0.105} bend={-0.03} depth={0.062} color="#4A3525" sil={silhouetteMode} />
                <HairSpike pos={[ 0.00, 0.168, 0.08]} rot={[0.12, -0.05, 0.62]} len={0.105} width={0.115} bend={ 0.04} depth={0.066} color="#4A3525" sil={silhouetteMode} />
                <HairSpike pos={[ 0.125, 0.135, 0.08]} rot={[0.10, -0.25, -1.00]} len={0.10} width={0.10} bend={ 0.03} depth={0.060} color="#4A3525" sil={silhouetteMode} />
                <HairSpike pos={[-0.03, 0.145, -0.13]} rot={[-0.95, 0.1, 0.22]} len={0.095} width={0.095} bend={-0.03} depth={0.056} color="#4A3525" sil={silhouetteMode} />
              </group>
            )}

            {/* ---------- VINCENZO (1911): Forward Flat Cap + Dark Wavy Side Curls ---------- */}
            {who === 'vincenzo' && (
              <group>
                {/* Dark wavy espresso curls peeking along sides & nape */}
                <mesh position={[0, 0.042, -0.055]} scale={[1.03, 0.68, 0.96]}>
                  <sphereGeometry args={[0.244, 22, 16, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.42]} />
                  {silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#2B1D16" gradientMap={TOON_RAMP} />}
                </mesh>
                {[-1, 1].map((s) => (
                  <HairSpike key={'vsb' + s} pos={[s * 0.236, 0.045, 0.015]} rot={[0, s * Math.PI * 0.5, Math.PI]} len={0.115} width={0.090} bend={-s * 0.025} depth={0.044} color="#2B1D16" sil={silhouetteMode} />
                ))}
                {/* Classic 1911 Dark Sepia Flat/Newsboy Peaked Cap worn jaunty forward */}
                <group position={[0, 0.132, -0.005]} rotation={[-0.08, 0, -0.03]}>
                  {/* Soft wide beret-like flat crown */}
                  <mesh position={[0, 0.045, 0.01]} scale={[1.18, 0.54, 1.24]}>
                    <sphereGeometry args={[0.236, 26, 18]} />
                    {silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#3A2B24" gradientMap={TOON_RAMP} />}
                  </mesh>
                  {!silhouetteMode && (
                    <mesh position={[0, 0.045, 0.01]} scale={[1.23, 0.60, 1.29]}>
                      <sphereGeometry args={[0.236, 26, 18]} />
                      <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
                    </mesh>
                  )}
                  {/* Top button */}
                  <mesh position={[0, 0.175, 0.01]}>
                    <sphereGeometry args={[0.024, 10, 8]} />
                    {silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#241A15" gradientMap={TOON_RAMP} />}
                  </mesh>
                  {/* Short forward peaked visor */}
                  <group position={[0, -0.008, 0.225]} rotation={[0.14, 0, 0]}>
                    <mesh scale={[1.02, 0.15, 0.92]}>
                      <cylinderGeometry args={[0.165, 0.180, 0.10, 20]} />
                      {silhouetteMode ? <meshBasicMaterial color={INK_COL} /> : <meshToonMaterial color="#241A15" gradientMap={TOON_RAMP} />}
                    </mesh>
                    {!silhouetteMode && (
                      <mesh scale={[1.08, 0.24, 0.98]}>
                        <cylinderGeometry args={[0.165, 0.180, 0.10, 20]} />
                        <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
                      </mesh>
                    )}
                  </group>
                </group>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
