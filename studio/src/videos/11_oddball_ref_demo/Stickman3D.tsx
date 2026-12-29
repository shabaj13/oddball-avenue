import React, {useMemo} from 'react';
import * as THREE from 'three';
import {TOON_RAMP} from './PaintedTextures';

const INK_COL = '#0E0D11';
const LIMB_COL = '#0E0D11';

export type RefWho = 'bobby' | 'jack';
export type RefExpr = 'nervous' | 'panic' | 'dazed' | 'deadpan' | 'smirk' | 'blink' | 'halfblink';

export type LimbPose = {
  /** shoulder -> elbow -> hand local offsets relative to torso base (hips) */
  armL: [[number, number, number], [number, number, number]];
  armR: [[number, number, number], [number, number, number]];
  /** hip -> knee -> foot local offsets relative to hips */
  legL: [[number, number, number], [number, number, number]];
  legR: [[number, number, number], [number, number, number]];
};

export type StickmanProps = {
  who: RefWho;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  expr: RefExpr;
  gaze?: [number, number];
  mouthOpen?: number; // 0..1
  sweat?: boolean;
  sit?: boolean;
  headTilt?: [number, number, number]; // pitch, yaw, roll
  torsoTilt?: [number, number, number];
  limbs?: Partial<LimbPose>;
  coffeeInRight?: boolean;
  /** optional squash-and-stretch factor [sx, sy, sz] */
  squash?: [number, number, number];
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

function torsoTex(who: RefWho): THREE.CanvasTexture {
  return makeCanvasTex(`torso_${who}`, 512, 256, (g, w, h) => {
    // Note: CapsuleGeometry UV puts u=0.25 at +Z front or wraps seamlessly; paint symmetric front at u=0.25 & u=0.75? Wait:
    // Three.js Cylinder/Capsule phi=0 is +Z? Let's place front detail centered at x = w * 0.5 and orient capsule rotation.y = 0/+PI cleanly!
    if (who === 'bobby') {
      g.fillStyle = '#E62E2D';
      g.fillRect(0, 0, w, h);
      // Darker hoodie rim shadow along bottom hem
      g.fillStyle = '#B81E1E';
      g.fillRect(0, h - 22, w, 22);
      g.strokeStyle = INK_COL;
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, h - 22); g.lineTo(w, h - 22); g.stroke();
      // Front centered at w * 0.5: collar + hood strings + kangaroo pocket
      const cx = w * 0.5;
      // Collar hood fold
      g.strokeStyle = INK_COL; g.lineWidth = 5;
      g.beginPath(); g.moveTo(cx - 56, 36); g.quadraticCurveTo(cx, 72, cx + 56, 36); g.stroke();
      // White hoodie drawstrings
      for (const s of [-1, 1]) {
        g.strokeStyle = INK_COL; g.lineWidth = 10;
        g.beginPath(); g.moveTo(cx + s * 16, 52); g.quadraticCurveTo(cx + s * 22, 108, cx + s * 18, 148); g.stroke();
        g.strokeStyle = '#F7F5EE'; g.lineWidth = 5;
        g.beginPath(); g.moveTo(cx + s * 16, 52); g.quadraticCurveTo(cx + s * 22, 108, cx + s * 18, 148); g.stroke();
      }
      // Kangaroo pocket
      g.fillStyle = '#CF2424';
      g.beginPath();
      g.moveTo(cx - 52, 152); g.lineTo(cx + 52, 152); g.lineTo(cx + 64, 214); g.lineTo(cx - 64, 214); g.closePath();
      g.fill();
      g.strokeStyle = INK_COL; g.lineWidth = 4; g.stroke();
    } else {
      // Jack Miller: Bright blue open zip-up jacket (#0077E6) over orange crew-neck (#FF6B00)
      g.fillStyle = '#0077E6';
      g.fillRect(0, 0, w, h);
      const cx = w * 0.5;
      // Orange inner shirt center panel
      g.fillStyle = '#FF6B00';
      g.fillRect(cx - 42, 0, 84, h);
      // Crew neck collar
      g.strokeStyle = INK_COL; g.lineWidth = 5;
      g.beginPath(); g.arc(cx, 32, 34, 0.15, Math.PI - 0.15); g.stroke();
      // Open jacket lapels / zipper borders
      g.fillStyle = '#005BB5';
      for (const s of [-1, 1]) {
        g.fillRect(cx + s * 42 - (s < 0 ? 12 : 0), 20, 12, h - 20);
        g.strokeStyle = INK_COL; g.lineWidth = 5;
        g.beginPath(); g.moveTo(cx + s * 42, 12); g.lineTo(cx + s * 42, h); g.stroke();
        // Slanted pocket lines
        g.lineWidth = 4;
        g.beginPath(); g.moveTo(cx + s * 62, 165); g.lineTo(cx + s * 98, 195); g.stroke();
      }
      // Hem band
      g.fillStyle = '#0055AA';
      g.fillRect(0, h - 18, w, 18);
      g.strokeStyle = INK_COL; g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, h - 18); g.lineTo(w, h - 18); g.stroke();
    }
  });
}

