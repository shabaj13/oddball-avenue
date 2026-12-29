import React, {useMemo} from 'react';
import * as THREE from 'three';
import {NOINK} from '../../engine/look/ink';
import {buildPaintedTextures, TOON_RAMP} from './PaintedTextures';
import {Stickman3D, type RefExpr} from './Stickman3D';
import {SculptedSedanShell, SculptedHatchback} from './Car3D';
import {carZAt, carPitchAt, mintCarAt, jackPosAt, sm} from './stage';

export const AUDIO = {voice: 'oddball_ref_demo/voice.wav', bed: 'oddball_ref_demo/bed.wav'};

export function useSetData() {
  return useMemo(() => buildPaintedTextures(), []);
}

const INK = '#15141A';
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

const StylizedTree: React.FC<{pos: [number, number, number]}> = ({pos}) => (
  <group position={pos}>
    <mesh position={[0, 1.2, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.26, 2.4, 10]} />
      <meshToonMaterial color="#6D4B33" gradientMap={TOON_RAMP} />
    </mesh>
    <mesh position={[0, 1.2, 0]} scale={[1.12, 1.02, 1.12]}>
      <cylinderGeometry args={[0.16, 0.26, 2.4, 10]} />
      <meshBasicMaterial color={INK} side={THREE.BackSide} />
    </mesh>
    {[
      [0, 2.9, 0, 1.15, '#429B44'],
      [-0.65, 2.45, 0.3, 0.85, '#37873A'],
      [0.65, 2.55, -0.2, 0.90, '#4BAE4D'],
      [0.15, 3.55, 0.1, 0.78, '#5BC258'],
    ].map(([x, y, z, r, c], i) => (
      <group key={i} position={[x as number, y as number, z as number]}>
        <mesh castShadow receiveShadow>
          <dodecahedronGeometry args={[r as number, 1]} />
          <meshToonMaterial color={c as string} gradientMap={TOON_RAMP} />
        </mesh>
        <mesh scale={1.06}>
          <dodecahedronGeometry args={[r as number, 1]} />
          <meshBasicMaterial color={INK} side={THREE.BackSide} />
        </mesh>
      </group>
    ))}
  </group>
);

const CloudCluster: React.FC<{pos: [number, number, number]; sc?: number}> = ({pos, sc = 1}) => (
  <group position={pos} scale={sc}>
    {[[0, 0, 0, 2.6], [-2.0, -0.4, 0.3, 1.9], [2.1, -0.35, -0.2, 2.0], [0.8, 0.65, 0.1, 1.7]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} layers={NOINK}>
        <sphereGeometry args={[r, 14, 12]} />
        <meshLambertMaterial color="#F7F9FC" emissive="#DCE5F2" emissiveIntensity={0.35} />
      </mesh>
    ))}
  </group>
);

