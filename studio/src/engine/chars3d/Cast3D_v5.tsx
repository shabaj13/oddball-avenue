import React, {useMemo} from 'react';
import * as THREE from 'three';

const INK_COL = '#0E0D11';
const HEAD_COL = '#FAF8F2';
const SKIN_HAND = '#FAF8F2';

export type CastWho = 'mr_zero' | 'richie' | 'lexi' | 'timmy' | 'bobby' | 'jack';
export type CastExpr = 'nervous' | 'panic' | 'rage' | 'dazed' | 'deadpan' | 'smirk' | 'smug' | 'happy' | 'blink' | 'halfblink';

export type LimbPose = {
  armL: [[number, number, number], [number, number, number]];
  armR: [[number, number, number], [number, number, number]];
  legL: [[number, number, number], [number, number, number]];
  legR: [[number, number, number], [number, number, number]];
};

export type CastV5Props = {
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
  shadesDrop?: number;
};

const CHAR_META: Record<
  CastWho,
  {
    sleeve: string;
    cuff: string;
    pants: string;
    shoe: string;
    dressShoe?: boolean;
    hair: string;
    torsoR: [number, number];
  }
> = {
  jack: {sleeve: '#0077E6', cuff: '#005BB5', pants: '#343B42', shoe: '#0077E6', hair: '#4A3525', torsoR: [0.22, 0.24]},
  bobby: {sleeve: '#E62E2D', cuff: '#B81E1E', pants: '#272B30', shoe: '#E62E2D', hair: '#3B2B22', torsoR: [0.235, 0.25]},
  timmy: {sleeve: '#1FA84F', cuff: '#17833C', pants: '#C2A679', shoe: '#1FA84F', hair: '#B68D5C', torsoR: [0.21, 0.23]},
  richie: {sleeve: '#6A28C6', cuff: '#531DA3', pants: '#6A28C6', shoe: '#16181D', dressShoe: true, hair: '#18181D', torsoR: [0.22, 0.235]},
  lexi: {sleeve: '#6E1FA8', cuff: '#50157E', pants: '#292C36', shoe: '#6E1FA8', hair: '#1A1A1F', torsoR: [0.205, 0.22]},
  mr_zero: {sleeve: '#18191C', cuff: '#111215', pants: '#2E3136', shoe: '#141518', dressShoe: true, hair: '#1B1C22', torsoR: [0.225, 0.24]},
};

