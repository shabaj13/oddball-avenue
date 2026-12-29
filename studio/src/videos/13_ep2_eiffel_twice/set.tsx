import React, {useMemo} from 'react';
import * as THREE from 'three';
import {buildParisTextures, TOON_RAMP} from './PaintedTextures';
import {SculptedSedanShell} from './Car3D';
import {Cast3D, type CastExpr, type LimbPose} from './Cast3D';
import {EiffelTower3D} from './EiffelTower3D';
import {zeroCarZ, zeroPose, mouthFor, sm, cl} from './stage';

export const AUDIO = {
  voice: 'oddball_ep2_history/voice.wav',
  bed: 'oddball_ep2_history/bed.wav',
  duck: 0.26,
  room: 0.0,
};

export function useSetData() {
  return useMemo(() => buildParisTextures(), []);
}

const INK = '#121117';

const StylizedTree: React.FC<{pos: [number, number, number]; s?: number}> = ({pos, s = 1}) => (
  <group position={pos} scale={s}>
    <mesh position={[0, 1.0, 0]} castShadow><cylinderGeometry args={[0.18, 0.24, 2.0, 10]} /><meshToonMaterial color="#7C4D2B" gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[0, 1.0, 0]} scale={[1.15, 1.02, 1.15]}><cylinderGeometry args={[0.18, 0.24, 2.0, 10]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    <group position={[0, 2.65, 0]}>
      <mesh castShadow><sphereGeometry args={[1.08, 16, 14]} /><meshToonMaterial color="#38A84B" gradientMap={TOON_RAMP} /></mesh>
      <mesh scale={1.06}><sphereGeometry args={[1.08, 16, 14]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    </group>
  </group>
);

const StreetLamp3D: React.FC<{pos: [number, number, number]}> = ({pos}) => (
  <group position={pos}>
    <mesh position={[0, 0.16, 0]} castShadow><cylinderGeometry args={[0.16, 0.22, 0.32, 10]} /><meshToonMaterial color="#1F222A" gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[0, 1.8, 0]} castShadow><cylinderGeometry args={[0.06, 0.09, 3.2, 10]} /><meshToonMaterial color="#1F222A" gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[0, 3.55, 0]}><sphereGeometry args={[0.24, 14, 12]} /><meshStandardMaterial color="#FFF6C4" emissive="#FFE58F" emissiveIntensity={0.9} /></mesh>
    <mesh position={[0, 3.55, 0]} scale={1.12}><sphereGeometry args={[0.24, 14, 12]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
  </group>
);

const ParkBench3D: React.FC<{pos: [number, number, number]; rotY?: number}> = ({pos, rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.42, 0]} castShadow><boxGeometry args={[1.65, 0.10, 0.54]} /><meshToonMaterial color="#235737" gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[0, 0.78, -0.22]} rotation={[-0.12, 0, 0]} castShadow><boxGeometry args={[1.65, 0.42, 0.09]} /><meshToonMaterial color="#235737" gradientMap={TOON_RAMP} /></mesh>
    {[-0.68, 0.68].map((lx, i) => (
      <mesh key={i} position={[lx, 0.22, 0]} castShadow><boxGeometry args={[0.10, 0.44, 0.48]} /><meshToonMaterial color="#1A1C22" gradientMap={TOON_RAMP} /></mesh>
    ))}
  </group>
);

const StanchionPost: React.FC<{pos: [number, number, number]}> = ({pos}) => (
  <group position={pos}>
    <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.18, 0.20, 0.08, 14]} /><meshPhysicalMaterial color="#F2B705" roughness={0.25} metalness={0.8} /></mesh>
    <mesh position={[0, 0.48, 0]}><cylinderGeometry args={[0.04, 0.04, 0.88, 12]} /><meshPhysicalMaterial color="#F2B705" roughness={0.25} metalness={0.8} /></mesh>
    <mesh position={[0, 0.94, 0]}><sphereGeometry args={[0.08, 12, 10]} /><meshPhysicalMaterial color="#F2B705" roughness={0.25} metalness={0.8} /></mesh>
  </group>
);

function walkLimbs(phase: number, s = 1): Partial<LimbPose> {
  const sw = Math.sin(phase) * 0.24 * s;
  return {
    armL: [[-0.24, 0.26, 0.08 - sw * 0.6], [-0.22, 0.14, 0.14 - sw]],
    armR: [[0.24, 0.26, 0.08 + sw * 0.6], [0.22, 0.14, 0.14 + sw]],
    legL: [[-0.09, -0.24, sw], [-0.09, -0.50, sw * 1.35]],
    legR: [[0.09, -0.24, -sw], [0.09, -0.50, -sw * 1.35]],
  };
}