function faceTex(who: RefWho, expr: RefExpr, gx: number, gy: number, mouthOpen: number, sweat: boolean): THREE.CanvasTexture {
  const qx = Math.round(gx * 3);
  const qy = Math.round(gy * 3);
  const mo = Math.round(mouthOpen * 4);
  return makeCanvasTex(`face_${who}_${expr}_${qx}_${qy}_${mo}_${sweat ? 1 : 0}`, 256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const eyeY = 122;
    const eyeDx = 34;
    const px = qx * 2.8;
    const py = qy * 2.4;

    // Soft cheek blush
    g.fillStyle = expr === 'panic' ? 'rgba(255,95,90,0.28)' : 'rgba(240,120,115,0.16)';
    for (const s of [-1, 1]) {
      g.beginPath();
      g.ellipse(cx + s * 56, 152, 16, 9, 0, 0, Math.PI * 2);
      g.fill();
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
      } else if (expr === 'nervous' || expr === 'panic') {
        // Big expressive white sclera eyes (1:1 to fRiuArwaa5E driver)
        const ry = expr === 'panic' ? 25 : (s < 0 ? 22 : 19);
        const rx = expr === 'panic' ? 20 : 18;
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY, rx, ry, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 6.5; g.stroke();
        // Pupil + highlight
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px, eyeY + py, expr === 'panic' ? 5.5 : 6.2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(ex + px - 2, eyeY + py - 2, 2.2, 0, Math.PI * 2); g.fill();
      } else if (expr === 'dazed') {
        // Comic spiral/squint shock eyes
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY, 19, 22, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 6; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + s * 3, eyeY - 4, 4.5, 0, Math.PI * 2); g.fill();
      } else {
        // Deadpan / smirk half-lidded eyes (Jack Miller + TRUkQ1wbV2E cool look)
        g.save();
        g.beginPath();
        g.rect(ex - 24, eyeY - 3, 48, 34);
        g.clip();
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.ellipse(ex, eyeY, 16, 19, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = INK_COL; g.lineWidth = 5.5; g.stroke();
        g.fillStyle = INK_COL;
        g.beginPath(); g.arc(ex + px, eyeY + 4 + py * 0.5, 6.2, 0, Math.PI * 2); g.fill();
        g.restore();
        // Heavy flat upper lid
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
      if (expr === 'nervous' || expr === 'panic') {
        const lift = expr === 'panic' ? -10 : 0;
        g.beginPath(); g.moveTo(bx0, eyeY - 31 + lift); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 37 + lift, bx1, eyeY - 23 + lift); g.stroke();
      } else if (expr === 'smirk') {
        if (s > 0) {
          g.beginPath(); g.moveTo(bx0, eyeY - 28); g.quadraticCurveTo((bx0 + bx1) / 2, eyeY - 36, bx1, eyeY - 26); g.stroke();
        } else {
          g.beginPath(); g.moveTo(bx0, eyeY - 19); g.lineTo(bx1, eyeY - 21); g.stroke();
        }
      } else if (expr === 'dazed') {
        g.beginPath(); g.moveTo(bx0, eyeY - 34); g.lineTo(bx1, eyeY - 22); g.stroke();
      } else {
        // Deadpan flat brows
        g.beginPath(); g.moveTo(bx0, eyeY - 22); g.lineTo(bx1, eyeY - 24); g.stroke();
      }
    }

    // MOUTH
    const my = 172;
    g.strokeStyle = INK_COL;
    g.lineWidth = 6;
    if (mouthOpen > 0.25 && expr !== 'panic' && expr !== 'dazed') {
      const rx = 14 + mouthOpen * 8;
      const ry = 8 + mouthOpen * 10;
      g.fillStyle = '#6E1E2B';
      g.beginPath(); g.ellipse(cx, my + 2, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#E8747C';
      g.beginPath(); g.ellipse(cx, my + ry * 0.55, rx * 0.55, ry * 0.35, 0, 0, Math.PI * 2); g.fill();
    } else if (expr === 'nervous') {
      // Exact wavy squiggle mouth from fRiuArwaa5E
      g.beginPath();
      g.moveTo(cx - 22, my + 4);
      g.quadraticCurveTo(cx - 12, my - 5, cx - 3, my + 4);
      g.quadraticCurveTo(cx + 6, my + 12, cx + 14, my + 1);
      g.quadraticCurveTo(cx + 20, my - 5, cx + 25, my + 3);
      g.stroke();
    } else if (expr === 'panic' || expr === 'dazed') {
      g.fillStyle = '#6E1E2B';
      g.beginPath(); g.ellipse(cx, my + 4, 15, expr === 'dazed' ? 21 : 18, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    } else if (expr === 'smirk') {
      g.beginPath(); g.moveTo(cx - 16, my + 4); g.quadraticCurveTo(cx + 4, my + 9, cx + 22, my - 4); g.stroke();
    } else {
      g.beginPath(); g.moveTo(cx - 15, my + 3); g.quadraticCurveTo(cx, my + 5, cx + 16, my + 1); g.stroke();
    }

    // SWEAT DROP (exact fRiuArwaa5E temple sweat drop)
    if (sweat) {
      const sx = cx - 58, sy = 76;
      g.fillStyle = '#8AD2F4';
      g.strokeStyle = INK_COL;
      g.lineWidth = 4.5;
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(sx + 15, sy + 20, sx + 9, sy + 31);
      g.quadraticCurveTo(sx, sy + 38, sx - 9, sy + 31);
      g.quadraticCurveTo(sx - 15, sy + 20, sx, sy);
      g.closePath();
      g.fill();
      g.stroke();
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
        {/* Coffee cup */}
        <mesh castShadow>
          <cylinderGeometry args={[0.062, 0.045, 0.16, 16]} />
          <meshToonMaterial color="#9C6644" gradientMap={TOON_RAMP} />
        </mesh>
        <mesh scale={[1.07, 1.04, 1.07]}>
          <cylinderGeometry args={[0.062, 0.045, 0.16, 16]} />
          <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
        </mesh>
        {/* Cardboard sleeve */}
        <mesh position={[0, -0.005, 0]}>
          <cylinderGeometry args={[0.060, 0.054, 0.06, 16]} />
          <meshToonMaterial color="#D4A373" gradientMap={TOON_RAMP} />
        </mesh>
        {/* Lid */}
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.068, 0.066, 0.025, 16]} />
          <meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} />
        </mesh>
        <mesh position={[0, 0.09, 0]} scale={[1.06, 1.15, 1.06]}>
          <cylinderGeometry args={[0.068, 0.066, 0.025, 16]} />
          <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
        </mesh>
        {/* Green straw */}
        <mesh position={[0.02, 0.13, 0]} rotation={[0, 0, -0.18]}>
          <cylinderGeometry args={[0.007, 0.007, 0.09, 8]} />
          <meshToonMaterial color="#1FA84F" gradientMap={TOON_RAMP} />
        </mesh>
      </group>
    )}
  </group>
);

