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
import {SculptedSedanShell} from '../16_ep5_vines/Car3D';
import {Cast3D} from '../16_ep5_vines/Cast3D';
import {coupeX, mouthFor} from './stage';

export const AUDIO = {
  voice: 'oddball_quality_v4/voice.wav',
  bed: 'oddball_quality_v4/bed.wav',
  amb: 'oddball_quality_v4/amb.wav',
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
    for (let x = 0; x < 256; x += 12) {
      g.fillStyle = isBump ? (x % 24 === 0 ? '#A5A5A5' : '#404040') : x % 24 === 0 ? '#6C4930' : '#422918';
      g.fillRect(x, 0, 6, 256);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 3);
    t.colorSpace = isBump ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    return t;
  };
  return {map: make(false), bump: make(true)};
}

function makeCrosswalkTex(): THREE.CanvasTexture {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#333640';
  g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#F2EFE6';
  for (let y = 32; y < 512; y += 92) {
    g.fillRect(28, y, 456, 54);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function makeSignTex(title: string, sub: string, bg: string, fg: string): THREE.CanvasTexture {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const g = c.getContext('2d')!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 192);
  g.strokeStyle = '#FFD60A';
  g.lineWidth = 8;
  g.strokeRect(8, 8, 496, 176);
  g.fillStyle = fg;
  g.font = 'bold 40px sans-serif';
  g.textAlign = 'center';
  g.fillText(title, 256, 84);
  g.font = 'bold 24px sans-serif';
  g.fillStyle = '#FFD60A';
  g.fillText(sub, 256, 134);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function useSetData() {
  return useMemo(() => {
    const asphalt = pbrAsphalt(5, 3);
    const sidewalk = pbrSidewalk(4, 3);
    const brickRed = pbrBrick(3.2, 2.2, [168, 72, 50]);
    const brickTan = pbrBrick(2.6, 2.2, [186, 146, 108]);
    const wood = pbrWood(2, 1.5, '#965F33');
    const woodDark = pbrWood(2, 2, '#5E381D');
    const foliage = pbrFoliage(2, 2);
    const terrazzo = pbrTerrazzo(4, 4);
    const bark = makeBarkTex();
    const crosswalk = makeCrosswalkTex();
    const cafeSign = makeSignTex('ODDBALL ESPRESSO', 'OPEN • FRESH ROAST', '#1E242E', '#FFFFFF');
    const leather = (() => {
      if (typeof document === 'undefined') return null as any;
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d')!; g.fillStyle = '#3B2820'; g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    const dash = leather;
    return {asphalt, sidewalk, brickRed, brickTan, wood, woodDark, foliage, terrazzo, bark, crosswalk, cafeSign, leather, dash};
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
          bumpScale={0.08}
          roughness={0.85}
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
}> = ({pos, width, height, depth, brick}) => (
  <group position={pos}>
    <mesh position={[0, height * 0.5, 0]} castShadow receiveShadow>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial
        map={brick.map}
        roughnessMap={brick.roughnessMap}
        bumpMap={brick.bumpMap}
        bumpScale={0.04}
        roughness={0.92}
      />
    </mesh>
    {/* Cornice & Base Plinth */}
    <mesh position={[0, height + 0.14, 0.08]} castShadow>
      <boxGeometry args={[width + 0.24, 0.28, depth + 0.18]} />
      <meshStandardMaterial color="#DCD5CA" roughness={0.68} />
    </mesh>
    <mesh position={[0, 0.18, 0.04]} receiveShadow>
      <boxGeometry args={[width + 0.12, 0.36, depth + 0.10]} />
      <meshStandardMaterial color="#7C7771" roughness={0.82} />
    </mesh>
    {/* Glowing Multi-Pane Windows with Timber Shutters */}
    {[-width * 0.26, width * 0.26].map((wx, wi) =>
      [height * 0.36, height * 0.72].map((wy, wj) => (
        <group key={`${wi}_${wj}`} position={[wx, wy, depth * 0.5 + 0.02]}>
          <mesh>
            <boxGeometry args={[0.92, 1.18, 0.06]} />
            <meshStandardMaterial color="#F1EDE4" roughness={0.42} />
          </mesh>
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[0.76, 1.02]} />
            <meshPhysicalMaterial
              color="#3C5878"
              emissive="#FFB96A"
              emissiveIntensity={0.42}
              roughness={0.08}
              metalness={0.1}
              clearcoat={1.0}
            />
          </mesh>
          {[-0.56, 0.56].map((sx, si) => (
            <mesh key={si} position={[sx, 0, 0.035]}>
              <boxGeometry args={[0.20, 1.18, 0.05]} />
              <meshStandardMaterial color="#244032" roughness={0.72} />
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
  const bobbySq = squashCurve(t, 0.22, 0.18, 0.36);
  const bobbyBarSq = squashCurve(t, 6.78, 0.16, 0.30);
  const jackCupSq = squashCurve(t, 4.95, 0.10, 0.24);

  const bobbyBlink = autoBlink(t, 0.3);
  const jackBlink = autoBlink(t, 1.7);

  // Determine active expression per beat + blink override
  const bobbyExprStreet = bobbyBlink ?? (t < 0.45 ? 'panic' : 'rage');
  const jackExprCafe = jackBlink ?? (t > 8.2 ? 'deadpan' : 'smirk');
  const bobbyExprBar = bobbyBlink ?? 'rage';

  // Espresso cup smoothly slides/drops onto bistro counter around 4.72 -> 4.98s
  const cupDrop = sm01(cl01((t - 4.72) / 0.26));
  const cupY = 0.81 + (1 - cupDrop) * 0.18 + (t >= 4.95 && t < 5.18 ? Math.abs(Math.sin((t - 4.95) * 20)) * 0.025 * Math.exp(-(t - 4.95) * 12) : 0);

  return (
    <group>
      {/* ===================== CALIBRATED GOLDEN-HOUR LIGHTING RIG (NO DOUBLE FILL!) ===================== */}
      <hemisphereLight args={['#B9D5FF', '#6B5240', 0.62]} />
      {/* Primary sculpted warm golden key sun casting soft crisp shadows */}
      <directionalLight
        position={[11, 14, 10]}
        intensity={2.45}
        color="#FFE2B8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      {/* Cool sky separation rim light from behind-left */}
      <directionalLight position={[-9, 6, -8]} intensity={0.85} color="#A6C8FF" />

      {/* ===================== ZONE 1 (X = 0): ODDBALL AVENUE CROSSWALK & TOWNHOUSES ===================== */}
      <group position={[0, 0, 0]}>
        {/* Wet/Dry PBR Asphalt Road */}
        <mesh position={[0, 0, 1.55]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[28, 7.2]} />
          <meshStandardMaterial
            map={d.asphalt.map}
            roughnessMap={d.asphalt.roughnessMap}
            bumpMap={d.asphalt.bumpMap}
            bumpScale={0.025}
            roughness={0.88}
            metalness={0.05}
          />
        </mesh>
        {/* Crosswalk Stripes */}
        <mesh position={[0.45, 0.012, 1.05]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[2.1, 3.2]} />
          <meshStandardMaterial map={d.crosswalk} roughness={0.62} />
        </mesh>
        {/* Flagstone Sidewalk + Curb Step */}
        <mesh position={[0, 0.055, -2.55]} receiveShadow>
          <boxGeometry args={[28, 0.11, 4.4]} />
          <meshStandardMaterial
            map={d.sidewalk.map}
            roughnessMap={d.sidewalk.roughnessMap}
            bumpMap={d.sidewalk.bumpMap}
            bumpScale={0.02}
            roughness={0.85}
          />
        </mesh>
        {/* Brick Townhouses */}
        <WindowedHouse pos={[-3.8, 0.11, -5.8]} width={4.6} height={5.2} depth={2.4} brick={d.brickRed} />
        <WindowedHouse pos={[1.2, 0.11, -6.1]} width={4.9} height={5.6} depth={2.5} brick={d.brickTan} />
        <WindowedHouse pos={[6.4, 0.11, -5.8]} width={4.6} height={5.0} depth={2.4} brick={d.brickRed} />

        {/* Oak Canopy Trees & Street Lamp */}
        <PbrOakTree pos={[-1.4, 0.11, -3.5]} s={0.95} bark={d.bark} foliage={d.foliage} />
        <PbrOakTree pos={[4.1, 0.11, -3.7]} s={1.05} bark={d.bark} foliage={d.foliage} />
        <group position={[2.25, 0.11, -1.2]}>
          <mesh position={[0, 1.65, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.075, 3.3, 10]} />
            <meshStandardMaterial color="#1F242B" metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, 3.35, 0]}>
            <sphereGeometry args={[0.16, 12, 10]} />
            <meshStandardMaterial color="#FFF4D6" emissive="#FFCC70" emissiveIntensity={1.6} />
          </mesh>
        </group>

        {/* Sunlit Atmospheric Dust Motes & Diagonal Volumetric Sun Shafts */}
        <DustMotes center={[0.5, 1.2, 0.6]} spread={[5.5, 2.8, 3.6]} count={34} t={t} />
        <SunShafts
          beams={[
            {pos: [-0.8, 2.8, -1.2], rot: [0, 0.25, 0.34], scale: [1.6, 6.2], opacity: 0.13},
            {pos: [2.3, 2.9, -1.8], rot: [0, 0.20, 0.34], scale: [1.8, 6.4], opacity: 0.11},
          ]}
        />

        {/* Richie's Glossy Purple Coupe Skidding onto Bobby's Sneaker */}
        <group position={[cx, 0.0, 0.58]} rotation={[0, Math.PI * 0.5, 0]}>
          <SculptedSedanShell
            color="#7B2FE0"
            leatherTex={d.leather}
            dashTex={d.dash}
            brakeOn={t >= 0.22}
            wheelRot={(cx + 2.45) * 2.2}
          >
            <Cast3D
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
        {/* Tire Skid Smoke Puff + Impact Starburst */}
        <SmokePuffBurst origin={[cx + 1.25, 0.06, 0.86]} tStart={0.14} t={t} dur={1.15} dir={[-0.95, 0.32, 0.35]} count={14} />
        <ImpactPopBurst origin={[cx + 1.98, 0.24, 0.86]} tStart={0.22} t={t} color="#FFD60A" scale={0.74} />

        {/* Bobby Brown reacting right at crosswalk curb */}
        <Cast3D
          who="bobby"
          position={[0.98, 0.05, 0.72]}
          rotation={[0, -0.45, 0]}
          scale={0.94}
          squash={bobbySq}
          expr={bobbyExprStreet}
          sweat={true}
          mouthOpen={mouthFor('bobby', t)}
          headTilt={[0, -0.06, t < 2.95 ? Math.sin(t * 24) * 0.04 : 0]}
          limbs={{
            armL: [[-0.25, 0.42, 0.16], [-0.36, 0.62, 0.30]],
            armR: [[0.24, 0.38, 0.18], [0.10, 0.16, 0.28]],
          }}
        />
      </group>

      {/* ===================== ZONE 2 (X = 40): SUNLIT OUTDOOR ESPRESSO CAFE BAR ===================== */}
      <group position={[40, 0, 0]}>
        <pointLight position={[0.0, 2.55, 0.2]} intensity={3.2} distance={7.5} decay={1.6} color="#FFCF86" />
        {/* Polished Terrazzo Cafe Patio Floor */}
        <mesh position={[0, 0, 0]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[12, 10]} />
          <meshStandardMaterial
            map={d.terrazzo.map}
            roughnessMap={d.terrazzo.roughnessMap}
            bumpMap={d.terrazzo.bumpMap}
            bumpScale={0.015}
            roughness={0.35}
            metalness={0.04}
          />
        </mesh>
        {/* Red Brick Cafe Facade Wall + Warm Illuminated Windows + Overhead Cafe Sign */}
        <WindowedHouse pos={[0, 0, -4.4]} width={10.5} height={5.4} depth={2.2} brick={d.brickRed} />
        <mesh position={[0, 2.38, -3.18]} castShadow>
          <boxGeometry args={[1.82, 0.64, 0.10]} />
          <meshStandardMaterial map={d.cafeSign} roughness={0.35} />
        </mesh>
        {/* Framing Foliage Behind Patio */}
        <PbrOakTree pos={[-2.9, 0, -2.5]} s={0.9} bark={d.bark} foliage={d.foliage} />
        <PbrOakTree pos={[3.1, 0, -2.7]} s={0.95} bark={d.bark} foliage={d.foliage} />

        {/* Satin Varnished Oak Espresso Bar Counter + Marble Bar Top */}
        <group position={[0.32, 0, -0.05]}>
          <mesh position={[0, 0.37, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.95, 0.74, 0.82]} />
            <meshStandardMaterial
              map={d.wood.map}
              roughnessMap={d.wood.roughnessMap}
              bumpMap={d.wood.bumpMap}
              bumpScale={0.02}
              roughness={0.55}
            />
          </mesh>
          <mesh position={[0, 0.77, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.08, 0.065, 0.94]} />
            <meshStandardMaterial
              map={d.terrazzo.map}
              roughnessMap={d.terrazzo.roughnessMap}
              roughness={0.28}
              metalness={0.06}
            />
          </mesh>
          {/* Detailed Brushed Chrome Espresso Machine offset cleanly left of Jack */}
          <group position={[-1.12, 1.02, -0.18]}>
            <mesh castShadow>
              <boxGeometry args={[0.42, 0.44, 0.34]} />
              <meshStandardMaterial color="#CFD8E2" metalness={0.85} roughness={0.20} />
            </mesh>
            {/* Dark Chrome Base Drip Tray */}
            <mesh position={[0, -0.18, 0.16]}>
              <boxGeometry args={[0.40, 0.07, 0.16]} />
              <meshStandardMaterial color="#232832" metalness={0.6} roughness={0.35} />
            </mesh>
            {/* Pressure Gauge & Portafilter Handle */}
            <mesh position={[0.10, 0.10, 0.175]} rotation={[Math.PI * 0.5, 0, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.02, 14]} />
              <meshStandardMaterial color="#F8F5EE" roughness={0.2} />
            </mesh>
            <mesh position={[-0.08, 0.02, 0.22]} rotation={[Math.PI * 0.5, 0, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.18, 8]} />
              <meshStandardMaterial color="#18191E" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.24, 0.04]}>
              <cylinderGeometry args={[0.08, 0.09, 0.05, 12]} />
              <meshStandardMaterial color="#A8B4C2" metalness={0.85} roughness={0.18} />
            </mesh>
          </group>
        </group>

        {/* Warm Brass Hanging Pendant Lamps Over Bar */}
        {[-0.45, 0.95].map((lx, i) => (
          <group key={i} position={[lx, 2.35, -0.05]}>
            <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.015, 0.015, 0.9, 8]} /><meshStandardMaterial color="#1E2128" /></mesh>
            <mesh castShadow><coneGeometry args={[0.24, 0.20, 18, 1, true]} /><meshStandardMaterial color="#C88A3B" metalness={0.75} roughness={0.28} side={THREE.DoubleSide} /></mesh>
            <mesh position={[0, -0.04, 0]}><sphereGeometry args={[0.07, 10, 10]} /><meshStandardMaterial color="#FFF4CE" emissive="#FFCC66" emissiveIntensity={2.0} /></mesh>
          </group>
        ))}

        {/* High-Contrast Emerald Stoneware Espresso Mug + Handle + Rising Steam Wisps */}
        <group position={[0.06, cupY, 0.16]} scale={jackCupSq}>
          <mesh position={[0, 0.065, 0]} castShadow>
            <cylinderGeometry args={[0.066, 0.050, 0.135, 18]} />
            <meshStandardMaterial color="#1D5C4B" roughness={0.22} metalness={0.08} />
          </mesh>
          <mesh position={[0.065, 0.072, 0]} rotation={[0, 0, Math.PI * 0.5]}>
            <torusGeometry args={[0.028, 0.008, 8, 14, Math.PI]} />
            <meshStandardMaterial color="#1D5C4B" roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.133, 0]}>
            <cylinderGeometry args={[0.066, 0.066, 0.012, 18]} />
            <meshStandardMaterial color="#FBF8F1" roughness={0.15} />
          </mesh>
          <mesh position={[0, 0.138, 0]} rotation={[-Math.PI * 0.5, 0, 0]}>
            <circleGeometry args={[0.056, 16]} />
            <meshStandardMaterial color="#351A0A" roughness={0.10} />
          </mesh>
        </group>
        <SteamWisps origin={[0.06, cupY + 0.16, 0.16]} t={t} count={12} height={0.78} scale={0.15} />
        <ImpactPopBurst origin={[0.06, 0.86, 0.18]} tStart={4.95} t={t} color="#FFE082" scale={0.36} />
        <ImpactPopBurst origin={[0.92, 0.86, 0.18]} tStart={6.78} t={t} color="#FF4D4D" scale={0.68} />
        <SmokePuffBurst origin={[0.92, 0.83, 0.22]} tStart={6.78} t={t} dur={0.65} dir={[0, 0.45, 0.2]} count={8} />

        {/* Cafe Dust Motes & Sun Shaft */}
        <DustMotes center={[0.2, 1.35, 0.1]} spread={[3.8, 2.1, 2.6]} count={26} t={t} />
        <SunShafts beams={[{pos: [0.35, 2.6, -0.4], rot: [0, 0.15, 0.26], scale: [1.5, 5.2], opacity: 0.12}]} />

        {/* Jack Miller behind bar */}
        <Cast3D
          who="jack"
          position={[0.0, 0.06, -0.78]}
          rotation={[0, 0.08, 0]}
          scale={0.98}
          expr={jackExprCafe}
          gaze={[0.15, -0.05]}
          mouthOpen={mouthFor('jack', t)}
          headTilt={[0, 0.05, t > 8.2 ? 0.06 : 0]}
          limbs={{
            armL: [[-0.24, 0.28, 0.12], [-0.22, 0.14, 0.18]],
            armR: [[0.24, 0.42, 0.18], [0.16, 0.46, 0.48]],
          }}
        />

        {/* Bobby Brown storming up to right side of bar */}
        <Cast3D
          who="bobby"
          position={[0.95, 0.02, -0.62]}
          rotation={[0, -0.25, 0]}
          scale={0.95}
          squash={bobbyBarSq}
          expr={bobbyExprBar}
          sweat={true}
          mouthOpen={mouthFor('bobby', t)}
          headTilt={[0, -0.08, Math.sin(t * 18) * 0.04]}
          limbs={{
            armL: [[-0.24, 0.42, 0.18], [-0.14, 0.36, 0.42]],
            armR: [[0.24, 0.42, 0.18], [0.14, 0.36, 0.42]],
          }}
        />
      </group>
    </group>
  );
};

export const SetAfter: React.FC<any> = () => null;