export const SetBefore: React.FC<{d: ReturnType<typeof useSetData>; f: number}> = ({d}) => (
  <group>
    <mesh position={[0, 32, -85]}><planeGeometry args={[280, 160]} /><meshBasicMaterial map={d.sky} /></mesh>
    <mesh position={[0, 32, 85]} rotation={[0, Math.PI, 0]}><planeGeometry args={[280, 160]} /><meshBasicMaterial map={d.sky} /></mesh>
    <mesh position={[-85, 32, 0]} rotation={[0, Math.PI * 0.5, 0]}><planeGeometry args={[280, 160]} /><meshBasicMaterial map={d.sky} /></mesh>
    <mesh position={[85, 32, 0]} rotation={[0, -Math.PI * 0.5, 0]}><planeGeometry args={[280, 160]} /><meshBasicMaterial map={d.sky} /></mesh>

    <mesh position={[9.5, 0, 0]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
      <planeGeometry args={[10.0, 220]} /><meshToonMaterial map={d.road} gradientMap={TOON_RAMP} />
    </mesh>

    <mesh position={[-6.0, 0.07, 0]} receiveShadow><boxGeometry args={[21.0, 0.14, 220]} /><meshToonMaterial map={d.plaza} gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[18.5, 0.07, 0]} receiveShadow><boxGeometry args={[8.0, 0.14, 220]} /><meshToonMaterial map={d.plaza} gradientMap={TOON_RAMP} /></mesh>

    <mesh position={[4.54, 0.075, 0]}><boxGeometry args={[0.10, 0.15, 220]} /><meshBasicMaterial color="#1E1D24" /></mesh>
    <mesh position={[14.46, 0.075, 0]}><boxGeometry args={[0.10, 0.15, 220]} /><meshBasicMaterial color="#1E1D24" /></mesh>

    {[
      {x: -18.0, z: -26, w: 6.5, h: 14, d: 18},
      {x: -18.0, z: -4, w: 6.5, h: 14, d: 18},
      {x: -18.0, z: 16, w: 6.5, h: 13, d: 18},
      {x: -18.0, z: 38, w: 6.5, h: 15, d: 18},
      {x: 19.0, z: -26, w: 7.0, h: 14, d: 18},
      {x: 19.0, z: -4, w: 7.0, h: 14, d: 18},
      {x: 19.0, z: 16, w: 7.0, h: 13, d: 18},
      {x: 19.0, z: 38, w: 7.0, h: 15, d: 18},
      {x: 19.0, z: 58, w: 7.0, h: 14, d: 18},
      {x: -11.0, z: -22, w: 12, h: 13, d: 8},
      {x: 0.5, z: -25, w: 11, h: 12, d: 8},
      {x: -16.0, z: -42, w: 14, h: 18, d: 10},
      {x: -2.0, z: -45, w: 14, h: 16, d: 10},
      {x: 12.0, z: -42, w: 12, h: 17, d: 10},
      {x: -10.0, z: 66, w: 14, h: 15, d: 10},
      {x: 3.0, z: 68, w: 11, h: 14, d: 10},
    ].map((b, i) => (
      <group key={'hau' + i} position={[b.x, b.h / 2, b.z]}>
        <mesh castShadow receiveShadow><boxGeometry args={[b.w, b.h, b.d]} /><meshToonMaterial map={d.parisFacade} gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.015, 1.01, 1.015]}><boxGeometry args={[b.w, b.h, b.d]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
        <mesh position={[0, b.h / 2 + 1.1, 0]} castShadow><boxGeometry args={[b.w * 0.94, 2.2, b.d * 0.94]} /><meshToonMaterial color="#3A4558" gradientMap={TOON_RAMP} /></mesh>
      </group>
    ))}

    <mesh position={[-5.2, 0.55, -2.5]} castShadow receiveShadow><boxGeometry args={[18.0, 0.85, 0.9]} /><meshToonMaterial color="#2E7D3B" gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[-5.2, 0.55, -2.5]} scale={[1.01, 1.05, 1.05]}><boxGeometry args={[18.0, 0.85, 0.9]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>

    {/* PARIS GIFT SHOP Kiosk ([2.2, 1.65, 11.4]) */}
    <group position={[2.2, 1.65, 11.4]}>
      <mesh castShadow receiveShadow><boxGeometry args={[3.6, 3.0, 2.2]} /><meshToonMaterial map={d.giftShopWall} gradientMap={TOON_RAMP} /></mesh>
      <mesh scale={[1.02, 1.02, 1.02]}><boxGeometry args={[3.6, 3.0, 2.2]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      <mesh position={[0, 1.15, 1.14]}><boxGeometry args={[3.4, 0.72, 0.16]} /><meshToonMaterial map={d.giftShopSign} gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[0, 0.58, 1.38]} rotation={[-0.25, 0, 0]} castShadow><boxGeometry args={[3.6, 0.20, 1.1]} /><meshToonMaterial map={d.awningStripe} gradientMap={TOON_RAMP} /></mesh>
      <group position={[-0.95, -1.51, 1.55]}>
        <mesh position={[0, 0.72, 0]} castShadow><cylinderGeometry args={[0.08, 0.10, 1.45, 12]} /><meshPhysicalMaterial color="#2B303A" roughness={0.35} metalness={0.65} /></mesh>
        <mesh position={[0, 1.46, 0]}><sphereGeometry args={[0.12, 12, 10]} /><meshPhysicalMaterial color="#F2B705" roughness={0.25} metalness={0.85} /></mesh>
      </group>
    </group>

    <StanchionPost pos={[-9.2, 0.14, 13.6]} />
    <StanchionPost pos={[-7.6, 0.14, 13.6]} />
    <StanchionPost pos={[-2.6, 0.14, 13.6]} />
    <StanchionPost pos={[-0.8, 0.14, 13.6]} />
    <mesh position={[-8.4, 0.85, 13.6]} rotation={[0, 0, Math.PI * 0.5]}><cylinderGeometry args={[0.035, 0.035, 1.6, 10]} /><meshToonMaterial color="#C81D25" gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[-1.7, 0.85, 13.6]} rotation={[0, 0, Math.PI * 0.5]}><cylinderGeometry args={[0.035, 0.035, 1.8, 10]} /><meshToonMaterial color="#C81D25" gradientMap={TOON_RAMP} /></mesh>

    <StreetLamp3D pos={[3.8, 0.14, 4.5]} />
    <StreetLamp3D pos={[3.8, 0.14, 18.0]} />
    <StreetLamp3D pos={[3.8, 0.14, 31.5]} />
    <StreetLamp3D pos={[-11.8, 0.14, 11.0]} />
    <StreetLamp3D pos={[-11.8, 0.14, 24.5]} />
    <StreetLamp3D pos={[15.2, 0.14, 14.0]} />
    <StreetLamp3D pos={[15.2, 0.14, 29.0]} />

    <ParkBench3D pos={[-11.6, 0.14, 18.5]} rotY={Math.PI * 0.5} />
    <ParkBench3D pos={[2.2, 0.14, 18.5]} rotY={-Math.PI * 0.5} />

    <StylizedTree pos={[-12.2, 0.14, 4.0]} s={1.15} />
    <StylizedTree pos={[-1.6, 0.14, 3.5]} s={1.15} />
    <StylizedTree pos={[-12.2, 0.14, 22.0]} s={1.0} />
    <StylizedTree pos={[16.2, 0.14, 8.0]} s={1.1} />
    <StylizedTree pos={[16.2, 0.14, 24.0]} s={1.05} />
  </group>
);