// Matte-clean 4-band cel ramp keeping heads bright and colors rich without plastic glare
const MATTE_TOON_RAMP = (() => {
  const d = new Uint8Array([
    172, 174, 188, 255,
    210, 210, 220, 255,
    238, 237, 240, 255,
    255, 255, 255, 255,
  ]);
  const t = new THREE.DataTexture(d, 4, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
})();

const _cache = new Map<string, THREE.CanvasTexture>();

function makeTex(
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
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
  t.anisotropy = 8;
  _cache.set(key, t);
  return t;
}

function torsoTexV5(who: CastWho): THREE.CanvasTexture {
  return makeTex(`v5_torso_${who}`, 512, 512, (g, w, h) => {
    const cx = w * 0.5;
    if (who === 'jack') {
      g.fillStyle = '#0077E6';
      g.fillRect(0, 0, w, h);
      // Subtle diagonal fabric weave texture
      g.strokeStyle = 'rgba(255,255,255,0.06)';
      g.lineWidth = 2;
      for (let y = -w; y < h + w; y += 14) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + w * 0.25); g.stroke();
      }
      // Bright orange crew-neck tee + collar arc
      g.fillStyle = '#FF6B00';
      g.fillRect(cx - 46, 0, 92, h);
      g.strokeStyle = INK_COL;
      g.lineWidth = 7;
      g.beginPath(); g.arc(cx, 38, 42, 0.12, Math.PI - 0.12); g.stroke();
      // Open jacket lapels, zip edge & angled pockets
      g.fillStyle = '#005BB5';
      for (const s of [-1, 1]) {
        g.fillRect(cx + s * 46 - (s < 0 ? 18 : 0), 16, 18, h - 16);
        g.beginPath(); g.moveTo(cx + s * 46, 0); g.lineTo(cx + s * 46, h); g.stroke();
        g.lineWidth = 6;
        g.beginPath(); g.moveTo(cx + s * 74, 305); g.lineTo(cx + s * 114, 375); g.stroke();
      }
      // Ribbed bottom waist hem
      g.fillStyle = '#0054A6';
      g.fillRect(0, h - 38, w, 38);
      g.beginPath(); g.moveTo(0, h - 38); g.lineTo(w, h - 38); g.stroke();
    } else if (who === 'bobby') {
      g.fillStyle = '#E62E2D';
      g.fillRect(0, 0, w, h);
      // Soft hoodie fleece shading & fold lines
      g.fillStyle = 'rgba(0,0,0,0.08)';
      g.fillRect(0, h - 42, w, 42);
      g.strokeStyle = INK_COL;
      g.lineWidth = 7;
      // Neckline fold
      g.beginPath(); g.moveTo(cx - 64, 58); g.quadraticCurveTo(cx, 114, cx + 64, 58); g.stroke();
      // Crisp white drawstrings with metal aglet tips
      for (const s of [-1, 1]) {
        g.strokeStyle = INK_COL; g.lineWidth = 16;
        g.beginPath(); g.moveTo(cx + s * 22, 84); g.quadraticCurveTo(cx + s * 30, 195, cx + s * 24, 278); g.stroke();
        g.strokeStyle = '#F7F5EE'; g.lineWidth = 8;
        g.beginPath(); g.moveTo(cx + s * 22, 84); g.quadraticCurveTo(cx + s * 30, 195, cx + s * 24, 278); g.stroke();
      }
      // Kangaroo pouch pocket
      g.fillStyle = '#C92020';
      g.beginPath();
      g.moveTo(cx - 62, 290); g.lineTo(cx + 62, 290);
      g.lineTo(cx + 76, 415); g.lineTo(cx - 76, 415);
      g.closePath();
      g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 6; g.stroke();
    } else if (who === 'richie') {
      g.fillStyle = '#6A28C6';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.moveTo(cx - 48, 0); g.lineTo(cx + 48, 0); g.lineTo(cx, 225); g.closePath(); g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 6; g.stroke();
      g.fillStyle = '#531DA3';
      g.beginPath(); g.moveTo(cx - 48, 0); g.lineTo(cx - 78, 92); g.lineTo(cx - 14, 232); g.lineTo(cx, 225); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx + 48, 0); g.lineTo(cx + 78, 92); g.lineTo(cx + 14, 232); g.lineTo(cx, 225); g.closePath(); g.fill(); g.stroke();
      // Gold chain & medallion
      g.strokeStyle = INK_COL; g.lineWidth = 22;
      g.beginPath(); g.arc(cx, 36, 68, 0.25, Math.PI - 0.25); g.stroke();
      g.strokeStyle = '#F2B705'; g.lineWidth = 12;
      g.beginPath(); g.arc(cx, 36, 68, 0.25, Math.PI - 0.25); g.stroke();
      g.fillStyle = '#F2B705';
      g.beginPath(); g.arc(cx, 138, 25, 0, Math.PI * 2); g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 6; g.stroke();
    } else {
      g.fillStyle = CHAR_META[who].sleeve;
      g.fillRect(0, 0, w, h);
    }
  });
}

