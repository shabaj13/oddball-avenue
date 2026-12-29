import React, {useMemo} from 'react';
import * as THREE from 'three';
import {TOON_RAMP} from './PaintedTextures';

const INK_COL = '#0E0D11';
const LIMB_COL = '#0E0D11';

export type CastWho = 'richie' | 'lexi' | 'timmy' | 'bobby' | 'jack';
export type CastExpr = 'nervous' | 'panic' | 'rage' | 'dazed' | 'deadpan' | 'smirk' | 'smug' | 'blink' | 'halfblink';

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
  squash?: [number, number, number];
  /** Dynamic shoe magnification for Richie's growing loafers (1.0 = normal) */
  shoeScale?: number;
  /** Shades slip distance (0 = over eyes, 1 = dropped down nose revealing eyes) */
  shadesDrop?: number;
  /** Animated 3D pigeon perched on Richie's left lapel */
  pigeon?: {visible: boolean; wingFlap: number; yOff: number};
};

const _cache = new Map<string, THREE.CanvasTexture>();

function makeCanvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const hit = _cache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  g.lineCap = 'round'; g.lineJoin = 'round';
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  _cache.set(key, t);
  return t;
}

function torsoTex(who: CastWho): THREE.CanvasTexture {
  return makeCanvasTex(`cast_torso_${who}`, 512, 256, (g, w, h) => {
    const cx = w * 0.5;
    if (who === 'richie') {
      // Royal purple tailored suit (#6A28C6) + crisp white shirt + thick gold chain & medallion (#F2B705)
      g.fillStyle = '#6A28C6';
      g.fillRect(0, 0, w, h);
      // White V-neck dress shirt
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.moveTo(cx - 42, 0); g.lineTo(cx + 42, 0); g.lineTo(cx, 128); g.closePath(); g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 4.5; g.stroke();
      // Suit lapels & center buttons
      g.fillStyle = '#531DA3';
      g.beginPath(); g.moveTo(cx - 42, 0); g.lineTo(cx - 64, 52); g.lineTo(cx - 12, 134); g.lineTo(cx, 128); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx + 42, 0); g.lineTo(cx + 64, 52); g.lineTo(cx + 12, 134); g.lineTo(cx, 128); g.closePath(); g.fill(); g.stroke();
      // Thick gold chain & medallion
      g.strokeStyle = INK_COL; g.lineWidth = 14;
      g.beginPath(); g.arc(cx, 24, 54, 0.25, Math.PI - 0.25); g.stroke();
      g.strokeStyle = '#F2B705'; g.lineWidth = 8;
      g.beginPath(); g.arc(cx, 24, 54, 0.25, Math.PI - 0.25); g.stroke();
      g.fillStyle = '#F2B705';
      g.beginPath(); g.arc(cx, 92, 19, 0, Math.PI * 2); g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 4; g.stroke();
    } else if (who === 'lexi') {
      // Plum purple open zip-up jacket (#6E1FA8) over charcoal dark top (#232630)
      g.fillStyle = '#6E1FA8';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#232630';
      g.fillRect(cx - 38, 0, 76, h);
      g.strokeStyle = INK_COL; g.lineWidth = 5;
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(cx + s * 38, 12); g.lineTo(cx + s * 38, h); g.stroke();
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(cx + s * 58, 165); g.lineTo(cx + s * 92, 195); g.stroke();
      }
      g.fillStyle = '#50157E';
      g.fillRect(0, h - 18, w, 18);
    } else if (who === 'timmy') {
      // Green hoodie (#1FA84F) with white drawstrings + pocket
      g.fillStyle = '#1FA84F';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#17833C';
      g.fillRect(0, h - 22, w, 22);
      g.strokeStyle = INK_COL; g.lineWidth = 5;
      g.beginPath(); g.moveTo(cx - 54, 34); g.quadraticCurveTo(cx, 70, cx + 54, 34); g.stroke();
      for (const s of [-1, 1]) {
        g.strokeStyle = INK_COL; g.lineWidth = 10;
        g.beginPath(); g.moveTo(cx + s * 16, 50); g.quadraticCurveTo(cx + s * 22, 108, cx + s * 18, 148); g.stroke();
        g.strokeStyle = '#F7F5EE'; g.lineWidth = 5;
        g.beginPath(); g.moveTo(cx + s * 16, 50); g.quadraticCurveTo(cx + s * 22, 108, cx + s * 18, 148); g.stroke();
      }
      g.fillStyle = '#1A9143';
      g.beginPath();
      g.moveTo(cx - 50, 152); g.lineTo(cx + 50, 152); g.lineTo(cx + 62, 214); g.lineTo(cx - 62, 214); g.closePath();
      g.fill(); g.strokeStyle = INK_COL; g.lineWidth = 4; g.stroke();
    } else if (who === 'bobby') {
      g.fillStyle = '#E62E2D';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#B81E1E';
      g.fillRect(0, h - 22, w, 22);
      g.strokeStyle = INK_COL; g.lineWidth = 5;
      g.beginPath(); g.moveTo(cx - 56, 36); g.quadraticCurveTo(cx, 72, cx + 56, 36); g.stroke();
      for (const s of [-1, 1]) {
        g.strokeStyle = INK_COL; g.lineWidth = 10;
        g.beginPath(); g.moveTo(cx + s * 16, 52); g.quadraticCurveTo(cx + s * 22, 108, cx + s * 18, 148); g.stroke();
        g.strokeStyle = '#F7F5EE'; g.lineWidth = 5;
        g.beginPath(); g.moveTo(cx + s * 16, 52); g.quadraticCurveTo(cx + s * 22, 108, cx + s * 18, 148); g.stroke();
      }
      g.fillStyle = '#CF2424';
      g.beginPath();
      g.moveTo(cx - 52, 152); g.lineTo(cx + 52, 152); g.lineTo(cx + 64, 214); g.lineTo(cx - 64, 214); g.closePath();
      g.fill(); g.strokeStyle = INK_COL; g.lineWidth = 4; g.stroke();
    } else {
      g.fillStyle = '#0077E6';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#FF6B00';
      g.fillRect(cx - 42, 0, 84, h);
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
  return makeCanvasTex(`cast_face_${who}_${expr}_${qx}_${qy}_${mo}_${sweat ? 1 : 0}`, 256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const eyeY = 122;
    const eyeDx = 34;
    const px = qx * 2.8;
    const py = qy * 2.4;

    if (expr === 'rage') {
      // Comic red forehead flush
      const rg = g.createLinearGradient(0, 40, 0, 130);
      rg.addColorStop(0, 'rgba(235,45,45,0.48)');
      rg.addColorStop(1, 'rgba(235,45,45,0)');
      g.fillStyle = rg;
      g.fillRect(40, 40, 176, 90);
    }

    // Soft blush + Timmy cheek freckles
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

    // EYES
    for (const s of [-1, 1]) {
      const ex = cx + s * eyeDx;
      if (expr === 'blink') {
        g.strokeStyle = INK_COL; g.lineWidth = 7;
        g.beginPath(); g.moveTo(ex - 16, eyeY + 4); g.lineTo(ex + 16, eyeY + 4); g.stroke();
      } else if (expr === 'halfblink') {
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY + 2, 17, 7, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 5; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px * 0.6, eyeY + 2, 4.5, 0, Math.PI * 2); g.fill();
      } else if (expr === 'nervous' || expr === 'panic' || expr === 'rage' || expr === 'dazed') {
        const ry = expr === 'panic' || expr === 'rage' ? 24 : (s < 0 ? 22 : 19);
        const rx = expr === 'panic' ? 20 : 18;
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY, rx, ry, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 6.5; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px, eyeY + py, expr === 'panic' ? 5.2 : 6.0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(ex + px - 2, eyeY + py - 2, 2.2, 0, Math.PI * 2); g.fill();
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

    // EYEBROWS
    for (const s of [-1, 1]) {
      const bx0 = cx + s * 16;
      const bx1 = cx + s * 52;
      g.strokeStyle = INK_COL;
      g.lineWidth = 8.5;
      if (expr === 'rage') {
        g.beginPath(); g.moveTo(bx0, eyeY - 17); g.lineTo(bx1, eyeY - 34); g.stroke();
      } else if (expr === 'nervous' || expr === 'panic') {
        const lift = expr === 'panic' ? -10 : 0;
        g.beginPath(); g.moveTo(bx0, eyeY - 31 + lift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 37 + lift, bx1, eyeY - 23 + lift); g.stroke();
      } else if (expr === 'smirk' || expr === 'smug') {
        if (s > 0) {
          g.beginPath(); g.moveTo(bx0, eyeY - 29); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 38, bx1, eyeY - 27); g.stroke();
        } else {
          g.beginPath(); g.moveTo(bx0, eyeY - 19); g.lineTo(bx1, eyeY - 21); g.stroke();
        }
      } else {
        g.beginPath(); g.moveTo(bx0, eyeY - 22); g.lineTo(bx1, eyeY - 24); g.stroke();
      }
    }

    // MOUTH
    const my = 172;
    g.strokeStyle = INK_COL;
    g.lineWidth = 6;
    if (expr === 'rage') {
      g.fillStyle = '#5B111C';
      g.beginPath(); g.roundRect(cx - 28, my - 12, 56, 30, 8); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF';
      g.fillRect(cx - 24, my - 9, 48, 9);
    } else if (mouthOpen > 0.25 && expr !== 'panic' && expr !== 'dazed') {
      const rx = 14 + mouthOpen * 8;
      const ry = 8 + mouthOpen * 10;
      g.fillStyle = '#6E1E2B';
      g.beginPath(); g.ellipse(cx, my + 2, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#E8747C';
      g.beginPath(); g.ellipse(cx, my + ry * 0.55, rx * 0.55, ry * 0.35, 0, 0, Math.PI * 2); g.fill();
    } else if (expr === 'nervous') {
      g.beginPath();
      g.moveTo(cx - 22, my + 4);
      g.quadraticCurveTo(cx - 12, my - 5, cx - 3, my + 4);
      g.quadraticCurveTo(cx + 6, my + 12, cx + 14, my + 1);
      g.quadraticCurveTo(cx + 20, my - 5, cx + 25, my + 3);
      g.stroke();
    } else if (expr === 'panic' || expr === 'dazed') {
      g.fillStyle = '#6E1E2B';
      g.beginPath(); g.ellipse(cx, my + 4, 15, 20, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (expr === 'smirk' || expr === 'smug') {
      g.beginPath(); g.moveTo(cx - 16, my + 4); g.quadraticCurveTo(cx + 4, my + 9, cx + 22, my - 5); g.stroke();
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

const InkTube: React.FC<{a: [number, number, number]; b: [number, number, number]; r?: number}> = ({a, b, r = 0.028}) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = Math.max(0.01, dir.length());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize());
  return (
    <mesh position={mid} quaternion={q} castShadow>
      <cylinderGeometry args={[r, r, len, 10]} />
      <meshBasicMaterial color={LIMB_COL} />
    </mesh>
  );
};

const HandOrb: React.FC<{pos: [number, number, number]; coffee?: boolean}> = ({pos, coffee}) => (
  <group position={pos}>
    <mesh castShadow>
      <sphereGeometry args={[0.056, 14, 12]} />
      <meshToonMaterial color="#FBF9F4" gradientMap={TOON_RAMP} />
    </mesh>
    <mesh scale={1.16}>
      <sphereGeometry args={[0.056, 14, 12]} />
      <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
    </mesh>
    {coffee && (
      <group position={[0.04, 0.04, 0.04]} rotation={[0.08, 0, -0.14]}>
        <mesh castShadow><cylinderGeometry args={[0.062, 0.045, 0.16, 16]} /><meshToonMaterial color="#9C6644" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.07, 1.04, 1.07]}><cylinderGeometry args={[0.062, 0.045, 0.16, 16]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        <mesh position={[0, -0.005, 0]}><cylinderGeometry args={[0.060, 0.054, 0.06, 16]} /><meshToonMaterial color="#D4A373" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.068, 0.066, 0.025, 16]} /><meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.09, 0]} scale={[1.06, 1.15, 1.06]}><cylinderGeometry args={[0.068, 0.066, 0.025, 16]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
        <mesh position={[0.02, 0.13, 0]} rotation={[0, 0, -0.18]}><cylinderGeometry args={[0.007, 0.007, 0.09, 8]} /><meshToonMaterial color="#1FA84F" gradientMap={TOON_RAMP} /></mesh>
      </group>
    )}
  </group>
);

const ShoeMesh: React.FC<{pos: [number, number, number]; color: string; shoeScale?: number; who: CastWho}> = ({pos, color, shoeScale = 1, who}) => {
  // Grow upward from floor (y=0) and forward (+Z) so colossal shoes never sink underground!
  const glossy = who === 'richie';
  return (
    <group position={pos}>
      <group scale={[1 + (shoeScale - 1) * 0.14, 1 + (shoeScale - 1) * 0.09, shoeScale]}>
        <group position={[0, 0.046, 0.075]} scale={[0.92, 0.68, 1.52]}>
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[0.072, 18, 14]} />
            {glossy ? (
              <meshPhysicalMaterial color={color} roughness={0.18} metalness={0.15} clearcoat={0.9} clearcoatRoughness={0.12} />
            ) : (
              <meshToonMaterial color={color} gradientMap={TOON_RAMP} />
            )}
          </mesh>
          <mesh scale={[1.08, 1.14, 1.06]}>
            <sphereGeometry args={[0.072, 18, 14]} />
            <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
          </mesh>
          {/* Gold buckle on Richie's loafers so colossal shoes look unmistakably luxury */}
          {glossy && (
            <mesh position={[0, 0.058, 0.015]}>
              <boxGeometry args={[0.06, 0.018, 0.025]} />
              <meshPhysicalMaterial color="#F2B705" roughness={0.2} metalness={0.85} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
};

export const Cast3D: React.FC<CastProps> = ({
  who, position, rotation = [0, 0, 0], scale = 1, expr, gaze = [0, 0],
  mouthOpen = 0, sweat = false, sit = false, headTilt = [0, 0, 0], torsoTilt = [0, 0, 0],
  limbs, coffeeInRight = false, squash = [1, 1, 1], shoeScale = 1, shadesDrop = 0, pigeon,
}) => {
  const tTex = useMemo(() => torsoTex(who), [who]);
  const fTex = useMemo(() => faceTex(who, expr, gaze[0], gaze[1], mouthOpen, sweat), [who, expr, gaze, mouthOpen, sweat]);

  const shoeCol = who === 'richie' ? '#191920' : who === 'lexi' ? '#6E1FA8' : who === 'timmy' ? '#1FA84F' : who === 'bobby' ? '#E62E2D' : '#0077E6';
  const defaultLimbs: LimbPose = sit ? {
    armL: [[-0.22, 0.34, 0.14], [-0.14, 0.42, 0.34]],
    armR: [[0.22, 0.34, 0.14], [0.14, 0.42, 0.34]],
    legL: [[-0.10, -0.02, 0.24], [-0.10, -0.34, 0.28]],
    legR: [[0.10, -0.02, 0.24], [0.10, -0.34, 0.28]],
  } : {
    armL: [[-0.24, 0.22, 0.04], [-0.22, 0.02, 0.08]],
    armR: [[0.24, 0.22, 0.04], [0.22, 0.02, 0.08]],
    legL: [[-0.09, -0.26, 0.02], [-0.09, -0.52, 0.02]],
    legR: [[0.09, -0.26, 0.02], [0.09, -0.52, 0.02]],
  };
  const L: LimbPose = {
    armL: limbs?.armL ?? defaultLimbs.armL,
    armR: limbs?.armR ?? defaultLimbs.armR,
    legL: limbs?.legL ?? defaultLimbs.legL,
    legR: limbs?.legR ?? defaultLimbs.legR,
  };

  // When Richie's shoes grow, keep ankles/hips planted smoothly on ground!
  const hipY = sit ? 0.36 : 0.54;
  const shL: [number, number, number] = [-0.15, 0.42, 0.02];
  const shR: [number, number, number] = [0.15, 0.42, 0.02];
  const hL: [number, number, number] = [-0.08, 0.02, 0.0];
  const hR: [number, number, number] = [0.08, 0.02, 0.0];
  const legSpread = shoeScale > 1.5 ? Math.min(0.45, (shoeScale - 1) * 0.055) : 0;

  return (
    <group position={position} rotation={rotation} scale={[scale * squash[0], scale * squash[1], scale * squash[2]]}>
      <group position={[0, hipY, 0]}>
        {/* LEGS */}
        <InkTube a={hL} b={[L.legL[0][0] - legSpread, L.legL[0][1], L.legL[0][2]]} r={0.027} />
        <mesh position={[L.legL[0][0] - legSpread, L.legL[0][1], L.legL[0][2]]}><sphereGeometry args={[0.027, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
        <InkTube a={[L.legL[0][0] - legSpread, L.legL[0][1], L.legL[0][2]]} b={[L.legL[1][0] - legSpread, L.legL[1][1], L.legL[1][2]]} r={0.026} />
        <ShoeMesh pos={[L.legL[1][0] - legSpread, L.legL[1][1], L.legL[1][2]]} color={shoeCol} shoeScale={shoeScale} who={who} />

        <InkTube a={hR} b={[L.legR[0][0] + legSpread, L.legR[0][1], L.legR[0][2]]} r={0.027} />
        <mesh position={[L.legR[0][0] + legSpread, L.legR[0][1], L.legR[0][2]]}><sphereGeometry args={[0.027, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
        <InkTube a={[L.legR[0][0] + legSpread, L.legR[0][1], L.legR[0][2]]} b={[L.legR[1][0] + legSpread, L.legR[1][1], L.legR[1][2]]} r={0.026} />
        <ShoeMesh pos={[L.legR[1][0] + legSpread, L.legR[1][1], L.legR[1][2]]} color={shoeCol} shoeScale={shoeScale} who={who} />

        {/* UPPER BODY */}
        <group rotation={torsoTilt}>
          <group position={[0, 0.25, 0]}>
            <mesh rotation={[0, -Math.PI * 0.5, 0]} castShadow>
              <capsuleGeometry args={[0.165, 0.24, 12, 24]} />
              <meshToonMaterial map={tTex} gradientMap={TOON_RAMP} />
            </mesh>
            <mesh rotation={[0, -Math.PI * 0.5, 0]} scale={[1.058, 1.035, 1.058]}>
              <capsuleGeometry args={[0.165, 0.24, 12, 24]} />
              <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
            </mesh>
          </group>

          {/* Animated 3D Pigeon on Richie's Left Shoulder */}
          {pigeon?.visible && (
            <group position={[-0.18, 0.50 + pigeon.yOff, 0.04]} rotation={[0, 0.35, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.068, 12, 10]} />
                <meshToonMaterial color="#8F9BB0" gradientMap={TOON_RAMP} />
              </mesh>
              <mesh scale={1.08}><sphereGeometry args={[0.068, 12, 10]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
              <mesh position={[0.04, 0.065, 0.03]}>
                <sphereGeometry args={[0.042, 10, 8]} />
                <meshToonMaterial color="#677A99" gradientMap={TOON_RAMP} />
              </mesh>
              <mesh position={[0.085, 0.065, 0.045]} rotation={[0, 0, -Math.PI * 0.5]}>
                <coneGeometry args={[0.016, 0.045, 6]} />
                <meshToonMaterial color="#F2B705" gradientMap={TOON_RAMP} />
              </mesh>
              {/* Flapping Wings */}
              {[-1, 1].map((ws, wi) => (
                <mesh key={wi} position={[-0.01, 0.03, ws * 0.065]} rotation={[ws * (0.4 + 0.65 * Math.sin(pigeon.wingFlap)), 0, -0.2]}>
                  <boxGeometry args={[0.08, 0.015, 0.09]} />
                  <meshToonMaterial color="#647085" gradientMap={TOON_RAMP} />
                </mesh>
              ))}
            </group>
          )}

          {/* ARMS */}
          <InkTube a={shL} b={L.armL[0]} r={0.026} />
          <mesh position={L.armL[0]}><sphereGeometry args={[0.026, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
          <InkTube a={L.armL[0]} b={L.armL[1]} r={0.025} />
          <HandOrb pos={L.armL[1]} />

          <InkTube a={shR} b={L.armR[0]} r={0.026} />
          <mesh position={L.armR[0]}><sphereGeometry args={[0.026, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
          <InkTube a={L.armR[0]} b={L.armR[1]} r={0.025} />
          <HandOrb pos={L.armR[1]} coffee={coffeeInRight} />

          {/* HEAD + CURVED FACE + CHARACTER HAIR / CAP / SHADES / PONYTAIL */}
          <group position={[0, 0.69, 0]} rotation={headTilt}>
            <group scale={[1.0, 0.92, 0.95]}>
              <mesh castShadow>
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

            {who === 'richie' && (
              <group>
                {/* Sleek combed dark hair (#141414) */}
                <group position={[0, 0.072, -0.02]} rotation={[-0.14, 0, 0]}>
                  <mesh scale={[1.06, 0.90, 1.06]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.54]} /><meshToonMaterial color="#18181C" gradientMap={TOON_RAMP} /></mesh>
                  <mesh scale={[1.11, 0.95, 1.11]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.54]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                  <mesh position={[0.04, 0.14, 0.15]} rotation={[0.14, -0.15, -0.18]} scale={[1.22, 0.42, 0.72]}>
                    <sphereGeometry args={[0.115, 14, 10]} /><meshToonMaterial color="#18181C" gradientMap={TOON_RAMP} />
                  </mesh>
                </group>
                {/* Dark Sunglasses sliding down nose when shocked! */}
                <group position={[0, 0.015 - shadesDrop * 0.068, 0.252]} rotation={[shadesDrop * 0.35, 0, 0]}>
                  {[-0.066, 0.066].map((lx, i) => (
                    <group key={i} position={[lx, 0, 0]}>
                      <mesh rotation={[Math.PI * 0.5, 0, 0]} scale={[1.12, 1.0, 0.86]}>
                        <cylinderGeometry args={[0.046, 0.046, 0.008, 16]} />
                        <meshBasicMaterial color="#111116" />
                      </mesh>
                      <mesh rotation={[Math.PI * 0.5, 0, 0]} scale={[1.22, 1.12, 0.96]}>
                        <cylinderGeometry args={[0.046, 0.046, 0.008, 16]} />
                        <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
                      </mesh>
                    </group>
                  ))}
                  <mesh position={[0, 0.022, 0.002]}><boxGeometry args={[0.23, 0.011, 0.009]} /><meshBasicMaterial color="#111116" /></mesh>
                </group>
              </group>
            )}

            {who === 'lexi' && (
              <group>
                {/* Lexi black hair (#1A1A1F) + side-swept bangs + HIGH PONYTAIL with purple tie (#6E1FA8)! */}
                <group position={[0, 0.068, -0.015]} rotation={[-0.12, 0, 0]}>
                  <mesh scale={[1.06, 0.91, 1.06]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} /><meshToonMaterial color="#1A1A1F" gradientMap={TOON_RAMP} /></mesh>
                  <mesh scale={[1.11, 0.96, 1.11]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                  {/* Side-swept front bangs */}
                  <mesh position={[-0.05, 0.135, 0.155]} rotation={[0.18, 0.15, 0.28]} scale={[1.25, 0.42, 0.72]}>
                    <sphereGeometry args={[0.115, 14, 10]} /><meshToonMaterial color="#1A1A1F" gradientMap={TOON_RAMP} />
                  </mesh>
                  {/* Prominent purple ponytail tie (#6E1FA8) at top-back crown */}
                  <mesh position={[0, 0.205, -0.14]} rotation={[0.45, 0, 0]}>
                    <torusGeometry args={[0.056, 0.022, 10, 18]} />
                    <meshToonMaterial color="#6E1FA8" gradientMap={TOON_RAMP} />
                  </mesh>
                  {/* High cascading ponytail tail */}
                  <group position={[0, 0.16, -0.20]} rotation={[-0.55, 0, 0]}>
                    <mesh scale={[0.75, 1.5, 0.75]}><sphereGeometry args={[0.11, 16, 12]} /><meshToonMaterial color="#1A1A1F" gradientMap={TOON_RAMP} /></mesh>
                    <mesh scale={[0.82, 1.57, 0.82]}><sphereGeometry args={[0.11, 16, 12]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                  </group>
                </group>
              </group>
            )}

            {who === 'timmy' && (
              <group>
                {/* Timmy sculpted sandy-brown (#B68D5C) tousled hair */}
                <group position={[0, 0.068, -0.02]} rotation={[-0.14, 0, 0]}>
                  <mesh scale={[1.06, 0.91, 1.06]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} /><meshToonMaterial color="#B68D5C" gradientMap={TOON_RAMP} /></mesh>
                  <mesh scale={[1.11, 0.96, 1.11]}><sphereGeometry args={[0.248, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                  {[[-0.06, 0.15, 0.14, 0.25], [0.05, 0.16, 0.14, -0.28], [0, 0.22, 0.04, 0.12]].map(([hx, hy, hz, rz], hi) => (
                    <mesh key={hi} position={[hx, hy, hz]} rotation={[0.18, 0, rz]} scale={[1.1, 0.48, 0.75]}>
                      <sphereGeometry args={[0.105, 12, 10]} /><meshToonMaterial color="#B68D5C" gradientMap={TOON_RAMP} />
                    </mesh>
                  ))}
                </group>
              </group>
            )}

            {who === 'bobby' && (
              <group>
                <mesh position={[0, 0.145, 0.135]} rotation={[-0.22, 0, 0]} scale={[1.08, 0.44, 0.72]}>
                  <sphereGeometry args={[0.12, 16, 12]} /><meshToonMaterial color="#3B281B" gradientMap={TOON_RAMP} />
                </mesh>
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
              <group position={[0, 0.068, -0.02]} rotation={[-0.14, 0, 0]}>
                <mesh scale={[1.06, 0.91, 1.06]}><sphereGeometry args={[0.248, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} /><meshToonMaterial color="#4A3525" gradientMap={TOON_RAMP} /></mesh>
                <mesh scale={[1.11, 0.96, 1.11]}><sphereGeometry args={[0.248, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
                <mesh position={[-0.04, 0.145, 0.155]} rotation={[0.18, 0.1, 0.22]} scale={[1.15, 0.45, 0.72]}><sphereGeometry args={[0.115, 14, 10]} /><meshToonMaterial color="#4A3525" gradientMap={TOON_RAMP} /></mesh>
                <mesh position={[0.06, 0.155, 0.145]} rotation={[0.15, -0.15, -0.25]} scale={[1.05, 0.42, 0.7]}><sphereGeometry args={[0.105, 14, 10]} /><meshToonMaterial color="#4A3525" gradientMap={TOON_RAMP} /></mesh>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