const ShoeMesh: React.FC<{pos: [number, number, number]; color: string}> = ({pos, color}) => (
  <group position={pos}>
    <group position={[0, 0.036, 0.032]} scale={[0.9, 0.65, 1.45]}>
      <mesh castShadow>
        <sphereGeometry args={[0.07, 14, 12]} />
        <meshToonMaterial color={color} gradientMap={TOON_RAMP} />
      </mesh>
      <mesh scale={[1.1, 1.15, 1.08]}>
        <sphereGeometry args={[0.07, 14, 12]} />
        <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
      </mesh>
    </group>
  </group>
);

export const Stickman3D: React.FC<StickmanProps> = ({
  who, position, rotation = [0, 0, 0], scale = 1, expr, gaze = [0, 0],
  mouthOpen = 0, sweat = false, sit = false, headTilt = [0, 0, 0], torsoTilt = [0, 0, 0],
  limbs, coffeeInRight = false, squash = [1, 1, 1],
}) => {
  const tTex = useMemo(() => torsoTex(who), [who]);
  const fTex = useMemo(() => faceTex(who, expr, gaze[0], gaze[1], mouthOpen, sweat), [who, expr, gaze, mouthOpen, sweat]);

  const shoeCol = who === 'bobby' ? '#E62E2D' : '#0077E6';
  const defaultLimbs: LimbPose = sit ? {
    armL: [[-0.22, 0.34, 0.14], [-0.14, 0.42, 0.34]],
    armR: [[0.22, 0.34, 0.14], [0.14, 0.42, 0.34]],
    legL: [[-0.10, -0.02, 0.24], [-0.10, -0.34, 0.28]],
    legR: [[0.10, -0.02, 0.24], [0.10, -0.34, 0.28]],
  } : {
    armL: [[-0.26, 0.22, 0.04], [-0.24, 0.02, 0.08]],
    armR: [[0.26, 0.22, 0.04], [0.24, 0.02, 0.08]],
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
        {/* LEGS */}
        <InkTube a={hL} b={L.legL[0]} r={0.027} />
        <mesh position={L.legL[0]}><sphereGeometry args={[0.027, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
        <InkTube a={L.legL[0]} b={L.legL[1]} r={0.026} />
        <ShoeMesh pos={L.legL[1]} color={shoeCol} />

        <InkTube a={hR} b={L.legR[0]} r={0.027} />
        <mesh position={L.legR[0]}><sphereGeometry args={[0.027, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
        <InkTube a={L.legR[0]} b={L.legR[1]} r={0.026} />
        <ShoeMesh pos={L.legR[1]} color={shoeCol} />

        {/* UPPER BODY (Torso Pill + Arms + Head) */}
        <group rotation={torsoTilt}>
          {/* 3D Pill Torso with capsule + BackSide ink outline (-PI/2 faces u=0.5 straight at +Z!) */}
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

          {/* ARMS */}
          <InkTube a={shL} b={L.armL[0]} r={0.026} />
          <mesh position={L.armL[0]}><sphereGeometry args={[0.026, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
          <InkTube a={L.armL[0]} b={L.armL[1]} r={0.025} />
          <HandOrb pos={L.armL[1]} />

          <InkTube a={shR} b={L.armR[0]} r={0.026} />
          <mesh position={L.armR[0]}><sphereGeometry args={[0.026, 8, 8]} /><meshBasicMaterial color={LIMB_COL} /></mesh>
          <InkTube a={L.armR[0]} b={L.armR[1]} r={0.025} />
          <HandOrb pos={L.armR[1]} coffee={coffeeInRight} />

          {/* HEAD + CURVED FACE + HAIR/CAP */}
          <group position={[0, 0.69, 0]} rotation={headTilt}>
            {/* White volumetric ball head (no receiveShadow so car roof never casts grainy PCF dither onto face) */}
            <group scale={[1.0, 0.92, 0.95]}>
              <mesh castShadow>
                <sphereGeometry args={[0.248, 28, 22]} />
                <meshToonMaterial color="#FBF9F4" gradientMap={TOON_RAMP} />
              </mesh>
              <mesh scale={1.055}>
                <sphereGeometry args={[0.248, 28, 22]} />
                <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
              </mesh>
              {/* Curved front spherical decal patch for crisp 2D eyes/brows/mouth */}
              <mesh renderOrder={2}>
                <sphereGeometry args={[0.252, 24, 18, Math.PI * 0.5 - 0.62, 1.24, Math.PI * 0.5 - 0.58, 1.16]} />
                <meshBasicMaterial map={fTex} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
              </mesh>
            </group>

            {who === 'bobby' ? (
              <group>
                {/* Bobby dark brown front hair locks peeking under backward cap */}
                <mesh position={[0, 0.145, 0.135]} rotation={[-0.22, 0, 0]} scale={[1.08, 0.44, 0.72]}>
                  <sphereGeometry args={[0.12, 16, 12]} />
                  <meshToonMaterial color="#3B281B" gradientMap={TOON_RAMP} />
                </mesh>
                <mesh position={[0, 0.145, 0.135]} rotation={[-0.22, 0, 0]} scale={[1.15, 0.50, 0.78]}>
                  <sphereGeometry args={[0.12, 16, 12]} />
                  <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
                </mesh>
                {/* Bobby Backward Orange Cap (#F27D16) */}
                <group position={[0, 0.095, -0.01]} rotation={[-0.14, 0, 0]}>
                  <mesh scale={[1.04, 0.88, 1.04]}>
                    <sphereGeometry args={[0.246, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
                    <meshToonMaterial color="#F27D16" gradientMap={TOON_RAMP} />
                  </mesh>
                  <mesh scale={[1.09, 0.93, 1.09]}>
                    <sphereGeometry args={[0.246, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
                    <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
                  </mesh>
                  {/* Top cap button */}
                  <mesh position={[0, 0.215, 0]}>
                    <sphereGeometry args={[0.025, 10, 8]} />
                    <meshToonMaterial color="#F27D16" gradientMap={TOON_RAMP} />
                  </mesh>
                  {/* Backward brim pointing toward -Z */}
                  <group position={[0, 0.02, -0.25]} rotation={[0.12, 0, 0]}>
                    <mesh scale={[1.05, 0.14, 1.15]}>
                      <cylinderGeometry args={[0.16, 0.17, 0.08, 18]} />
                      <meshToonMaterial color="#F27D16" gradientMap={TOON_RAMP} />
                    </mesh>
                    <mesh scale={[1.10, 0.22, 1.20]}>
                      <cylinderGeometry args={[0.16, 0.17, 0.08, 18]} />
                      <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
                    </mesh>
                  </group>
                  {/* Forehead snapback strap detail */}
                  <mesh position={[0, 0.02, 0.246]}>
                    <boxGeometry args={[0.12, 0.032, 0.02]} />
                    <meshToonMaterial color="#C85E0B" gradientMap={TOON_RAMP} />
                  </mesh>
                  <mesh position={[0, 0.02, 0.246]} scale={[1.08, 1.22, 1.2]}>
                    <boxGeometry args={[0.12, 0.032, 0.02]} />
                    <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
                  </mesh>
                </group>
              </group>
            ) : (
              <group>
                {/* Jack Miller tousled dark brown hair (#4A3525) */}
                <group position={[0, 0.068, -0.02]} rotation={[-0.14, 0, 0]}>
                  <mesh scale={[1.06, 0.91, 1.06]}>
                    <sphereGeometry args={[0.248, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                    <meshToonMaterial color="#4A3525" gradientMap={TOON_RAMP} />
                  </mesh>
                  <mesh scale={[1.11, 0.96, 1.11]}>
                    <sphereGeometry args={[0.248, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                    <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
                  </mesh>
                  {/* Front swept hairline tuft + side locks (no z-fighting) */}
                  <mesh position={[-0.04, 0.145, 0.155]} rotation={[0.18, 0.1, 0.22]} scale={[1.15, 0.45, 0.72]}>
                    <sphereGeometry args={[0.115, 14, 10]} />
                    <meshToonMaterial color="#4A3525" gradientMap={TOON_RAMP} />
                  </mesh>
                  <mesh position={[0.06, 0.155, 0.145]} rotation={[0.15, -0.15, -0.25]} scale={[1.05, 0.42, 0.7]}>
                    <sphereGeometry args={[0.105, 14, 10]} />
                    <meshToonMaterial color="#4A3525" gradientMap={TOON_RAMP} />
                  </mesh>
                  <mesh position={[-0.04, 0.145, 0.155]} rotation={[0.18, 0.1, 0.22]} scale={[1.22, 0.52, 0.78]}>
                    <sphereGeometry args={[0.115, 14, 10]} />
                    <meshBasicMaterial color={INK_COL} side={THREE.BackSide} />
                  </mesh>
                </group>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