function faceTexV5(
  who: CastWho,
  expr: CastExpr,
  gx: number,
  gy: number,
  mouthOpen: number,
  sweat: boolean,
): THREE.CanvasTexture {
  const qx = Math.round(gx * 4);
  const qy = Math.round(gy * 4);
  const mo = Math.round(mouthOpen * 5);
  return makeTex(`v5_face_${who}_${expr}_${qx}_${qy}_${mo}_${sweat ? 1 : 0}`, 512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const eyeY = 242;
    const eyeDx = 68;
    const px = qx * 4.5;
    const py = qy * 3.8;

    // Rage brow flush
    if (expr === 'rage') {
      const rg = g.createRadialGradient(cx, 176, 18, cx, 176, 165);
      rg.addColorStop(0, 'rgba(235,45,45,0.34)');
      rg.addColorStop(1, 'rgba(235,45,45,0)');
      g.fillStyle = rg;
      g.beginPath(); g.arc(cx, 176, 165, 0, Math.PI * 2); g.fill();
    }

    // Soft warm cheek blush + Timmy freckles
    g.fillStyle = expr === 'panic' || expr === 'rage' ? 'rgba(255,90,85,0.28)' : 'rgba(240,122,115,0.16)';
    for (const s of [-1, 1]) {
      g.beginPath(); g.ellipse(cx + s * 112, 304, 30, 17, 0, 0, Math.PI * 2); g.fill();
      if (who === 'timmy') {
        g.fillStyle = '#8A6238';
        for (const [fx, fy] of [[-14, 0], [0, 12], [14, 0]]) {
          g.beginPath(); g.arc(cx + s * 108 + fx, 300 + fy, 4.5, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = 'rgba(240,122,115,0.16)';
      }
    }

    // Expressive big toon eyes with upper lid lines + double highlight catchlights
    for (const s of [-1, 1]) {
      const ex = cx + s * eyeDx;
      if (expr === 'blink') {
        g.strokeStyle = INK_COL; g.lineWidth = 13;
        g.beginPath(); g.moveTo(ex - 30, eyeY + 8); g.quadraticCurveTo(ex, eyeY + 14, ex + 30, eyeY + 8); g.stroke();
      } else if (expr === 'halfblink') {
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY + 4, 32, 13, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 10; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px * 0.6, eyeY + 4, 8.5, 0, Math.PI * 2); g.fill();
      } else if (expr === 'nervous' || expr === 'panic' || expr === 'rage' || expr === 'dazed' || expr === 'happy') {
        const ry = expr === 'panic' || expr === 'rage' ? 46 : expr === 'happy' ? 38 : s < 0 ? 42 : 36;
        const rx = expr === 'panic' ? 38 : 34;
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY, rx, ry, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 12; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px, eyeY + py, expr === 'panic' ? 10 : 12.5, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(ex + px - 4, eyeY + py - 4, 4.8, 0, Math.PI * 2); g.fill();
      } else {
        // Deadpan / smirk half-lidded cool eyes
        g.save();
        g.beginPath(); g.rect(ex - 46, eyeY - 6, 92, 68); g.clip();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY, 32, 37, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 10.5; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px, eyeY + 8 + py * 0.5, 11.8, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(ex + px - 3.5, eyeY + 4 + py * 0.5, 3.8, 0, Math.PI * 2); g.fill();
        g.restore();
        g.strokeStyle = INK_COL; g.lineWidth = 12.5;
        g.beginPath(); g.moveTo(ex - 38, eyeY - 6); g.lineTo(ex + 38, eyeY - 6); g.stroke();
      }
    }

    // Thick expressive tapered eyebrows
    for (const s of [-1, 1]) {
      const bx0 = cx + s * 30;
      const bx1 = cx + s * 102;
      g.strokeStyle = INK_COL;
      g.lineWidth = 16;
      if (expr === 'rage') {
        g.beginPath(); g.moveTo(bx0, eyeY - 32); g.lineTo(bx1, eyeY - 66); g.stroke();
      } else if (expr === 'nervous' || expr === 'panic') {
        const lift = expr === 'panic' ? -18 : 0;
        g.beginPath(); g.moveTo(bx0, eyeY - 60 + lift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 72 + lift, bx1, eyeY - 44 + lift); g.stroke();
      } else if (expr === 'smirk' || expr === 'smug') {
        if (s > 0) {
          g.beginPath(); g.moveTo(bx0, eyeY - 56); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 74, bx1, eyeY - 52); g.stroke();
        } else {
          g.beginPath(); g.moveTo(bx0, eyeY - 36); g.lineTo(bx1, eyeY - 40); g.stroke();
        }
      } else {
        g.beginPath(); g.moveTo(bx0, eyeY - 44); g.lineTo(bx1, eyeY - 48); g.stroke();
      }
    }

    // Multi-viseme mouth shapes + corner dimples
    const my = 342;
    g.strokeStyle = INK_COL;
    g.lineWidth = 11.5;
    if (expr === 'rage') {
      g.fillStyle = '#5B111C';
      g.beginPath(); g.roundRect(cx - 56, my - 22, 112, 58, 16); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF';
      g.fillRect(cx - 48, my - 16, 96, 17);
      g.fillStyle = '#E8747C';
      g.beginPath(); g.ellipse(cx, my + 24, 32, 11, 0, 0, Math.PI * 2); g.fill();
    } else if (mouthOpen > 0.22 && expr !== 'panic' && expr !== 'dazed') {
      const rx = 24 + mouthOpen * 16;
      const ry = 14 + mouthOpen * 19;
      g.fillStyle = '#6E1E2B';
      g.beginPath(); g.ellipse(cx, my + 4, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#E8747C';
      g.beginPath(); g.ellipse(cx, my + ry * 0.56, rx * 0.56, ry * 0.34, 0, 0, Math.PI * 2); g.fill();
    } else if (expr === 'panic' || expr === 'dazed') {
      g.fillStyle = '#6E1E2B';
      g.beginPath(); g.ellipse(cx, my + 8, 28, 38, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (expr === 'smirk' || expr === 'smug' || expr === 'happy') {
      g.beginPath(); g.moveTo(cx - 34, my + 4); g.quadraticCurveTo(cx + 4, my + 22, cx + 42, my - 8); g.stroke();
    } else {
      g.beginPath(); g.moveTo(cx - 30, my + 6); g.quadraticCurveTo(cx, my + 9, cx + 32, my + 2); g.stroke();
    }

    if (sweat) {
      const sx = cx - 114, sy = 152;
      g.fillStyle = '#8AD2F4';
      g.strokeStyle = INK_COL; g.lineWidth = 8;
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(sx + 28, sy + 38, sx + 16, sy + 60);
      g.quadraticCurveTo(sx, sy + 72, sx - 16, sy + 60);
      g.quadraticCurveTo(sx - 28, sy + 38, sx, sy);
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF';
      g.beginPath(); g.ellipse(sx - 5, sy + 46, 5, 9, -0.2, 0, Math.PI * 2); g.fill();
    }
  });
}

const _up = new THREE.Vector3(0, 1, 0);

/** Tailored jacket sleeve / trouser leg segment with bold BackSide ink outline (NO flat stick noodles!). */
const TailoredTube: React.FC<{
  a: [number, number, number];
  b: [number, number, number];
  rA?: number;
  rB?: number;
  color: string;
  cuffColor?: string;
}> = ({a, b, rA = 0.044, rB = 0.038, color, cuffColor}) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = Math.max(0.02, dir.length());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize());
  return (
    <group position={mid} quaternion={q}>
      <mesh>
        <cylinderGeometry args={[rB, rA, len, 12]} />
        <meshToonMaterial color={color} gradientMap={MATTE_TOON_RAMP} />
      </mesh>
      <mesh scale={[1.22, 1.01, 1.22]}>
        <cylinderGeometry args={[rB, rA, len, 12]} />
        <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
      </mesh>
      {cuffColor && (
        <mesh position={[0, len * 0.43, 0]}>
          <cylinderGeometry args={[rB * 1.12, rB * 1.12, 0.042, 12]} />
          <meshToonMaterial color={cuffColor} gradientMap={MATTE_TOON_RAMP} />
        </mesh>
      )}
    </group>
  );
};

