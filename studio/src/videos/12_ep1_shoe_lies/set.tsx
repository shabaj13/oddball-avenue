import React, {useMemo} from 'react';
import * as THREE from 'three';
import {NOINK} from '../../engine/look/ink';
import {WORDS, LINE_BOUNDS} from './timeline';
import {buildDinerTextures, TOON_RAMP} from './PaintedTextures';
import {Cast3D, type CastExpr, type CastWho} from './Cast3D';
import {SculptedSedanShell} from './Car3D';
import {richieCarZ, richieShoeScale, bobbyCarZ, sm} from './stage';

export const AUDIO = {voice: 'oddball_ep1_shoe_lies/voice.wav', bed: 'oddball_ep1_shoe_lies/bed.wav'};

export function useSetData() {
  return useMemo(() => buildDinerTextures(), []);
}

const INK = '#15141A';
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

function mouthFor(who: CastWho, t: number): number {
  const ranges: [number, number][] =
    who === 'richie' ? [LINE_BOUNDS['03_lie1'] as [number, number], LINE_BOUNDS['05_lie2'] as [number, number], LINE_BOUNDS['07_lie3'] as [number, number], LINE_BOUNDS['12_truth'] as [number, number]]
    : who === 'bobby' ? [LINE_BOUNDS['08_bobby'] as [number, number]]
    : who === 'lexi' ? [LINE_BOUNDS['10_lexi'] as [number, number]]
    : [];
  const inLine = ranges.some(([a, b]) => t >= a - 0.04 && t <= b + 0.04);
  if (!inLine) return 0;
  for (const [, s, e] of WORDS) {
    if (t >= s && t <= e) {
      const u = (t - s) / Math.max(0.05, e - s);
      return 0.4 + 0.6 * Math.sin(u * Math.PI);
    }
  }
  return 0.15;
}