export const SetBefore: React.FC<{d: ReturnType<typeof useSetData>; f: number; st: any; cam: THREE.Vector3; vel: any; tod: any}> = ({d, f}) => {
  const t = f / 30;
  const zeroFlash = t >= 5.42;

  return (
    <group>
      {/* Sky cylinder gradient (NOINK) */}
      <mesh layers={NOINK}>
        <cylinderGeometry args={[180, 180, 150, 32, 1, true]} />
        <meshBasicMaterial map={d.sky} side={THREE.BackSide} fog={false} />
      </mesh>
      <CloudCluster pos={[-18, 28, 62]} sc={1.5} />
      <CloudCluster pos={[14, 34, 78]} sc={1.8} />
      <CloudCluster pos={[-4, 24, -45]} sc={1.3} />

      {/* Ground base extending past horizon in BOTH +Z and -Z */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -10]} receiveShadow>
        <planeGeometry args={[280, 320]} />
        <meshToonMaterial color="#838C70" gradientMap={TOON_RAMP} />
      </mesh>

      {/* Painted Road Asphalt extending past horizon in BOTH +Z and -Z */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} receiveShadow>
        <planeGeometry args={[11.2, 260]} />
        <meshToonMaterial map={d.road} gradientMap={TOON_RAMP} />
      </mesh>

      {/* Painted White Crosswalk Bars */}
      {[-4.0, -2.6, -1.2, 0.2, 1.6, 3.0, 4.4].map((x, idx) => (
        <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.008, 12.15]} receiveShadow>
          <planeGeometry args={[0.78, 1.9]} />
          <meshToonMaterial color="#F2EFE8" gradientMap={TOON_RAMP} />
        </mesh>
      ))}

      {/* Left & Right Painted Sidewalks */}
      {[-7.6, 7.6].map((sx, i) => (
        <group key={i}>
          <mesh position={[sx, 0.07, -10]} receiveShadow>
            <boxGeometry args={[4.0, 0.14, 260]} />
            <meshToonMaterial map={d.sidewalk} gradientMap={TOON_RAMP} />
          </mesh>
          <mesh position={[sx > 0 ? 5.58 : -5.58, 0.075, 12.15]} receiveShadow>
            <boxGeometry args={[0.24, 0.15, 4.2]} />
            <meshToonMaterial color="#EAB924" gradientMap={TOON_RAMP} />
          </mesh>
        </group>
      ))}

      {/* Left & Right Street Storefront Blocks (all the way down -Z behind crane shot too!) */}
      {[
        {x: -13.0, z: -48, w: 8, h: 16, d: 14, map: d.brick},
        {x: -13.0, z: -32, w: 8, h: 13, d: 14, map: d.tealBuilding},
        {x: -13.0, z: -16, w: 7, h: 12, d: 14, map: d.brick},
        {x: -13.0, z: 0, w: 7, h: 15, d: 16, map: d.tanBuilding},
        {x: -13.0, z: 16, w: 7, h: 11, d: 14, map: d.tealBuilding},
        {x: -13.0, z: 32, w: 8, h: 18, d: 14, map: d.brick},
        {x: 13.0, z: -48, w: 8, h: 15, d: 14, map: d.tanBuilding},
        {x: 13.0, z: -32, w: 8, h: 14, d: 14, map: d.brick},
        {x: 13.0, z: -16, w: 7, h: 14, d: 14, map: d.tanBuilding},
        {x: 13.0, z: 0, w: 7, h: 11, d: 14, map: d.brick},
        {x: 13.0, z: 15, w: 7, h: 13, d: 14, map: d.tealBuilding},
        {x: 13.0, z: 31, w: 8, h: 16, d: 14, map: d.tanBuilding},
      ].map((b, i) => (
        <group key={'blk' + i} position={[b.x, b.h / 2, b.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshToonMaterial map={b.map} gradientMap={TOON_RAMP} />
          </mesh>
          <mesh scale={[1.015, 1.01, 1.015]}>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshBasicMaterial color={INK} side={THREE.BackSide} />
          </mesh>
        </group>
      ))}

      {/* Distant Oddball City Skyline Towers in BOTH -Z (crane reveal view) AND +Z (windshield view) */}
      {[
        [-22, 34, -74, 12, 10, '#6B7E96'],
        [-9, 28, -86, 10, 10, '#798CA6'],
        [9, 38, -82, 12, 10, '#637690'],
        [23, 30, -72, 11, 10, '#7285A0'],
        [-1, 44, -98, 14, 11, '#8498B2'],
        [-22, 34, 72, 11, 10, '#6B7E96'],
        [8, 38, 82, 12, 10, '#637690'],
        [-1, 44, 98, 14, 11, '#8498B2'],
      ].map(([x, h, z, w, dp, col], i) => (
        <mesh key={'sky' + i} position={[x as number, (h as number) / 2, z as number]}>
          <boxGeometry args={[w as number, h as number, dp as number]} />
          <meshToonMaterial color={col as string} gradientMap={TOON_RAMP} />
        </mesh>
      ))}

      {/* Overhead Highway / Avenue Sign Gantry visible through windshield in cabin shot */}
      <group position={[0, 0, 24.0]}>
        <mesh position={[-5.9, 3.2, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 6.4, 10]} />
          <meshToonMaterial color="#505864" gradientMap={TOON_RAMP} />
        </mesh>
        <mesh position={[5.9, 3.2, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 6.4, 10]} />
          <meshToonMaterial color="#505864" gradientMap={TOON_RAMP} />
        </mesh>
        <mesh position={[0, 6.1, 0]}>
          <boxGeometry args={[12.2, 0.22, 0.22]} />
          <meshToonMaterial color="#505864" gradientMap={TOON_RAMP} />
        </mesh>
        <mesh position={[-1.6, 5.4, -0.16]} rotation={[0, Math.PI, 0]}>
          <boxGeometry args={[4.8, 1.8, 0.16]} />
          <meshBasicMaterial map={d.gantry} />
        </mesh>
      </group>

      {/* ODD GOODS Yellow Marquee */}
      <group position={[9.45, 3.6, 14.5]} rotation={[0, -Math.PI * 0.5, 0]}>
        <mesh castShadow>
          <boxGeometry args={[4.4, 1.15, 0.25]} />
          <meshToonMaterial map={d.oddGoods} gradientMap={TOON_RAMP} />
        </mesh>
        <mesh scale={[1.03, 1.06, 1.15]}>
          <boxGeometry args={[4.4, 1.15, 0.25]} />
          <meshBasicMaterial color={INK} side={THREE.BackSide} />
        </mesh>
      </group>

      {/* Mechanical "DAYS SINCE LAST CRASH" Sign Tower */}
      <group position={[4.55, 0.14, 14.3]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 1.5, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.11, 3.0, 10]} />
          <meshToonMaterial color="#323640" gradientMap={TOON_RAMP} />
        </mesh>
        <mesh position={[0, 3.15, 0]} castShadow>
          <boxGeometry args={[2.1, 1.05, 0.18]} />
          <meshToonMaterial map={zeroFlash ? d.signZero : d.signOne} gradientMap={TOON_RAMP} />
        </mesh>
        <mesh position={[0, 3.15, 0]} scale={[1.03, 1.05, 1.2]}>
          <boxGeometry args={[2.1, 1.05, 0.18]} />
          <meshBasicMaterial color={INK} side={THREE.BackSide} />
        </mesh>
      </group>

      {/* Hydrant & Stylized Trees */}
      <group position={[-6.05, 0.14, 13.3]}>
        <mesh position={[0, 0.36, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 0.72, 12]} />
          <meshToonMaterial color="#D92B2B" gradientMap={TOON_RAMP} />
        </mesh>
        <mesh position={[0, 0.74, 0]} castShadow>
          <sphereGeometry args={[0.15, 12, 10]} />
          <meshToonMaterial color="#D92B2B" gradientMap={TOON_RAMP} />
        </mesh>
      </group>
      <StylizedTree pos={[-7.3, 0.14, 6.2]} />
      <StylizedTree pos={[7.4, 0.14, 5.0]} />
      <StylizedTree pos={[-7.4, 0.14, 22.0]} />

      {/* Parked Sculpted Yellow Taxi on right lane */}
      <SculptedHatchback color="#F2B705" pos={[2.8, 0, 21.5]} ry={Math.PI} wheelRot={0} />
    </group>
  );
};