/** Gloved cartoon hand with sculpted palm + thumb (NO bare spheres!). */
const CartoonHand: React.FC<{pos: [number, number, number]; side: 'L' | 'R'; coffee?: boolean}> = ({pos, side, coffee}) => {
  const s = side === 'L' ? 1 : -1;
  return (
    <group position={pos}>
      <group scale={[1.05, 0.92, 0.85]}>
        <mesh><sphereGeometry args={[0.056, 14, 12]} /><meshToonMaterial color={SKIN_HAND} gradientMap={MATTE_TOON_RAMP} /></mesh>
        <mesh scale={1.16}><sphereGeometry args={[0.056, 14, 12]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
      </group>
      {/* Articulated Cartoon Thumb */}
      <group position={[s * 0.046, 0.022, 0.018]} rotation={[0.15, 0, s * -0.55]}>
        <mesh><capsuleGeometry args={[0.019, 0.026, 6, 8]} /><meshToonMaterial color={SKIN_HAND} gradientMap={MATTE_TOON_RAMP} /></mesh>
        <mesh scale={1.22}><capsuleGeometry args={[0.019, 0.026, 6, 8]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
      </group>
      {coffee && (
        <group position={[0.05, 0.05, 0.05]} rotation={[0.04, 0, -0.10]}>
          <mesh><cylinderGeometry args={[0.056, 0.044, 0.125, 16]} /><meshStandardMaterial color="#1D5C4B" roughness={0.22} /></mesh>
          <mesh scale={[1.07, 1.04, 1.07]}><cylinderGeometry args={[0.056, 0.044, 0.125, 16]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
          <mesh position={[0, 0.064, 0]}><cylinderGeometry args={[0.058, 0.058, 0.012, 16]} /><meshStandardMaterial color="#FAF8F2" roughness={0.18} /></mesh>
        </group>
      )}
    </group>
  );
};

/** Two-tone sneaker / dress shoe with white rubber midsole rim. */
const ShoeV5: React.FC<{pos: [number, number, number]; color: string; dress?: boolean}> = ({pos, color, dress}) => (
  <group position={[pos[0], pos[1] + 0.055, pos[2] + 0.04]} scale={[0.92, 0.72, 1.35]}>
    <mesh><sphereGeometry args={[0.088, 14, 10]} /><meshToonMaterial color={color} gradientMap={MATTE_TOON_RAMP} /></mesh>
    <mesh scale={[1.10, 1.12, 1.08]}><sphereGeometry args={[0.088, 14, 10]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
    {!dress && (
      <mesh position={[0, -0.048, 0]}>
        <cylinderGeometry args={[0.084, 0.086, 0.036, 14]} />
        <meshToonMaterial color="#FAF8F2" gradientMap={MATTE_TOON_RAMP} />
      </mesh>
    )}
  </group>
);

const HairTuftV5: React.FC<{pos: [number, number, number]; rot?: [number, number, number]; scale?: [number, number, number]; color: string}> = ({
  pos, rot = [0, 0, 0], scale = [1, 1, 1], color,
}) => (
  <group position={pos} rotation={rot} scale={scale}>
    <mesh><sphereGeometry args={[0.085, 14, 10]} /><meshToonMaterial color={color} gradientMap={MATTE_TOON_RAMP} /></mesh>
    <mesh scale={1.09}><sphereGeometry args={[0.085, 14, 10]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
  </group>
);

export const Cast3D_v5: React.FC<CastV5Props> = ({
  who,
  position,
  rotation = [0, 0, 0],
  scale = 1,
  expr,
  gaze = [0, 0],
  mouthOpen = 0,
  sweat = false,
  sit = false,
  headTilt = [0, 0, 0],
  torsoTilt = [0, 0, 0],
  limbs,
  coffeeInRight = false,
  squash = [1, 1, 1],
  shadesDrop = 0,
}) => {
  const m = CHAR_META[who];
  const tTex = useMemo(() => torsoTexV5(who), [who]);
  const fTex = useMemo(() => faceTexV5(who, expr, gaze[0], gaze[1], mouthOpen, sweat), [who, expr, gaze[0], gaze[1], mouthOpen, sweat]);

  const pose: LimbPose = {
    armL: limbs?.armL ?? [[-0.22, 0.34, 0.14], [-0.26, 0.10, 0.18]],
    armR: limbs?.armR ?? [[0.22, 0.34, 0.14], [0.26, 0.10, 0.18]],
    legL: limbs?.legL ?? [[-0.09, 0.19, 0.0], [-0.10, 0.0, 0.0]],
    legR: limbs?.legR ?? [[0.09, 0.19, 0.0], [0.10, 0.0, 0.0]],
  };
  const bodyY = sit ? 0.30 : 0.42;

  return (
    <group position={position} rotation={rotation} scale={[scale * squash[0], scale * squash[1], scale * squash[2]]}>
      {!sit && (
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
          <circleGeometry args={[0.30, 20]} />
          <meshBasicMaterial color="#0A0910" transparent opacity={0.34} depthWrite={false} />
        </mesh>
      )}

      {!sit && (
        <group>
          <TailoredTube a={[-0.09, 0.44, 0]} b={pose.legL[0]} rA={0.056} rB={0.048} color={m.pants} />
          <TailoredTube a={pose.legL[0]} b={pose.legL[1]} rA={0.048} rB={0.044} color={m.pants} cuffColor={m.pants} />
          <ShoeV5 pos={pose.legL[1]} color={m.shoe} dress={m.dressShoe} />

          <TailoredTube a={[0.09, 0.44, 0]} b={pose.legR[0]} rA={0.056} rB={0.048} color={m.pants} />
          <TailoredTube a={pose.legR[0]} b={pose.legR[1]} rA={0.048} rB={0.044} color={m.pants} cuffColor={m.pants} />
          <ShoeV5 pos={pose.legR[1]} color={m.shoe} dress={m.dressShoe} />
        </group>
      )}

      <group position={[0, bodyY, 0]} rotation={torsoTilt}>
        {/* Torso Capsule rotated -PI/2 so u=0.5 (shirt/zip/chain/pouch) faces straight +Z forward! */}
        <mesh position={[0, 0.27, 0]} rotation={[0, -Math.PI * 0.5, 0]} castShadow>
          <capsuleGeometry args={[m.torsoR[0], 0.32, 10, 20]} />
          <meshToonMaterial map={tTex} gradientMap={MATTE_TOON_RAMP} />
        </mesh>
        <mesh position={[0, 0.27, 0]} scale={[1.055, 1.035, 1.055]}>
          <capsuleGeometry args={[m.torsoR[0], 0.32, 10, 20]} />
          <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
        </mesh>

        {/* Raised 3D Jacket Collar / Hoodie Hood Detail */}
        {who === 'jack' && (
          <mesh position={[0, 0.54, -0.02]} rotation={[Math.PI * 0.5 + 0.12, 0, Math.PI * 0.2]}>
            <torusGeometry args={[0.105, 0.028, 8, 18, Math.PI * 1.4]} />
            <meshToonMaterial color="#0077E6" gradientMap={MATTE_TOON_RAMP} />
          </mesh>
        )}
        {who === 'bobby' && (
          <group position={[0, 0.54, -0.11]} rotation={[0.45, 0, 0]}>
            <mesh scale={[1.35, 0.85, 0.95]}>
              <sphereGeometry args={[0.14, 14, 10]} />
              <meshToonMaterial color="#D62424" gradientMap={MATTE_TOON_RAMP} />
            </mesh>
            <mesh scale={[1.44, 0.94, 1.04]}>
              <sphereGeometry args={[0.14, 14, 10]} />
              <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
            </mesh>
          </group>
        )}

        {/* Visible Neck */}
        <mesh position={[0, 0.58, 0]}>
          <cylinderGeometry args={[0.064, 0.074, 0.11, 12]} />
          <meshToonMaterial color={HEAD_COL} gradientMap={MATTE_TOON_RAMP} />
        </mesh>

        {/* Tailored Articulated Arms with Jacket Sleeves, Cuffs & Cartoon Thumb Hands */}
        <TailoredTube a={[-0.20, 0.45, 0]} b={pose.armL[0]} rA={0.048} rB={0.042} color={m.sleeve} />
        <TailoredTube a={pose.armL[0]} b={pose.armL[1]} rA={0.042} rB={0.036} color={m.sleeve} cuffColor={m.cuff} />
        <CartoonHand pos={pose.armL[1]} side="L" />

        <TailoredTube a={[0.20, 0.45, 0]} b={pose.armR[0]} rA={0.048} rB={0.042} color={m.sleeve} />
        <TailoredTube a={pose.armR[0]} b={pose.armR[1]} rA={0.042} rB={0.036} color={m.sleeve} cuffColor={m.cuff} />
        <CartoonHand pos={pose.armR[1]} side="R" coffee={coffeeInRight} />

        {/* Matte Sculpted Cartoon Head */}
        <group position={[0, 0.87, 0]} rotation={headTilt}>
          <mesh castShadow>
            <sphereGeometry args={[0.282, 26, 22]} />
            <meshToonMaterial color={HEAD_COL} gradientMap={MATTE_TOON_RAMP} />
          </mesh>
          <mesh scale={1.045}>
            <sphereGeometry args={[0.282, 26, 22]} />
            <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
          </mesh>

          {/* Ears */}
          {[-1, 1].map((s, ei) => (
            <group key={ei} position={[s * 0.28, -0.02, -0.01]} scale={[0.55, 0.85, 0.6]}>
              <mesh><sphereGeometry args={[0.074, 10, 8]} /><meshToonMaterial color={HEAD_COL} gradientMap={MATTE_TOON_RAMP} /></mesh>
              <mesh scale={1.16}><sphereGeometry args={[0.074, 10, 8]} /><meshBasicMaterial color={INK_COL} side={THREE.BackSide} /></mesh>
            </group>
          ))}

          {/* High-Res Curved Face Decal centered at phi = +PI/2 (+Z forward!) */}
          <mesh position={[0, 0, 0.002]} renderOrder={2}>
            <sphereGeometry args={[0.286, 26, 22, Math.PI * 0.5 - 0.62, 1.24, Math.PI * 0.5 - 0.58, 1.16]} />
            <meshBasicMaterial map={fTex} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
          </mesh>

          {/* Character Hair & Hats (Matte Toon!) */}
          {who === 'jack' && (
            <group>
              <mesh position={[0, 0.125, -0.025]} rotation={[-0.18, 0, 0]} scale={[1.03, 0.72, 1.06]}>
                <sphereGeometry args={[0.276, 20, 14]} />
                <meshToonMaterial color={m.hair} gradientMap={MATTE_TOON_RAMP} />
              </mesh>
              <mesh position={[0, 0.125, -0.025]} rotation={[-0.18, 0, 0]} scale={[1.075, 0.76, 1.10]}>
                <sphereGeometry args={[0.276, 20, 14]} />
                <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
              </mesh>
              <HairTuftV5 pos={[-0.11, 0.28, 0.11]} rot={[0.25, 0, 0.38]} scale={[1.15, 0.68, 0.85]} color={m.hair} />
              <HairTuftV5 pos={[0.02, 0.32, 0.08]} rot={[0.18, 0, -0.10]} scale={[1.25, 0.74, 0.90]} color={m.hair} />
              <HairTuftV5 pos={[0.15, 0.27, 0.09]} rot={[0.22, 0, -0.45]} scale={[1.10, 0.65, 0.85]} color={m.hair} />
            </group>
          )}

          {who === 'bobby' && (
            <group>
              <mesh position={[0, 0.09, -0.06]} scale={[1.0, 0.82, 1.02]}>
                <sphereGeometry args={[0.275, 18, 12]} />
                <meshToonMaterial color={m.hair} gradientMap={MATTE_TOON_RAMP} />
              </mesh>
              {/* Crisp Backward Orange Snapback Cap */}
              <mesh position={[0, 0.135, -0.01]} scale={[1.05, 0.78, 1.07]}>
                <sphereGeometry args={[0.282, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                <meshToonMaterial color="#F27D16" gradientMap={MATTE_TOON_RAMP} />
              </mesh>
              <mesh position={[0, 0.135, -0.01]} scale={[1.095, 0.82, 1.115]}>
                <sphereGeometry args={[0.282, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
              </mesh>
              {/* Backward Cap Curved Brim extending behind head */}
              <mesh position={[0, 0.13, -0.29]} rotation={[-0.28, 0, 0]} scale={[1.05, 0.18, 1.0]}>
                <cylinderGeometry args={[0.21, 0.22, 0.14, 18]} />
                <meshToonMaterial color="#F27D16" gradientMap={MATTE_TOON_RAMP} />
              </mesh>
              <mesh position={[0, 0.13, -0.29]} rotation={[-0.28, 0, 0]} scale={[1.12, 0.24, 1.07]}>
                <cylinderGeometry args={[0.21, 0.22, 0.14, 18]} />
                <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
              </mesh>
              {/* Snapback Plastic Cutout & Tuft */}
              <mesh position={[0, 0.17, 0.275]}>
                <boxGeometry args={[0.13, 0.044, 0.02]} />
                <meshStandardMaterial color="#8F4508" roughness={0.5} />
              </mesh>
              <HairTuftV5 pos={[0, 0.21, 0.25]} scale={[0.75, 0.45, 0.5]} color={m.hair} />
            </group>
          )}

          {who === 'richie' && (
            <group>
              <mesh position={[0, 0.12, -0.025]} rotation={[-0.2, 0, 0]} scale={[1.03, 0.72, 1.05]}>
                <sphereGeometry args={[0.275, 20, 14]} />
                <meshToonMaterial color={m.hair} gradientMap={MATTE_TOON_RAMP} />
              </mesh>
              <HairTuftV5 pos={[0.04, 0.30, 0.10]} rot={[0.1, 0, -0.2]} scale={[1.35, 0.65, 0.90]} color={m.hair} />
              <group position={[0, 0.01 - shadesDrop * 0.08, 0.275]} rotation={[shadesDrop * 0.25, 0, 0]}>
                {[-0.088, 0.088].map((sx, si) => (
                  <group key={si} position={[sx, 0, 0]}>
                    <mesh><boxGeometry args={[0.135, 0.082, 0.024]} /><meshPhysicalMaterial color="#0A0A0E" roughness={0.05} metalness={0.2} clearcoat={1.0} /></mesh>
                    <mesh scale={1.12}><boxGeometry args={[0.135, 0.082, 0.024]} /><meshBasicMaterial color="#E5AD08" side={THREE.BackSide} /></mesh>
                  </group>
                ))}
                <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.06, 0.018, 0.022]} /><meshStandardMaterial color="#F2B705" metalness={0.85} roughness={0.2} /></mesh>
              </group>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
