import React, {useMemo} from 'react';
import * as THREE from 'three';
import {
  pbrAsphalt,
  pbrBrick,
  pbrFoliage,
  pbrSidewalk,
  pbrTerrazzo,
  pbrWood,
  type PBRSet,
} from '../../engine/look/pbr';
import {DustMotes, ImpactPopBurst, SmokePuffBurst, SteamWisps, SunShafts} from '../../engine/fx/VfxLayer';
import {autoBlink, cl01, sm01, squashCurve} from '../../engine/camera/motion';
import {Cast3D_v5} from '../../engine/chars3d/Cast3D_v5';
import {SculptedSedanShell} from '../16_ep5_vines/Car3D';
import {coupeX, mouthFor} from './stage';

export const AUDIO = {
  voice: 'oddball_quality_v5/voice.wav',
  bed: 'oddball_quality_v5/bed.wav',
  amb: 'oddball_quality_v5/amb.wav',
  duck: 0.25,
  room: 0.16,
};

function makeBarkTex(): {map: THREE.CanvasTexture; bump: THREE.CanvasTexture} {
  if (typeof document === 'undefined') return null as any;
  const make = (isBump: boolean) => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = isBump ? '#686868' : '#583A25';
    g.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 10) {
      g.fillStyle = isBump ? (x % 20 === 0 ? '#AEAEAE' : '#3C3C3C') : x % 20 === 0 ? '#6E4B32' : '#402817';
      g.fillRect(x, 0, 5, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 3);
    t.colorSpace = isBump ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    return t;
  };
  return {map: make(false), bump: make(true)};
}

