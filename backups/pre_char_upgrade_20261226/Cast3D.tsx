import React, {useMemo} from 'react';
import * as THREE from 'three';
import {TOON_RAMP} from './PaintedTextures';

const INK_COL = '#0E0D11';
const LIMB_COL = '#0E0D11';

export type CastWho = 'mr_zero' | 'richie' | 'lexi' | 'timmy' | 'bobby' | 'jack';
export type CastExpr =
  | 'neutral' | 'deadpan' | 'smirk' | 'smug' | 'happy' | 'laughing' | 'excited'
  | 'confused' | 'suspicious' | 'nervous' | 'panic' | 'angry' | 'rage' | 'dazed'
  | 'blink' | 'halfblink';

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
  shadesDrop?: number;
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
  return makeCanvasTex(`cast4_v2_torso_${who}`, 512, 256, (g, w, h) => {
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
      g.beginPath(); g.moveTo(cx - 42, 0); g.lineTo(cx + 42, 0); g.lineTo(cx, 128); g.closePath(); g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 4.5; g.stroke();
      g.fillStyle = '#531DA3';
      g.beginPath(); g.moveTo(cx - 42, 0); g.lineTo(cx - 64, 52); g.lineTo(cx - 12, 134); g.lineTo(cx, 128); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx + 42, 0); g.lineTo(cx + 64, 52); g.lineTo(cx + 12, 134); g.lineTo(cx, 128); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = INK_COL; g.lineWidth = 14;
      g.beginPath(); g.arc(cx, 24, 54, 0.25, Math.PI - 0.25); g.stroke();
      g.strokeStyle = '#F2B705'; g.lineWidth = 8;
      g.beginPath(); g.arc(cx, 24, 54, 0.25, Math.PI - 0.25); g.stroke();
      g.fillStyle = '#F2B705';
      g.beginPath(); g.arc(cx, 92, 19, 0, Math.PI * 2); g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 4; g.stroke();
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
      g.beginPath(); g.moveTo(cx - 54, 34); g.quadraticCurveTo(cx, 70, cx + 54, 34); g.stroke();
      for (const s of [-1, 1]) {
        g.strokeStyle = INK_COL; g.lineWidth = 10;
        g.beginPath(); g.moveTo(cx + s * 16, 50); g.quadraticCurveTo(cx + s * 22, 108, cx + s * 18, 148); g.stroke();
        g.strokeStyle = '#F7F5EE'; g.lineWidth = 5;
        g.beginPath(); g.moveTo(cx + s * 16, 50); g.quadraticCurveTo(cx + s * 22, 108, cx + s * 18, 148); g.stroke();
      }
      g.fillStyle = '#1A9143';
      g.beginPath(); g.moveTo(cx - 50, 152); g.lineTo(cx + 50, 152); g.lineTo(cx + 62, 214); g.lineTo(cx - 62, 214); g.closePath();
      g.fill(); g.strokeStyle = INK_COL; g.lineWidth = 4; g.stroke();
    } else if (who === 'bobby') {
      g.fillStyle = '#E62E2D'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#B81E1E'; g.fillRect(0, h - 22, w, 22);
      g.strokeStyle = INK_COL; g.lineWidth = 5;
      g.beginPath(); g.moveTo(cx - 56, 36); g.quadraticCurveTo(cx, 72, cx + 56, 36); g.stroke();
      for (const s of [-1, 1]) {
        g.strokeStyle = INK_COL; g.lineWidth = 10;
        g.beginPath(); g.moveTo(cx + s * 16, 52); g.quadraticCurveTo(cx + s * 22, 108, cx + s * 18, 148); g.stroke();
        g.strokeStyle = '#F7F5EE'; g.lineWidth = 5;
        g.beginPath(); g.moveTo(cx + s * 16, 52); g.quadraticCurveTo(cx + s * 22, 108, cx + s * 18, 148); g.stroke();
      }
      g.fillStyle = '#CF2424';
      g.beginPath(); g.moveTo(cx - 52, 152); g.lineTo(cx + 52, 152); g.lineTo(cx + 64, 214); g.lineTo(cx - 64, 214); g.closePath();
      g.fill(); g.strokeStyle = INK_COL; g.lineWidth = 4; g.stroke();
    } else {
      g.fillStyle = '#0077E6'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#FF6B00'; g.fillRect(cx - 42, 0, 84, h);
      g.strokeStyle = INK_COL; g.lineWidth = 5;
      g.beginPath(); g.arc(cx, 32, 34, 0.15, Math.PI - 0.15); g.stroke();
      g.fillStyle = '#005BB5';
      for (const s of [-1, 1]) {
        g.fillRect(cx + s * 42 - (s < 0 ? 12 : 0), 20, 12, h - 20);
        g.beginPath(); g.moveTo(cx + s * 42, 12); g.lineTo(cx + s * 42, h); g.stroke();
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(cx + s * 62, 165); g.lineTo(cx + s * 98, 195); g.stroke();
      }
    }
  });
}