const StylizedTree: React.FC<{pos: [number, number, number]}> = ({pos}) => (
  <group position={pos}>
    <mesh position={[0, 1.2, 0]} castShadow><cylinderGeometry args={[0.16, 0.26, 2.4, 10]} /><meshToonMaterial color="#6D4B33" gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[0, 1.2, 0]} scale={[1.12, 1.02, 1.12]}><cylinderGeometry args={[0.16, 0.26, 2.4, 10]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    {[[0, 2.9, 0, 1.15, '#429B44'], [-0.65, 2.45, 0.3, 0.85, '#37873A'], [0.65, 2.55, -0.2, 0.90, '#4BAE4D']].map(([x, y, z, r, c], i) => (
      <group key={i} position={[x as number, y as number, z as number]}>
        <mesh castShadow receiveShadow><dodecahedronGeometry args={[r as number, 1]} /><meshToonMaterial color={c as string} gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={1.06}><dodecahedronGeometry args={[r as number, 1]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      </group>
    ))}
  </group>
);

export const SetBefore: React.FC<{d: ReturnType<typeof useSetData>; f: number; st: any; cam: THREE.Vector3; vel: any; tod: any}> = ({d}) => (
  <group>
    <mesh layers={NOINK}><cylinderGeometry args={[180, 180, 150, 32, 1, true]} /><meshBasicMaterial map={d.sky} side={THREE.BackSide} fog={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[280, 320]} /><meshToonMaterial color="#838C70" gradientMap={TOON_RAMP} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[11.2, 260]} /><meshToonMaterial map={d.road} gradientMap={TOON_RAMP} /></mesh>

    {[-7.6, 7.6].map((sx, i) => (
      <mesh key={i} position={[sx, 0.07, 0]} receiveShadow><boxGeometry args={[4.0, 0.14, 260]} /><meshToonMaterial map={d.sidewalk} gradientMap={TOON_RAMP} /></mesh>
    ))}

    {/* Odd Corner Diner Hero Building (x = -12.8, z = 12.8) */}
    <group position={[-12.8, 4.5, 12.8]}>
      <mesh castShadow receiveShadow><boxGeometry args={[7.2, 9.0, 15.0]} /><meshToonMaterial map={d.dinerWall} gradientMap={TOON_RAMP} /></mesh>
      <mesh scale={[1.015, 1.01, 1.015]}><boxGeometry args={[7.2, 9.0, 15.0]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      {/* Diner Striped Red/White Awning + Sign */}
      <mesh position={[4.1, -0.4, 0]} rotation={[0, 0, -0.25]} castShadow><boxGeometry args={[2.0, 0.25, 12.5]} /><meshToonMaterial color="#E62E2D" gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[3.72, 1.2, 0]} rotation={[0, Math.PI * 0.5, 0]} castShadow><boxGeometry args={[7.5, 1.4, 0.24]} /><meshToonMaterial map={d.dinerSign} gradientMap={TOON_RAMP} /></mesh>
    </group>

    {/* Surrounding Oddball City Blocks + Horizon Skyline */}
    {[
      {x: -13.0, z: -26, w: 7, h: 12, d: 14, map: d.brick},
      {x: -13.0, z: -6, w: 7, h: 15, d: 14, map: d.tanBuilding},
      {x: -13.0, z: 32, w: 8, h: 14, d: 14, map: d.brick},
      {x: 13.0, z: -26, w: 7, h: 14, d: 14, map: d.tanBuilding},
      {x: 13.0, z: -6, w: 7, h: 11, d: 14, map: d.brick},
      {x: 13.0, z: 14, w: 7, h: 13, d: 14, map: d.tanBuilding},
      {x: 13.0, z: 32, w: 8, h: 16, d: 14, map: d.brick},
    ].map((b, i) => (
      <group key={'blk' + i} position={[b.x, b.h / 2, b.z]}>
        <mesh castShadow receiveShadow><boxGeometry args={[b.w, b.h, b.d]} /><meshToonMaterial map={b.map} gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.015, 1.01, 1.015]}><boxGeometry args={[b.w, b.h, b.d]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      </group>
    ))}

    {[[-22, 34, -74, 12, 10, '#6B7E96'], [9, 38, -82, 12, 10, '#637690'], [-1, 44, -96, 14, 11, '#8498B2'], [-18, 32, 74, 12, 10, '#6B7E96'], [10, 38, 82, 12, 10, '#637690']].map(([x, h, z, w, dp, col], i) => (
      <mesh key={'sky' + i} position={[x as number, (h as number) / 2, z as number]}><boxGeometry args={[w as number, h as number, dp as number]} /><meshToonMaterial color={col as string} gradientMap={TOON_RAMP} /></mesh>
    ))}

    <StylizedTree pos={[-6.4, 0.14, 4.0]} />
    <StylizedTree pos={[7.2, 0.14, 5.0]} />
    <StylizedTree pos={[-6.4, 0.14, 23.0]} />
  </group>
);