function makeWeatheredCrosswalkTex(): THREE.CanvasTexture {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const g = c.getContext('2d')!;
  g.fillStyle = '#31353E';
  g.fillRect(0, 0, 1024, 1024);
  // Subtle aggregate & weathered chipped paint on white stripes
  for (let y = 64; y < 1024; y += 184) {
    g.fillStyle = '#ECE9E0';
    g.fillRect(56, y, 912, 108);
    g.fillStyle = '#31353E';
    for (let i = 0; i < 120; i++) {
      const px = 56 + ((i * 73) % 900);
      const py = y + ((i * 37) % 102);
      g.fillRect(px, py, 5 + (i % 6), 3 + (i % 4));
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function makeMenuBoardTex(): THREE.CanvasTexture {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#1E3830'; // deep forest slate green harmonious contrast!
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#C99846';
  g.lineWidth = 14;
  g.strokeRect(14, 14, 484, 484);
  g.fillStyle = '#FAF6EC';
  g.font = 'bold 46px sans-serif';
  g.textAlign = 'center';
  g.fillText('ODDBALL', 256, 120);
  g.fillText('ESPRESSO', 256, 174);
  g.fillStyle = '#FFD60A';
  g.font = 'bold 30px sans-serif';
  g.fillText('DOUBLE SHOT $4', 256, 265);
  g.fillStyle = '#D2DED8';
  g.font = 'bold 26px sans-serif';
  g.fillText('COLD BREW $5', 256, 325);
  g.fillText('CHILL VIBES FREE', 256, 385);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function useSetData() {
  return useMemo(() => {
    const asphalt = pbrAsphalt(6, 3);
    const sidewalk = pbrSidewalk(6, 3);
    const brickRed = pbrBrick(3.4, 2.4, [172, 76, 56]);
    const brickSlate = pbrBrick(3.0, 2.4, [132, 138, 148]);
    const wood = pbrWood(2, 1.5, '#8F582F');
    const foliage = pbrFoliage(2, 2);
    const terrazzo = pbrTerrazzo(4, 4);
    const bark = makeBarkTex();
    const crosswalk = makeWeatheredCrosswalkTex();
    const menuBoard = makeMenuBoardTex();
    const leather = (() => {
      if (typeof document === 'undefined') return null as any;
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d')!; g.fillStyle = '#3B2820'; g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    return {asphalt, sidewalk, brickRed, brickSlate, wood, foliage, terrazzo, bark, crosswalk, menuBoard, leather, dash: leather};
  }, []);
}

const PbrOakTree: React.FC<{
  pos: [number, number, number];
  s?: number;
  bark: {map: THREE.CanvasTexture; bump: THREE.CanvasTexture};
  foliage: PBRSet;
}> = ({pos, s = 1, bark, foliage}) => (
  <group position={pos} scale={s}>
    <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.13, 0.24, 2.8, 14]} />
      <meshStandardMaterial map={bark.map} bumpMap={bark.bump} bumpScale={0.06} roughness={0.92} />
    </mesh>
    {[
      [0, 3.15, 0, 1.05],
      [-0.78, 2.75, 0.32, 0.78],
      [0.78, 2.85, -0.25, 0.80],
      [-0.30, 3.55, -0.32, 0.74],
      [0.36, 3.50, 0.28, 0.74],
    ].map(([cx, cy, cz, r], i) => (
      <mesh key={i} position={[cx, cy, cz]} scale={[1.15, 0.85, 1.1]} castShadow receiveShadow>
        <dodecahedronGeometry args={[r, 1]} />
        <meshStandardMaterial
          map={foliage.map}
          roughnessMap={foliage.roughnessMap}
          bumpMap={foliage.bumpMap}
          bumpScale={0.09}
          roughness={0.84}
        />
      </mesh>
    ))}
  </group>
);

const WindowedHouse: React.FC<{
  pos: [number, number, number];
  width: number;
  height: number;
  depth: number;
  brick: PBRSet;
  shutterCol?: string;
}> = ({pos, width, height, depth, brick, shutterCol = '#213D32'}) => (
  <group position={pos}>
    <mesh position={[0, height * 0.5, 0]} castShadow receiveShadow>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial
        map={brick.map}
        roughnessMap={brick.roughnessMap}
        bumpMap={brick.bumpMap}
        bumpScale={0.045}
        roughness={0.92}
      />
    </mesh>
    <mesh position={[0, height + 0.14, 0.08]} castShadow>
      <boxGeometry args={[width + 0.24, 0.28, depth + 0.18]} />
      <meshStandardMaterial color="#D6CFC4" roughness={0.68} />
    </mesh>
    <mesh position={[0, 0.18, 0.04]} receiveShadow>
      <boxGeometry args={[width + 0.12, 0.36, depth + 0.10]} />
      <meshStandardMaterial color="#6D6A66" roughness={0.85} />
    </mesh>
    {[-width * 0.26, width * 0.26].map((wx, wi) =>
      [height * 0.36, height * 0.72].map((wy, wj) => (
        <group key={`${wi}_${wj}`} position={[wx, wy, depth * 0.5 + 0.02]}>
          <mesh><boxGeometry args={[0.92, 1.18, 0.06]} /><meshStandardMaterial color="#EFECE4" roughness={0.42} /></mesh>
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[0.76, 1.02]} />
            <meshPhysicalMaterial
              color="#2E4A66"
              emissive="#FFB96A"
              emissiveIntensity={0.38}
              roughness={0.08}
              metalness={0.1}
              clearcoat={1.0}
            />
          </mesh>
          {[-0.56, 0.56].map((sx, si) => (
            <mesh key={si} position={[sx, 0, 0.035]}>
              <boxGeometry args={[0.20, 1.18, 0.05]} />
              <meshStandardMaterial color={shutterCol} roughness={0.72} />
            </mesh>
          ))}
        </group>
      )),
    )}
  </group>
);

export const SetBefore: React.FC<any> = ({d, f}: {d: any; f: number}) => {
  const t = f / 30;
  const cx = coupeX(t);
  const bobbySq = squashCurve(t, 0.22, 0.18, 0.35);
  const cupSq = squashCurve(t, 2.16, 0.12, 0.25);

  const bobbyBlink = autoBlink(t, 0.2);
  const jackBlink = autoBlink(t, 1.4);

  const bobbyExpr = bobbyBlink ?? (t < 0.42 ? 'panic' : 'rage');
  const jackExpr = jackBlink ?? (t < 3.40 ? 'smirk' : 'deadpan');

  const cupDrop = sm01(cl01((t - 1.94) / 0.22));
  const cupY = 0.855 + (1 - cupDrop) * 0.14;

  // Jack & Cafe kiosk sit smoothly on the SAME sidewalk block (x = 4.52, z = -0.52) angled toward endP (6.28, -1.62)
  const cafeRotY = 2.13;

  return (
    <group>
      {/* ===================== CALIBRATED WARM-SUN / COOL-SKY LIGHTING RIG ===================== */}
      <hemisphereLight args={['#94BDF5', '#685240', 0.60]} />
      <directionalLight
        position={[11, 14, 10]}
        intensity={2.40}
        color="#FFF0D4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      {/* Cool sky separation rim light */}
      <directionalLight position={[-10, 7, -8]} intensity={0.90} color="#8CB8FF" />

      {/* ===================== ONE UNIFIED SEAMLESS ODDBALL AVENUE BLOCK ===================== */}
      {/* Roadway Asphalt */}
      <mesh position={[3, 0, 2.5]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 8.0]} />
        <meshStandardMaterial
          map={d.asphalt.map}
          roughnessMap={d.asphalt.roughnessMap}
          bumpMap={d.asphalt.bumpMap}
          bumpScale={0.028}
          roughness={0.86}
          metalness={0.06}
        />
      </mesh>
      {/* Weathered Chipped Crosswalk */}
      <mesh position={[0.45, 0.012, 1.35]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
        <planeGeometry args={[2.1, 3.2]} />
        <meshStandardMaterial map={d.crosswalk} roughness={0.68} />
      </mesh>
      {/* Continuous Flagstone Sidewalk */}
      <mesh position={[3, 0.055, -2.2]} receiveShadow>
        <boxGeometry args={[28, 0.11, 5.4]} />
        <meshStandardMaterial
          map={d.sidewalk.map}
          roughnessMap={d.sidewalk.roughnessMap}
          bumpMap={d.sidewalk.bumpMap}
          bumpScale={0.022}
          roughness={0.85}
        />
      </mesh>
      {/* Beveled Granite Curb Strip */}
      <mesh position={[3, 0.065, 0.48]} receiveShadow>
        <boxGeometry args={[28, 0.13, 0.16]} />
        <meshStandardMaterial color="#8E939C" roughness={0.78} />
      </mesh>

      {/* Alternating Terracotta & Slate-Stone Townhouses along Block */}
      <WindowedHouse pos={[-3.8, 0.11, -6.2]} width={4.8} height={5.4} depth={2.5} brick={d.brickRed} shutterCol="#203D31" />
      <WindowedHouse pos={[1.3, 0.11, -6.4]} width={4.8} height={5.8} depth={2.6} brick={d.brickSlate} shutterCol="#2A333E" />
      <WindowedHouse pos={[6.4, 0.11, -6.2]} width={4.8} height={5.2} depth={2.5} brick={d.brickRed} shutterCol="#203D31" />

      {/* Leafy Oak Trees + Sidewalk Cafe Warm Menu Chalkboard */}
      <PbrOakTree pos={[-1.6, 0.11, -3.5]} s={0.96} bark={d.bark} foliage={d.foliage} />
      <PbrOakTree pos={[2.8, 0.11, -3.8]} s={1.06} bark={d.bark} foliage={d.foliage} />
      <PbrOakTree pos={[7.8, 0.11, -3.6]} s={0.94} bark={d.bark} foliage={d.foliage} />

      {/* Warm Oddball Espresso A-Frame Menu Board angled nicely behind Jack's left side (does not block Bobby!) */}
      <group position={[3.35, 0.11, -1.68]} rotation={[0, 1.35, 0]}>
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[0.92, 1.15, 0.08]} />
          <meshStandardMaterial map={d.menuBoard} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.04, 0]}><boxGeometry args={[0.96, 0.08, 0.12]} /><meshStandardMaterial color="#3B2416" roughness={0.7} /></mesh>
      </group>

      {/* Atmospheric Golden Sun Shafts & Drifting Dust Motes */}
      <DustMotes center={[2.2, 1.3, 0.2]} spread={[8.5, 2.8, 4.5]} count={46} t={t} />
      <SunShafts
        beams={[
          {pos: [-0.8, 2.9, -1.4], rot: [0, 0.25, 0.34], scale: [1.7, 6.4], opacity: 0.12},
          {pos: [3.2, 2.9, -1.6], rot: [0, 0.22, 0.34], scale: [1.8, 6.4], opacity: 0.11},
        ]}
      />

      {/* ===================== CROSSWALK ACTION: COUPE & BOBBY (x = -1.38 .. +1.05) ===================== */}
      <group position={[cx, 0.0, 0.85]} rotation={[0, Math.PI * 0.5, 0]}>
        <SculptedSedanShell
          color="#7B2FE0"
          leatherTex={d.leather}
          dashTex={d.dash}
          brakeOn={t >= 0.20}
          wheelRot={(cx + 2.95) * 2.2}
        >
          <Cast3D_v5
            who="richie"
            position={[-0.36, 0.16, 0.06]}
            rotation={[0, 0.22, 0]}
            scale={0.90}
            sit={true}
            expr="smug"
            mouthOpen={0}
            limbs={{
              armL: [[-0.20, 0.30, 0.16], [-0.14, 0.28, 0.32]],
              armR: [[0.22, 0.32, 0.16], [0.24, 0.34, 0.28]],
            }}
          />
        </SculptedSedanShell>
      </group>
      <SmokePuffBurst origin={[cx + 1.35, 0.06, 1.05]} tStart={0.10} t={t} dur={1.10} dir={[-1.0, 0.34, 0.30]} count={14} />
      <ImpactPopBurst origin={[cx + 2.02, 0.24, 1.02]} tStart={0.22} t={t} color="#FFD60A" scale={0.72} />

      <Cast3D_v5
        who="bobby"
        position={[1.08, 0.05, 0.92]}
        rotation={[0, -0.42, 0]}
        scale={0.95}
        squash={bobbySq}
        expr={bobbyExpr}
        sweat={true}
        mouthOpen={mouthFor('bobby', t)}
        headTilt={[0, -0.05, t < 1.9 ? Math.sin(t * 24) * 0.04 : 0]}
        limbs={{
          armL: [[-0.24, 0.42, 0.16], [-0.36, 0.62, 0.30]],
          armR: [[0.24, 0.38, 0.18], [0.10, 0.20, 0.28]],
        }}
      />

      {/* ===================== SIDEWALK ESPRESSO CORNER (x = 4.52, z = -0.52) ===================== */}
      <group position={[4.52, 0.11, -0.52]} rotation={[0, cafeRotY, 0]}>
        <pointLight position={[0.0, 2.2, 0.45]} intensity={2.6} distance={5.5} decay={1.6} color="#FFCE82" />
        {/* Oak & Terrazzo Bistro Espresso Counter directly in front of Jack along camera sightline */}
        <group position={[0, 0, 0.60]}>
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.55, 0.70, 0.66]} />
            <meshStandardMaterial map={d.wood.map} roughnessMap={d.wood.roughnessMap} bumpMap={d.wood.bumpMap} bumpScale={0.02} roughness={0.52} />
          </mesh>
          <mesh position={[0, 0.725, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.66, 0.055, 0.76]} />
            <meshStandardMaterial map={d.terrazzo.map} roughnessMap={d.terrazzo.roughnessMap} roughness={0.28} metalness={0.06} />
          </mesh>
        </group>

        {/* Emerald Stoneware Espresso Cup on Counter + Rising Steam Wisps */}
        <group position={[0.14, cupY - 0.11, 0.54]} scale={cupSq}>
          <mesh position={[0, 0.065, 0]} castShadow>
            <cylinderGeometry args={[0.064, 0.048, 0.13, 18]} />
            <meshStandardMaterial color="#1D5C4B" roughness={0.22} metalness={0.08} />
          </mesh>
          <mesh position={[0.062, 0.072, 0]} rotation={[0, 0, Math.PI * 0.5]}>
            <torusGeometry args={[0.026, 0.008, 8, 14, Math.PI]} />
            <meshStandardMaterial color="#1D5C4B" roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.132, 0]}>
            <cylinderGeometry args={[0.064, 0.064, 0.012, 18]} />
            <meshStandardMaterial color="#FAF8F2" roughness={0.15} />
          </mesh>
        </group>
        <SteamWisps origin={[0.14, cupY + 0.05, 0.54]} t={t} count={12} height={0.72} scale={0.14} />
        <ImpactPopBurst origin={[0.14, 0.80, 0.54]} tStart={2.16} t={t} color="#FFE082" scale={0.34} />

        {/* Upgraded v5 Jack Miller (tailored blue jacket + cuffs + thumb hands + matte sculpted hair!) */}
        <Cast3D_v5
          who="jack"
          position={[0, 0, 0]}
          scale={0.98}
          expr={jackExpr}
          gaze={[0.12, -0.04]}
          mouthOpen={mouthFor('jack', t)}
          headTilt={[0, 0.04, t >= 3.40 ? 0.05 : 0]}
          limbs={{
            armL: [[-0.24, 0.28, 0.12], [-0.22, 0.14, 0.18]],
            armR: [[0.24, 0.42, 0.18], [0.18, 0.48, 0.44]],
          }}
        />
      </group>
    </group>
  );
};

export const SetAfter: React.FC<any> = () => null;