function faceTex(who: CastWho, expr: CastExpr, gx: number, gy: number, mouthOpen: number, sweat: boolean): THREE.CanvasTexture {
  const qx = Math.round(gx * 3);
  const qy = Math.round(gy * 3);
  const mo = Math.round(mouthOpen * 4);
  return makeCanvasTex(`cast4_v2_face_${who}_${expr}_${qx}_${qy}_${mo}_${sweat ? 1 : 0}`, 256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const eyeY = 122;
    const eyeDx = 34;
    const px = qx * 2.8;
    const py = qy * 2.4;

    if (expr === 'rage' || expr === 'angry') {
      const rg = g.createRadialGradient(cx, 88, 12, cx, 88, 86);
      rg.addColorStop(0, expr === 'rage' ? 'rgba(235,45,45,0.42)' : 'rgba(235,65,55,0.22)');
      rg.addColorStop(1, 'rgba(235,45,45,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(cx, 88, 86, 0, Math.PI * 2); g.fill();
    }

    g.fillStyle = expr === 'panic' || expr === 'rage' ? 'rgba(255,85,80,0.28)' : 'rgba(240,120,115,0.16)';
    for (const s of [-1, 1]) {
      g.beginPath(); g.ellipse(cx + s * 56, 152, 16, 9, 0, 0, Math.PI * 2); g.fill();
      if (who === 'timmy') {
        g.fillStyle = '#8A6238';
        for (const [fx, fy] of [[-7, 0], [0, 6], [7, 0]]) {
          g.beginPath(); g.arc(cx + s * 54 + fx, 150 + fy, 2.3, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = 'rgba(240,120,115,0.16)';
      }
    }

    for (const s of [-1, 1]) {
      const ex = cx + s * eyeDx;
      if (expr === 'blink') {
        g.strokeStyle = INK_COL; g.lineWidth = 7;
        g.beginPath(); g.moveTo(ex - 16, eyeY + 4); g.lineTo(ex + 16, eyeY + 4); g.stroke();
      } else if (expr === 'laughing') {
        g.strokeStyle = INK_COL; g.lineWidth = 7.5;
        g.beginPath(); g.arc(ex, eyeY + 6, 15, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      } else if (expr === 'halfblink' || expr === 'suspicious') {
        const yOff = expr === 'suspicious' && s > 0 ? -3 : 0;
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY + 2 + yOff, 17, expr === 'suspicious' && s > 0 ? 11 : 7, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 5; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px * 0.85, eyeY + 2 + yOff, 5.0, 0, Math.PI * 2); g.fill();
      } else if (expr === 'nervous' || expr === 'panic' || expr === 'rage' || expr === 'angry' || expr === 'dazed' || expr === 'happy' || expr === 'excited' || expr === 'confused') {
        const ry = expr === 'panic' || expr === 'rage' || expr === 'excited' ? 24 : expr === 'confused' ? (s < 0 ? 22 : 15) : expr === 'happy' ? 20 : (s < 0 ? 22 : 19);
        const rx = expr === 'panic' || expr === 'excited' ? 20 : 18;
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY, rx, ry, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 6.5; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px, eyeY + py, expr === 'panic' ? 5.2 : 6.4, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(ex + px - 2, eyeY + py - 2, expr === 'excited' ? 3.8 : 2.4, 0, Math.PI * 2); g.fill();
      } else {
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

    for (const s of [-1, 1]) {
      const bx0 = cx + s * 16;
      const bx1 = cx + s * 52;
      g.strokeStyle = INK_COL;
      g.lineWidth = 8.5;
      if (expr === 'rage' || expr === 'angry') {
        g.beginPath(); g.moveTo(bx0, eyeY - (expr === 'rage' ? 17 : 20)); g.lineTo(bx1, eyeY - 34); g.stroke();
      } else if (expr === 'confused') {
        if (s > 0) {
          g.beginPath(); g.moveTo(bx0, eyeY - 29); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 40, bx1, eyeY - 26); g.stroke();
        } else {
          g.beginPath(); g.moveTo(bx0, eyeY - 22); g.lineTo(bx1, eyeY - 19); g.stroke();
        }
      } else if (expr === 'suspicious') {
        if (s > 0) {
          g.beginPath(); g.moveTo(bx0, eyeY - 28); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 36, bx1, eyeY - 25); g.stroke();
        } else {
          g.beginPath(); g.moveTo(bx0, eyeY - 18); g.lineTo(bx1, eyeY - 20); g.stroke();
        }
      } else if (expr === 'nervous' || expr === 'panic') {
        const lift = expr === 'panic' ? -10 : 0;
        g.beginPath(); g.moveTo(bx0, eyeY - 31 + lift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 37 + lift, bx1, eyeY - 23 + lift); g.stroke();
      } else if (expr === 'smirk' || expr === 'smug') {
        if (s > 0) {
          g.beginPath(); g.moveTo(bx0, eyeY - 29); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 38, bx1, eyeY - 27); g.stroke();
        } else {
          g.beginPath(); g.moveTo(bx0, eyeY - 19); g.lineTo(bx1, eyeY - 21); g.stroke();
        }
      } else if (expr === 'happy' || expr === 'laughing' || expr === 'excited') {
        g.beginPath(); g.moveTo(bx0, eyeY - 28); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 38, bx1, eyeY - 26); g.stroke();
      } else {
        g.beginPath(); g.moveTo(bx0, eyeY - 22); g.lineTo(bx1, eyeY - 24); g.stroke();
      }
    }

    const my = 172;
    g.strokeStyle = INK_COL;
    g.lineWidth = 6;
    if (expr === 'rage' || expr === 'angry') {
      // Now animates speech lip-sync even when shouting furiously!
      const hShout = 22 + mouthOpen * 18;
      g.fillStyle = '#5B111C';
      g.beginPath(); g.roundRect(cx - 28, my - 10, 56, hShout, 8); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF';
      g.fillRect(cx - 24, my - 8, 48, 9);
      if (mouthOpen > 0.35) {
        g.fillStyle = '#E8747C';
        g.beginPath(); g.ellipse(cx, my + hShout - 16, 14, 6, 0, 0, Math.PI * 2); g.fill();
      }
    } else if (mouthOpen > 0.20 && expr !== 'panic' && expr !== 'dazed') {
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
    } else if (expr === 'confused' || expr === 'nervous') {
      g.beginPath();
      g.moveTo(cx - 22, my + 4);
      g.quadraticCurveTo(cx - 12, my - 5, cx - 3, my + 4);
      g.quadraticCurveTo(cx + 6, my + 12, cx + 14, my + 1);
      g.quadraticCurveTo(cx + 20, my - 5, cx + 25, my + 3);
      g.stroke();
    } else if (expr === 'panic' || expr === 'dazed') {
      g.fillStyle = '#6E1E2B';
      g.beginPath(); g.ellipse(cx, my + 4, 15, 20, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (expr === 'smirk' || expr === 'smug' || expr === 'happy') {
      g.beginPath(); g.moveTo(cx - 18, my + 2); g.quadraticCurveTo(cx + 2, my + 12, cx + 22, my - 4); g.stroke();
    } else {
      g.beginPath(); g.moveTo(cx - 15, my + 3); g.quadraticCurveTo(cx, my + 5, cx + 16, my + 1); g.stroke();
    }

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
  });
}

const _up = new THREE.Vector3(0, 1, 0);

// Note: No castShadow on arms/hand props so white cartoon faces NEVER catch ugly dark shadow blobs!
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

const HairTuft: React.FC<{pos: [number, number, number]; rot?: [number, number, number]; scale?: [number, number, number]; color: string}> = ({pos, rot = [0, 0, 0], scale = [1, 1, 1], color}) => (
  <group position={pos} rotation={rot} scale={scale}>
    <mesh><sphereGeometry args={[0.085, 14, 10]} /><meshToonMaterial color={color} gradientMap={TOON_RAMP} /></mesh>
    <mesh scale={1.09}><sphereGeometry args={[0.085, 14, 10]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
  </group>
);

const HandOrb: React.FC<{
  pos: [number, number, number];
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
}> = ({pos, coffee, goldCard, fries, milkshake, tablet, tabletTex, charcoalToast, toastBitten, phone, phoneTex, receipt, receiptTex}) => (
  <group position={pos}>
    <mesh>
      <sphereGeometry args={[0.056, 14, 12]} />
      <meshToonMaterial color="#FBF9F4" gradientMap={TOON_RAMP} />
    </mesh>
    <mesh scale={1.16}>
      <sphereGeometry args={[0.056, 14, 12]} />
      <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
    </mesh>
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
        {/* Rounded bread crown */}
        <mesh position={[0, toastBitten ? 0.05 : 0.072, 0]} scale={[1.05, 0.52, 0.28]}>
          <sphereGeometry args={[0.082, 12, 10]} /><meshToonMaterial color="#2A2628" gradientMap={TOON_RAMP} />
        </mesh>
        {/* Subtle crisp ash/crumb flecks */}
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

const ShoeMesh: React.FC<{pos: [number, number, number]; color: string}> = ({pos, color}) => (
  <group position={pos}>
    <group position={[0, 0.046, 0.055]} scale={[0.92, 0.68, 1.52]}>
      <mesh castShadow receiveShadow><sphereGeometry args={[0.072, 18, 14]} /><meshToonMaterial color={color} gradientMap={TOON_RAMP} /></mesh>
      <mesh scale={[1.08, 1.14, 1.06]}><sphereGeometry args={[0.072, 18, 14]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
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
  squash = [1, 1, 1], shadesDrop = 0,
}) => {
  const tTex = useMemo(() => torsoTex(who), [who]);
  const fTex = useMemo(() => faceTex(who, expr, gaze[0], gaze[1], mouthOpen, sweat), [who, expr, gaze[0], gaze[1], mouthOpen, sweat]);

  const shoeCol = who === 'mr_zero' ? '#141519'
    : who === 'richie' ? '#1A1A22'
    : who === 'lexi' ? '#6E1FA8'
    : who === 'timmy' ? '#1FA84F'
    : who === 'bobby' ? '#E62E2D'
    : '#0077E6';

  const defaultLimbs: LimbPose = {
    armL: [[-0.24, 0.24, 0.05], [-0.20, 0.04, 0.08]],
    armR: [[0.24, 0.24, 0.05], [0.20, 0.04, 0.08]],
    legL: [[-0.09, -0.26, 0.02], [-0.09, -0.52, 0.02]],
    legR: [[0.09, -0.26, 0.02], [0.09, -0.52, 0.02]],
  };
  const L: LimbPose = {
    armL: limbs?.armL ?? defaultLimbs.armL,
    armR: limbs?.armR ?? defaultLimbs.armR,
    legL: limbs?.legL ?? defaultLimbs.legL,
    legR: limbs?.legR ?? defaultLimbs.legR,
  };

  const hipY = sit ? 0.36 : 0.54;
  const shL: [number, number, number] = [-0.15, 0.42, 0.02];
  const shR: [number, number, number] = [0.15, 0.42, 0.02];
  const hL: [number, number, number] = [-0.08, 0.02, 0.0];
  const hR: [number, number, number] = [0.08, 0.02, 0.0];

  return (
    <group position={position} rotation={rotation} scale={[scale * squash[0], scale * squash[1], scale * squash[2]]}>
      <group position={[0, hipY, 0]}>
        {!sit && (
          <>
            <InkTube a={hL} b={L.legL[0]} r={0.027} />
            <mesh position={L.legL[0]}><sphereGeometry args={[0.027, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
            <InkTube a={L.legL[0]} b={L.legL[1]} r={0.026} />
            <ShoeMesh pos={L.legL[1]} color={shoeCol} />

            <InkTube a={hR} b={L.legR[0]} r={0.027} />
            <mesh position={L.legR[0]}><sphereGeometry args={[0.027, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
            <InkTube a={L.legR[0]} b={L.legR[1]} r={0.026} />
            <ShoeMesh pos={L.legR[1]} color={shoeCol} />
          </>
        )}

        <group rotation={torsoTilt}>
          <group position={[0, 0.25, 0]}>
            <mesh rotation={[0, -Math.PI * 0.5, 0]} castShadow>
              <capsuleGeometry args={[0.165, 0.24, 12, 24]} />
              <meshToonMaterial map={tTex} gradientMap={TOON_RAMP} />
            </mesh>
            <mesh scale={1.06}>
              <capsuleGeometry args={[0.165, 0.24, 12, 24]} />
              <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
            </mesh>
          </group>

          {/* ARMS */}
          <InkTube a={shL} b={L.armL[0]} r={0.026} />
          <mesh position={L.armL[0]}><sphereGeometry args={[0.026, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
          <InkTube a={L.armL[0]} b={L.armL[1]} r={0.025} />
          <HandOrb pos={L.armL[1]} tablet={tabletInLeft} tabletTex={tabletTex} phone={phoneInLeft} phoneTex={phoneTex} receipt={receiptInLeft} receiptTex={receiptTex} />

          <InkTube a={shR} b={L.armR[0]} r={0.026} />
          <mesh position={L.armR[0]}><sphereGeometry args={[0.026, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
          <InkTube a={L.armR[0]} b={L.armR[1]} r={0.025} />
          <HandOrb pos={L.armR[1]} coffee={coffeeInRight} goldCard={goldCardInRight} fries={friesInRight} milkshake={milkshakeInRight} charcoalToast={charcoalToastInRight} toastBitten={toastBitten} />

          {/* HEAD + CURVED FACE + SCULPTED LAYERED HAIR */}
          <group position={[0, 0.69, 0]} rotation={headTilt}>
            <group scale={[1.0, 0.92, 0.95]}>
              <mesh>
                <sphereGeometry args={[0.248, 28, 22]} />
                <meshToonMaterial color="#FBF9F4" gradientMap={TOON_RAMP} />
              </mesh>
              <mesh scale={1.055}>
                <sphereGeometry args={[0.248, 28, 22]} />
                <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
              </mesh>
              <mesh renderOrder={2}>
                <sphereGeometry args={[0.252, 24, 18, Math.PI * 0.5 - 0.62, 1.24, Math.PI * 0.5 - 0.58, 1.16]} />
                <meshBasicMaterial map={fTex} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
              </mesh>
            </group>

            {who === 'mr_zero' && (
              <group position={[0, 0.082, -0.022]} rotation={[-0.18, 0, 0]}>
                <mesh scale={[1.05, 0.88, 1.07]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} /><meshToonMaterial color="#141418" gradientMap={TOON_RAMP} /></mesh>
                <mesh scale={[1.10, 0.93, 1.12]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                {/* Sleek combed-back contour + subtle widow's peak swoop (no pointy cones!) */}
                <HairTuft pos={[0, 0.135, 0.165]} rot={[0.20, 0, 0]} scale={[1.28, 0.36, 0.72]} color="#141418" />
                <HairTuft pos={[-0.08, 0.155, 0.135]} rot={[0.18, 0.2, 0.28]} scale={[0.95, 0.38, 0.68]} color="#141418" />
                <HairTuft pos={[0.08, 0.155, 0.135]} rot={[0.18, -0.2, -0.28]} scale={[0.95, 0.38, 0.68]} color="#141418" />
              </group>
            )}

            {who === 'richie' && (
              <group>
                <group position={[0, 0.084, -0.020]} rotation={[-0.18, 0, 0]}>
                  <mesh scale={[1.05, 0.88, 1.06]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} /><meshToonMaterial color="#18181C" gradientMap={TOON_RAMP} /></mesh>
                  <mesh scale={[1.10, 0.93, 1.11]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                  {/* Smooth sculpted pompadour wave matching Turnaround Sheet */}
                  <HairTuft pos={[0.04, 0.185, 0.14]} rot={[0.16, -0.15, -0.20]} scale={[1.38, 0.52, 0.85]} color="#18181C" />
                  <HairTuft pos={[-0.06, 0.16, 0.145]} rot={[0.18, 0.15, 0.22]} scale={[1.05, 0.42, 0.72]} color="#18181C" />
                </group>
                <group position={[0, 0.015 - shadesDrop * 0.068, 0.252]} rotation={[shadesDrop * 0.35, 0, 0]}>
                  {[-0.066, 0.066].map((lx, i) => (
                    <group key={i} position={[lx, 0, 0]}>
                      <mesh rotation={[Math.PI * 0.5, 0, 0]} scale={[1.12, 1.0, 0.86]}><cylinderGeometry args={[0.046, 0.046, 0.008, 16]} /><meshBasicMaterial color="#111116" /></mesh>
                      <mesh rotation={[Math.PI * 0.5, 0, 0]} scale={[1.22, 1.12, 0.96]}><cylinderGeometry args={[0.046, 0.046, 0.008, 16]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                    </group>
                  ))}
                  <mesh position={[0, 0.022, 0.002]}><boxGeometry args={[0.23, 0.011, 0.009]} /><meshBasicMaterial color="#111116" /></mesh>
                </group>
              </group>
            )}

            {who === 'lexi' && (
              <group position={[0, 0.080, -0.018]} rotation={[-0.16, 0, 0]}>
                <mesh scale={[1.05, 0.89, 1.06]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.51]} /><meshToonMaterial color="#1A1A1F" gradientMap={TOON_RAMP} /></mesh>
                <mesh scale={[1.10, 0.94, 1.11]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.51]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                <HairTuft pos={[-0.07, 0.145, 0.16]} rot={[0.22, 0.15, 0.30]} scale={[1.28, 0.45, 0.72]} color="#1A1A1F" />
                <HairTuft pos={[0.06, 0.155, 0.15]} rot={[0.20, -0.15, -0.25]} scale={[0.98, 0.40, 0.68]} color="#1A1A1F" />
                <mesh position={[0, 0.205, -0.14]} rotation={[0.45, 0, 0]}><torusGeometry args={[0.056, 0.022, 10, 18]} /><meshToonMaterial color="#6E1FA8" gradientMap={TOON_RAMP} /></mesh>
                <group position={[0, 0.16, -0.20]} rotation={[-0.55, 0, 0]}>
                  <mesh scale={[0.75, 1.5, 0.75]}><sphereGeometry args={[0.11, 16, 12]} /><meshToonMaterial color="#1A1A1F" gradientMap={TOON_RAMP} /></mesh>
                  <mesh scale={[0.82, 1.57, 0.82]}><sphereGeometry args={[0.11, 16, 12]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                </group>
              </group>
            )}

            {who === 'timmy' && (
              <group position={[0, 0.080, -0.020]} rotation={[-0.18, 0, 0]}>
                <mesh scale={[1.05, 0.89, 1.06]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} /><meshToonMaterial color="#B68D5C" gradientMap={TOON_RAMP} /></mesh>
                <mesh scale={[1.10, 0.94, 1.11]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                <HairTuft pos={[-0.08, 0.18, 0.12]} rot={[0.22, 0.2, 0.35]} scale={[1.15, 0.52, 0.80]} color="#B68D5C" />
                <HairTuft pos={[0.02, 0.205, 0.10]} rot={[0.18, 0, -0.10]} scale={[1.25, 0.55, 0.82]} color="#B68D5C" />
                <HairTuft pos={[0.10, 0.175, 0.12]} rot={[0.20, -0.2, -0.38]} scale={[1.10, 0.48, 0.78]} color="#B68D5C" />
              </group>
            )}

            {who === 'bobby' && (
              <group>
                <mesh position={[0, 0.15, 0.145]} rotation={[-0.20, 0, 0]} scale={[1.02, 0.42, 0.68]}><sphereGeometry args={[0.12, 16, 12]} /><meshToonMaterial color="#3B281B" gradientMap={TOON_RAMP} /></mesh>
                <group position={[0, 0.095, -0.01]} rotation={[-0.14, 0, 0]}>
                  <mesh scale={[1.04, 0.88, 1.04]}><sphereGeometry args={[0.246, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} /><meshToonMaterial color="#F27D16" gradientMap={TOON_RAMP} /></mesh>
                  <mesh scale={[1.09, 0.93, 1.09]}><sphereGeometry args={[0.246, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                  <mesh position={[0, 0.215, 0]}><sphereGeometry args={[0.025, 10, 8]} /><meshToonMaterial color="#F27D16" gradientMap={TOON_RAMP} /></mesh>
                  <group position={[0, 0.02, -0.25]} rotation={[0.12, 0, 0]}>
                    <mesh scale={[1.05, 0.14, 1.15]}><cylinderGeometry args={[0.16, 0.17, 0.08, 18]} /><meshToonMaterial color="#F27D16" gradientMap={TOON_RAMP} /></mesh>
                    <mesh scale={[1.10, 0.22, 1.20]}><cylinderGeometry args={[0.16, 0.17, 0.08, 18]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                  </group>
                  <mesh position={[0, 0.02, 0.246]}><boxGeometry args={[0.12, 0.032, 0.02]} /><meshToonMaterial color="#C85E0B" gradientMap={TOON_RAMP} /></mesh>
                </group>
              </group>
            )}

            {who === 'jack' && (
              <group position={[0, 0.082, -0.020]} rotation={[-0.18, 0, 0]}>
                <mesh scale={[1.05, 0.89, 1.06]}><sphereGeometry args={[0.248, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} /><meshToonMaterial color="#4A3525" gradientMap={TOON_RAMP} /></mesh>
                <mesh scale={[1.10, 0.94, 1.11]}><sphereGeometry args={[0.248, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.50]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                {/* Soft tousled hair curls matching Jack's official turnaround */}
                <HairTuft pos={[-0.07, 0.175, 0.13]} rot={[0.22, 0.2, 0.30]} scale={[1.20, 0.50, 0.78]} color="#4A3525" />
                <HairTuft pos={[0.02, 0.195, 0.115]} rot={[0.18, -0.1, -0.18]} scale={[1.28, 0.52, 0.82]} color="#4A3525" />
                <HairTuft pos={[0.10, 0.17, 0.13]} rot={[0.20, -0.2, -0.35]} scale={[1.08, 0.46, 0.75]} color="#4A3525" />
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