export const SetAfter: React.FC<{d: ReturnType<typeof useSetData>; f: number; st: any; cam: THREE.Vector3; vel: any; tod: any}> = ({d, f}) => {
  const t = f / 30;
  const cz = carZAt(t);
  const cpitch = carPitchAt(t);
  const wheelRot = cz / 0.33;
  const mint = mintCarAt(t);
  const jp = jackPosAt(t);

  // ---- Bobby Expression, Blink, Gaze, Anticipation & Squash-and-Stretch ----
  let bobbyExpr: RefExpr = 'nervous';
  if (f >= 54 && f <= 57) bobbyExpr = f === 54 ? 'halfblink' : 'blink';
  else if (t >= 4.85 && t < 8.15) bobbyExpr = 'panic';
  else if (t >= 8.15) bobbyExpr = 'dazed';

  const bobbyGaze: [number, number] =
    t < 2.2 ? [-0.15, 0.65] : t < 4.5 ? [0.15, 0.25] : [0, 0];

  // Anticipation wind-up (4.65 -> 4.92) + slam forward (4.92 -> 5.42)
  const windUp = t >= 4.65 && t < 4.92 ? -0.35 * Math.sin(cl((t - 4.65) / 0.27) * Math.PI) : 0;
  const tapU = t >= 4.92 && t <= 5.55 ? Math.sin(cl((t - 4.92) / 0.50) * Math.PI) : windUp;

  const launchU = t >= 8.12 ? sm(cl((t - 8.12) / 0.48)) : 0;
  const inertiaLean = t >= 5.40 && t < 8.12 ? 0.38 * Math.exp(-(t - 5.40) * 1.4) : 0;
  const slamSquash = t >= 5.40 && t < 5.75 ? Math.exp(-(t - 5.40) * 8) * Math.sin((t - 5.40) * 24) * 0.08 : 0;

  const bobbyLocalPos: [number, number, number] = [
    -0.38,
    0.20 + 0.24 * Math.sin(launchU * Math.PI) + 0.50 * launchU,
    0.10 + 1.56 * launchU,
  ];
  const bobbyTorsoTilt: [number, number, number] = [
    0.05 + inertiaLean + 1.38 * launchU,
    0,
    0,
  ];
  const bobbyHeadTilt: [number, number, number] = [
    t < 3.6 ? 0.12 + 0.03 * Math.sin(t * 15) : -0.35 * launchU,
    t < 3.6 ? 0.20 : 0,
    0.05 * Math.sin(t * 7.0) * (1 - launchU),
  ];

  const slamDt = t - 5.40;
  const smokeK = slamDt >= 0 && slamDt < 1.15 ? slamDt / 1.15 : -1;
  const buttonPulse = 0.65 + 0.35 * Math.sin(t * 14);
  const cracked = t >= 8.36;

  // ---- Jack Walk Squash, Contrapposto, Blink & Anticipation Coffee Sip ----
  const walking = t >= 3.55 && t <= 5.20;
  const walkPh = t * 11.5;
  const walkSq = walking ? 0.04 * Math.abs(Math.sin(walkPh)) : 0;
  let jackExpr: RefExpr = t >= 7.55 ? 'smirk' : 'deadpan';
  if (f >= 222 && f <= 225) jackExpr = f === 222 ? 'halfblink' : 'blink';
  const jackFaceRotY = t < 5.20 ? 0.95 : -0.32;
  const sipAntic = t >= 8.45 && t < 8.75 ? -0.18 * Math.sin(cl((t - 8.45) / 0.30) * Math.PI) : 0;
  const sipU = t >= 8.75 ? Math.sin(cl((t - 8.75) / 0.95) * Math.PI) : sipAntic;

  const jackLimbs = walking ? {
    armL: [[-0.24, 0.24, 0.16 * Math.sin(walkPh)], [-0.22, 0.04, 0.24 * Math.sin(walkPh)]] as [[number, number, number], [number, number, number]],
    armR: [[0.24, 0.26, 0.14], [0.22, 0.22, 0.26]] as [[number, number, number], [number, number, number]],
    legL: [[-0.09, -0.25, 0.20 * Math.sin(walkPh)], [-0.09, -0.52, 0.30 * Math.sin(walkPh)]] as [[number, number, number], [number, number, number]],
    legR: [[0.09, -0.25, -0.20 * Math.sin(walkPh)], [0.09, -0.52, -0.30 * Math.sin(walkPh)]] as [[number, number, number], [number, number, number]],
  } : {
    armL: [[-0.22, 0.22, 0.05], [-0.18, 0.03, 0.08]] as [[number, number, number], [number, number, number]],
    armR: [[0.24, 0.28 + 0.14 * sipU, 0.16 + 0.08 * sipU], [0.16, 0.30 + 0.28 * sipU, 0.24 + 0.06 * sipU]] as [[number, number, number], [number, number, number]],
    legL: [[-0.09, -0.26, 0.02], [-0.09, -0.52, 0.02]] as [[number, number, number], [number, number, number]],
    legR: [[0.09, -0.26, 0.02], [0.09, -0.52, 0.02]] as [[number, number, number], [number, number, number]],
  };

  return (
    <group>
      {/* HERO SCULPTED CRIMSON SEDAN + CABIN + BOBBY BROWN */}
      <group position={[-1.6, 0, cz]} rotation={[cpitch, 0, 0]} scale={[1 + slamSquash, 1 - slamSquash * 1.2, 1 + slamSquash * 0.5]}>
        <SculptedSedanShell
          color="#A8182E"
          leatherTex={d.leather}
          dashTex={d.dash}
          glassCrackTex={d.glassCrack}
          brakeOn={t >= 5.38}
          cracked={cracked}
          wheelRot={wheelRot}
          buttonPulse={buttonPulse}
        />

        <Stickman3D
          who="bobby"
          position={bobbyLocalPos}
          scale={0.94}
          sit={t < 8.15}
          expr={bobbyExpr}
          gaze={bobbyGaze}
          mouthOpen={t >= 4.85 ? 0.85 : 0}
          sweat={t < 8.15}
          headTilt={bobbyHeadTilt}
          torsoTilt={bobbyTorsoTilt}
          squash={[1 + slamSquash, 1 - slamSquash, 1]}
          limbs={t < 8.15 ? {
            armL: [[-0.20, 0.35, 0.18], [-0.14, 0.44, 0.34]],
            armR: [[0.20, 0.36 + 0.08 * tapU, 0.18 + 0.12 * tapU], [0.04 * (1 - Math.max(0, tapU)), 0.44 + 0.04 * tapU, 0.36 + 0.06 * tapU]],
            legL: [[-0.10, -0.02, 0.24], [-0.10, -0.32, 0.30]],
            legR: [[0.10, -0.02, 0.24], [0.10, -0.32, 0.30]],
          } : {
            armL: [[-0.28, 0.34, 0.18], [-0.36, 0.20, 0.42]],
            armR: [[0.28, 0.34, 0.18], [0.36, 0.20, 0.42]],
            legL: [[-0.12, -0.14, -0.24], [-0.14, -0.28, -0.44]],
            legR: [[0.12, -0.12, -0.26], [0.14, -0.24, -0.46]],
          }}
        />

        {/* Cartoon Tire Skid Marks & Smoke Puffs on Dead-Stop */}
        {smokeK >= 0 && (
          <group>
            {[-0.86, 0.86].map((tx, i) => (
              <mesh key={'sk' + i} rotation={[-Math.PI / 2, 0, 0]} position={[tx, 0.012, 0.4]}>
                <planeGeometry args={[0.22, 2.2]} />
                <meshBasicMaterial color="#181920" transparent opacity={0.78} />
              </mesh>
            ))}
            {[[-1.08, 0.38, 1.45], [1.08, 0.38, 1.45], [-0.95, 0.55, 1.95], [0.95, 0.55, 1.95]].map(([x, y, z], i) => (
              <mesh key={i} position={[x * (1 + smokeK * 0.7), y + smokeK * 0.7, z + smokeK * 0.35]} scale={(0.45 + smokeK * 0.9) * (1 - smokeK * 0.45)}>
                <sphereGeometry args={[0.42, 10, 8]} />
                <meshBasicMaterial color="#F7F5EE" transparent opacity={(1 - smokeK) * 0.88} />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* SCULPTED MINT TEAL HATCHBACK BEHIND BOBBY */}
      <SculptedHatchback color="#119E95" pos={[mint.x, 0, mint.z]} ry={mint.ry} wheelRot={mint.z / 0.33} />

      {/* JACK MILLER AT CROSSWALK (Walk Squash, Contrapposto, Blink, Smirk & Anticipation Coffee Sip) */}
      <Stickman3D
        who="jack"
        position={[jp[0], jp[1] + 0.02 * walkSq, jp[2]]}
        rotation={[0, jackFaceRotY, 0]}
        scale={0.96}
        squash={[1 - walkSq * 0.5, 1 + walkSq, 1]}
        expr={jackExpr}
        gaze={[0.15, 0]}
        coffeeInRight={true}
        limbs={jackLimbs}
        torsoTilt={[t >= 7.55 ? -0.05 : 0, 0, t >= 7.55 ? -0.04 : 0]}
        headTilt={[0.04 * sipU, 0, -0.05 + 0.04 * Math.max(0, sipU)]}
      />
    </group>
  );
};