export const SetAfter: React.FC<{d: ReturnType<typeof useSetData>; f: number; st: any; cam: THREE.Vector3; vel: any; tod: any}> = ({d, f}) => {
  const t = f / 30;
  const carZ = zeroCarZ(t);
  const {x: zeroX, y: zeroY, z: zeroZ, inCar, walkingWest, walkingEast} = zeroPose(t);

  const showSold1 = t >= 15.18;
  const showSold2 = t >= 27.25;

  const zeroRotY = inCar ? 0
    : walkingWest ? -Math.PI * 0.45
    : walkingEast ? Math.PI * 0.45
    : t >= 19.60 ? 0.35 : -0.35;

  const zeroExpr: CastExpr = (f >= 270 && f <= 273) ? 'blink' : 'smirk';

  // Richie shifts from West leg [-7.3, 14.6] to Gift Shop post [1.25, 13.05] during 23.8..26.5s behind Zero/Bobby pitch
  const toShopU = t >= 23.8 ? sm((t - 23.8) / 2.6) : 0;
  const richiePos: [number, number, number] = [-7.3 + 8.55 * toShopU, 0.14, 14.6 - 1.55 * toShopU];
  const richieRotY = t >= 26.8 ? -0.45 : 0.45;
  const richieExpr: CastExpr = t >= 26.8 ? 'panic' : t >= 16.8 ? 'dazed' : 'smug';

  // Clean zero-overlap props synced to new v3 timings
  const richieHasCash = t < 16.40;
  const zeroHasClipboard = t < 16.05 || (t >= 23.15 && t < 26.55);
  const zeroCaseR = !inCar && t >= 16.35;
  const zeroCaseL = !inCar && t >= 26.85;
  const bobbyHasCash = t < 26.95;

  const bills = t >= 31.55 ? [0, 1, 2, 3, 4, 5].map((bi) => {
    const dt = (t - 31.55 - bi * 0.24);
    if (dt < 0) return null;
    return {
      x: 7.4 - 0.6 - Math.sin(dt * 4 + bi) * 0.9 - dt * 0.4,
      y: 1.35 + Math.abs(Math.sin(dt * 3 + bi)) * 1.15 - dt * 0.15,
      z: carZ - 0.4 - dt * 2.2,
      rz: dt * 5 + bi,
      rx: dt * 3,
    };
  }) : [];

  return (
    <group>
      <EiffelTower3D
        position={[-5.0, 0.14, 10.5]}
        forSaleTex={d.forSaleTag}
        soldTex={d.soldTag}
        showSold1={showSold1}
        showSold2={showSold2}
      />

      <group position={[7.4, 0, carZ]}>
        <SculptedSedanShell color="#18191C" leatherTex={d.leather} dashTex={d.dash} wheelRot={carZ / 0.33} />
      </group>

      <Cast3D
        who="mr_zero"
        position={[zeroX, zeroY, zeroZ]}
        rotation={[0, zeroRotY, 0]}
        scale={1.04}
        sit={inCar}
        expr={zeroExpr}
        mouthOpen={mouthFor('mr_zero', t)}
        clipboardInLeft={zeroHasClipboard}
        cashCaseInRight={zeroCaseR}
        cashCaseInLeft={zeroCaseL}
        limbs={inCar ? {
          armL: [[-0.20, 0.35, 0.18], [-0.12, 0.44, 0.34]],
          armR: [[0.20, 0.35, 0.18], [0.10, 0.44, 0.34]],
        } : (walkingWest || walkingEast) ? walkLimbs(t * 14.0) : {
          armL: [[-0.26, 0.28, 0.12], [-0.22, 0.16, 0.24]],
          armR: [[0.26, 0.32, 0.14], [0.34, 0.42 + (t >= 8.1 && t <= 12.2 ? 0.12 : 0), 0.26]],
        }}
      />

      <Cast3D
        who="richie"
        position={richiePos}
        rotation={[0, richieRotY, 0]}
        scale={0.97}
        expr={richieExpr}
        mouthOpen={mouthFor('richie', t)}
        shadesDrop={t >= 26.8 ? 0.85 : 0}
        cashCaseInRight={richieHasCash}
        chainWrap={t >= 26.6}
        limbs={t >= 26.6 ? {
          armL: [[-0.24, 0.30, 0.18], [-0.12, 0.34, 0.38]],
          armR: [[0.24, 0.30, 0.18], [0.12, 0.34, 0.38]],
        } : {
          armL: [[-0.24, 0.24, 0.08], [-0.20, 0.08, 0.12]],
          armR: [[0.25, 0.28, 0.12], [0.22, 0.22 + (t >= 12.5 && t <= 16.0 ? 0.14 : 0), 0.28]],
        }}
      />

      <Cast3D
        who="bobby"
        position={[-1.25, 0.14, 14.9]}
        rotation={[0, -0.35, 0]}
        scale={0.96}
        expr={t >= 27.3 ? 'rage' : t >= 26.0 ? 'nervous' : 'deadpan'}
        mouthOpen={mouthFor('bobby', t)}
        cashCaseInLeft={bobbyHasCash}
        limbs={t >= 27.3 ? {
          armL: [[-0.26, 0.42, 0.18], [-0.34, 0.62, 0.26]],
          armR: [[0.26, 0.42, 0.18], [0.24, 0.48, 0.36]],
        } : {
          armL: [[-0.24, 0.24, 0.08], [-0.20, 0.06, 0.12]],
          armR: [[0.24, 0.24, 0.08], [0.20, 0.06, 0.12]],
        }}
      />

      <Cast3D
        who="lexi"
        position={[-9.5, 0.14, 16.2]}
        rotation={[0, 0.55, 0]}
        scale={0.94}
        expr={t >= 20.2 ? 'smirk' : 'deadpan'}
        mouthOpen={mouthFor('lexi', t)}
        headTilt={[0, -0.25, 0]}
        limbs={t >= 20.2 && t < 23.4 ? {
          armL: [[-0.24, 0.24, 0.06], [-0.20, 0.05, 0.08]],
          armR: [[0.26, 0.38, 0.22], [0.36, 0.48, 0.38]],
        } : undefined}
      />
      <Cast3D
        who="jack"
        position={[-10.45, 0.14, 15.8]}
        rotation={[0, 0.65, 0]}
        scale={0.95}
        expr="deadpan"
        coffeeInRight={true}
        limbs={{
          armL: [[-0.22, 0.22, 0.04], [-0.18, 0.03, 0.08]],
          armR: [[0.24, 0.28, 0.16], [0.16, 0.34, 0.24]],
        }}
      />

      {bills.map((b, bi) => b && (
        <mesh key={'bill' + bi} position={[b.x, b.y, b.z]} rotation={[b.rx, 0.4, b.rz]}>
          <planeGeometry args={[0.38, 0.19]} />
          <meshBasicMaterial map={d.cashBill} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};