export const SetAfter: React.FC<{d: ReturnType<typeof useSetData>; f: number; st: any; cam: THREE.Vector3; vel: any; tod: any}> = ({d, f}) => {
  const t = f / 30;
  const rCarZ = richieCarZ(t);
  const bCarZ = bobbyCarZ(t);
  const shoeSc = richieShoeScale(t);
  const inCar = t < 4.95;

  const shadesDrop = t >= 36.75 && t < 42.6 ? sm((t - 36.75) / 0.35) : t >= 42.6 ? Math.max(0, 1 - sm((t - 42.6) / 0.35)) : 0;
  let richieExpr: CastExpr = t >= 35.8 ? (t >= 42.4 && t < 45.8 ? 'smirk' : 'panic') : t >= 22.8 ? 'nervous' : 'smug';
  if (f >= 180 && f <= 183) richieExpr = 'blink';

  const pigArrive = t >= 45.1 ? cl((t - 45.1) / 0.95) : 0;
  const pigYOff = 1.2 * (1 - sm(pigArrive));
  const sprintU = t >= 46.25 ? cl((t - 46.25) / 3.2) : 0;
  const sprintPh = t * 18.0;

  const richieWorldPos: [number, number, number] = inCar
    ? [-3.4 - 0.38, 0.22, rCarZ + 0.10]
    : [-5.95, 0.14 + 0.04 * Math.abs(Math.sin(sprintPh)) * (sprintU > 0 ? 1 : 0), 12.0 + 13.5 * sprintU];
  const richieRotY = inCar ? 0 : sprintU > 0 ? 0.05 : Math.PI * 0.5;

  const knockU = t >= 14.75 ? cl((t - 14.75) / 0.65) : 0;
  const timmyExpr: CastExpr = t >= 14.70 && t < 42.3 ? 'panic' : 'deadpan';

  const ramming = t >= 24.4 && t <= 30.5;
  const smokeT = ramming ? ((t - 24.4) % 0.65) / 0.65 : -1;

  const lexiPoint = t >= 31.5 && t <= 35.5 ? sm(Math.sin(cl((t - 31.5) / 4.0) * Math.PI)) : 0;
  const lexiExpr: CastExpr = f >= 990 && f <= 993 ? 'blink' : t >= 8.9 && t < 31.5 ? 'deadpan' : 'smirk';

  const jackSip = t >= 44.5 && t <= 47.0 ? Math.sin(cl((t - 44.5) / 2.5) * Math.PI) : 0;

  return (
    <group>
      {/* RICHIE'S PURPLE LUXURY COUPE */}
      <group position={[-3.4, 0, rCarZ]}>
        <SculptedSedanShell color="#6A28C6" leatherTex={d.leather} dashTex={d.dash} wheelRot={rCarZ / 0.33} />
      </group>

      {/* BOBBY'S CRIMSON SEDAN RAMMING INTO RICHIE'S 34x LOAFER */}
      <group position={[1.4, 0, bCarZ]} rotation={[0, Math.PI, 0]}>
        <SculptedSedanShell color="#E62E2D" leatherTex={d.leather} dashTex={d.dash} brakeOn={t >= 24.4 && t < 42.1} wheelRot={-bCarZ / 0.33} />
        <Cast3D
          who="bobby"
          position={[-0.38, 0.22, 0.10]}
          scale={0.94}
          sit={true}
          expr={t >= 24.7 && t < 31.5 ? 'rage' : t >= 31.5 && t < 42.1 ? 'nervous' : 'deadpan'}
          mouthOpen={mouthFor('bobby', t)}
          headTilt={[0, t >= 24.7 && t < 31.5 ? -0.35 : 0, 0]}
          limbs={{
            armL: [[-0.22, 0.38, 0.15], [-0.42, 0.56, 0.10]],
            armR: [[0.20, 0.36, 0.18], [0.08, 0.44, 0.34]],
            legL: [[-0.10, -0.02, 0.24], [-0.10, -0.32, 0.30]],
            legR: [[0.10, -0.02, 0.24], [0.10, -0.32, 0.30]],
          }}
        />
        {smokeT >= 0 && (
          <group>
            {[-0.85, 0.85].map((sx, i) => (
              <mesh key={i} position={[sx, 0.35 + smokeT * 0.65, -1.2 - smokeT * 0.5]} scale={0.4 + smokeT * 0.7}>
                <sphereGeometry args={[0.42, 10, 8]} />
                <meshBasicMaterial color="#F7F5EE" transparent opacity={(1 - smokeT) * 0.8} />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* RICHIE RICH */}
      <Cast3D
        who="richie"
        position={richieWorldPos}
        rotation={[0, richieRotY, 0]}
        scale={0.97}
        sit={inCar}
        expr={richieExpr}
        mouthOpen={mouthFor('richie', t)}
        sweat={t >= 35.8}
        shoeScale={inCar ? 1.0 : shoeSc}
        shadesDrop={shadesDrop}
        pigeon={{visible: t >= 45.1 && sprintU < 0.8, wingFlap: t * 22, yOff: pigYOff}}
        headTilt={[0, sprintU > 0 ? 0 : -0.25, 0]}
        limbs={inCar ? {
          armL: [[-0.20, 0.35, 0.18], [-0.12, 0.44, 0.34]],
          armR: [[0.20, 0.35, 0.18], [0.10, 0.44, 0.34]],
          legL: [[-0.10, -0.02, 0.24], [-0.10, -0.32, 0.30]],
          legR: [[0.10, -0.02, 0.24], [0.10, -0.32, 0.30]],
        } : sprintU > 0 ? {
          armL: [[-0.26, 0.36, 0.25 * Math.sin(sprintPh)], [-0.30, 0.52, 0.35 * Math.sin(sprintPh)]],
          armR: [[0.26, 0.36, -0.25 * Math.sin(sprintPh)], [0.30, 0.52, -0.35 * Math.sin(sprintPh)]],
          legL: [[-0.09, -0.22, 0.28 * Math.sin(sprintPh)], [-0.09, -0.46, 0.38 * Math.sin(sprintPh)]],
          legR: [[0.09, -0.22, -0.28 * Math.sin(sprintPh)], [0.09, -0.46, -0.38 * Math.sin(sprintPh)]],
        } : {
          armL: [[-0.24, 0.24, 0.08], [-0.20, 0.06, 0.12]],
          armR: [[0.26, 0.34, 0.16], [0.32, 0.42, 0.26]],
          legL: [[-0.09, -0.26, 0.02], [-0.09, -0.52, 0.02]],
          legR: [[0.09, -0.26, 0.02], [0.09, -0.52, 0.02]],
        }}
      />

      {/* LEXI OUTSIDE ODD CORNER DINER */}
      <Cast3D
        who="lexi"
        position={[-6.2, 0.14, 14.3]}
        rotation={[0, 0.55, 0]}
        scale={0.94}
        expr={lexiExpr}
        mouthOpen={mouthFor('lexi', t)}
        headTilt={[0, -0.35, 0]}
        limbs={{
          armL: [[-0.24, 0.24, 0.06], [-0.20, 0.05, 0.08]],
          armR: [[0.26, 0.28 + 0.18 * lexiPoint, 0.12 + 0.24 * lexiPoint], [0.22, 0.34 + 0.22 * lexiPoint, 0.24 + 0.36 * lexiPoint]],
          legL: [[-0.09, -0.26, 0.02], [-0.09, -0.52, 0.02]],
          legR: [[0.09, -0.26, 0.02], [0.09, -0.52, 0.02]],
        }}
      />

      {/* JACK MILLER WITH COFFEE CUP */}
      <Cast3D
        who="jack"
        position={[-7.05, 0.14, 13.9]}
        rotation={[0, 0.65, 0]}
        scale={0.95}
        expr={t >= 44.5 ? 'smirk' : 'deadpan'}
        coffeeInRight={true}
        limbs={{
          armL: [[-0.22, 0.22, 0.04], [-0.18, 0.03, 0.08]],
          armR: [[0.24, 0.28 + 0.14 * jackSip, 0.16 + 0.08 * jackSip], [0.16, 0.30 + 0.28 * jackSip, 0.24 + 0.06 * jackSip]],
          legL: [[-0.09, -0.26, 0.02], [-0.09, -0.52, 0.02]],
          legR: [[0.09, -0.26, 0.02], [0.09, -0.52, 0.02]],
        }}
      />

      {/* TIMMY & GREEN SCOOTER KNOCKED BY LIE #2 */}
      <Cast3D who="timmy" position={[-5.75, 0.14, 15.8]} rotation={[0, 0.70, 0]} scale={0.86} expr={timmyExpr} />
      <group position={[-5.15 - 0.85 * sm(knockU), 0.14 + 0.35 * Math.sin(knockU * Math.PI), 14.95 + 0.65 * sm(knockU)]} rotation={[0.95 * sm(knockU), 0.4, 1.35 * sm(knockU)]}>
        <mesh position={[0, 0.14, 0]} castShadow><boxGeometry args={[0.16, 0.06, 0.72]} /><meshToonMaterial color="#1FA84F" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.48, 0.30]} castShadow><cylinderGeometry args={[0.025, 0.025, 0.70, 8]} /><meshToonMaterial color="#D6DCE6" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.82, 0.30]} rotation={[0, 0, Math.PI * 0.5]}><cylinderGeometry args={[0.022, 0.022, 0.36, 8]} /><meshToonMaterial color="#181A20" gradientMap={TOON_RAMP} /></mesh>
      </group>
    </group>
  );
};
