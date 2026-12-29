import React, {useMemo} from 'react';
import * as THREE from 'three';
import {buildTitanicTextures, TOON_RAMP} from './PaintedTextures';
import {TitanicShip3D} from './TitanicShip3D';
import {SculptedSedanShell} from './Car3D';
import {Cast3D} from './Cast3D';
import {shipZ, shipTilt, mouthFor, sm, cl} from './stage';

export const AUDIO = {
  voice: 'oddball_ep3_titanic/voice.wav',
  bed: 'oddball_ep3_titanic/bed.wav',
  duck: 0.26,
  room: 0.0,
};

export function useSetData() {
  return useMemo(() => buildTitanicTextures(), []);
}

const INK = '#121118';

const Iceberg3D: React.FC<{pos: [number, number, number]; s?: number}> = ({pos, s = 1}) => (
  <group position={pos} scale={s}>
    {/* Multi-peak sculpted crystalline glacier */}
    <mesh position={[0, 4.8, 0]} castShadow receiveShadow>
      <coneGeometry args={[5.4, 12.2, 6]} />
      <meshToonMaterial color="#B8EEFF" gradientMap={TOON_RAMP} />
    </mesh>
    <mesh position={[0, 4.8, 0]} scale={[1.03, 1.02, 1.03]}>
      <coneGeometry args={[5.4, 12.2, 6]} />
      <meshBasicMaterial color={INK} side={THREE.BackSide} />
    </mesh>
    <mesh position={[-3.0, 3.0, 1.4]} rotation={[0.18, 0.4, 0.25]} castShadow>
      <coneGeometry args={[3.2, 7.6, 5]} />
      <meshToonMaterial color="#83D6F5" gradientMap={TOON_RAMP} />
    </mesh>
    <mesh position={[3.0, 2.5, -1.0]} rotation={[-0.15, -0.3, -0.22]} castShadow>
      <coneGeometry args={[3.0, 6.6, 5]} />
      <meshToonMaterial color="#9CE2FA" gradientMap={TOON_RAMP} />
    </mesh>
    <mesh position={[0.4, 1.8, 3.2]} rotation={[0.25, 0.2, 0.08]} castShadow>
      <coneGeometry args={[2.5, 4.4, 5]} />
      <meshToonMaterial color="#D4F5FF" gradientMap={TOON_RAMP} />
    </mesh>
    {/* White surf foam collar hugging ocean waterline */}
    <mesh position={[0, 0.16, 0]} rotation={[Math.PI * 0.5, 0, 0]} scale={[1.15, 0.95, 0.35]}>
      <torusGeometry args={[5.2, 0.42, 8, 22]} />
      <meshToonMaterial color="#EEF7FF" gradientMap={TOON_RAMP} />
    </mesh>
  </group>
);

const IceFloe: React.FC<{pos: [number, number, number]; s?: [number, number, number]; r?: number}> = ({pos, s = [2.2, 0.28, 1.6], r = 0}) => (
  <group position={pos} rotation={[0, r, 0]}>
    <mesh castShadow receiveShadow>
      <cylinderGeometry args={[s[0] * 0.5, s[0] * 0.58, s[1], 7]} />
      <meshToonMaterial color="#C8F1FF" gradientMap={TOON_RAMP} />
    </mesh>
    <mesh scale={[1.04, 1.06, 1.04]}>
      <cylinderGeometry args={[s[0] * 0.5, s[0] * 0.58, s[1], 7]} />
      <meshBasicMaterial color={INK} side={THREE.BackSide} />
    </mesh>
  </group>
);

const FloatingCrate: React.FC<{pos: [number, number, number]; rot?: [number, number, number]; col?: string}> = ({pos, rot = [0.1, 0.4, -0.08], col = '#8F582D'}) => (
  <group position={pos} rotation={rot}>
    <mesh castShadow><boxGeometry args={[0.72, 0.52, 0.52]} /><meshToonMaterial color={col} gradientMap={TOON_RAMP} /></mesh>
    <mesh scale={[1.05, 1.06, 1.06]}><boxGeometry args={[0.72, 0.52, 0.52]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
  </group>
);

export const SetBefore: React.FC<{d: ReturnType<typeof useSetData>; f: number}> = ({d, f}) => {
  const t = f / 30;
  return (
    <group>
      {/* Starry sky dome */}
      <mesh position={[0, 32, -95]}><planeGeometry args={[280, 160]} /><meshBasicMaterial map={d.sky} /></mesh>
      <mesh position={[0, 32, 95]} rotation={[0, Math.PI, 0]}><planeGeometry args={[280, 160]} /><meshBasicMaterial map={d.sky} /></mesh>
      <mesh position={[-95, 32, 0]} rotation={[0, Math.PI * 0.5, 0]}><planeGeometry args={[280, 160]} /><meshBasicMaterial map={d.sky} /></mesh>
      <mesh position={[95, 32, 0]} rotation={[0, -Math.PI * 0.5, 0]}><planeGeometry args={[280, 160]} /><meshBasicMaterial map={d.sky} /></mesh>

      {/* Full Moon & Sun Horizon Glow */}
      <mesh position={[-18, 28, -82]}><sphereGeometry args={[3.8, 18, 14]} /><meshBasicMaterial color="#FFF6CE" /></mesh>
      <mesh position={[16, 26, 82]}><sphereGeometry args={[3.4, 18, 14]} /><meshBasicMaterial color="#FFF6CE" /></mesh>

      {/* Textured Deep Atlantic Ocean */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI * 0.5, 0, Math.sin(t * 0.4) * 0.01]} receiveShadow>
        <planeGeometry args={[280, 280]} />
        <meshToonMaterial map={d.ocean} gradientMap={TOON_RAMP} />
      </mesh>

      {/* Hero Glacier + Drifting Iceberg Field & Floating Ice Floes (no empty blue horizon!) */}
      <Iceberg3D pos={[-0.4, -0.25, -20.8]} />
      <Iceberg3D pos={[-22.0, -0.35, -42.0]} s={0.55} />
      <Iceberg3D pos={[20.0, -0.35, -36.0]} s={0.62} />
      <Iceberg3D pos={[-16.0, -0.35, 16.0]} s={0.45} />

      <IceFloe pos={[-8.5, 0.05, -18.5]} s={[2.6, 0.25, 2.0]} r={0.5} />
      <IceFloe pos={[7.2, 0.05, -21.0]} s={[2.2, 0.25, 1.8]} r={-0.3} />
      <IceFloe pos={[-5.2, 0.05, -29.5]} s={[3.0, 0.26, 2.2]} r={1.1} />
    </group>
  );
};

export const SetAfter: React.FC<{d: ReturnType<typeof useSetData>; f: number; st: any; cam: THREE.Vector3; vel: any; tod: any}> = ({d, f}) => {
  const t = f / 30;
  const sz = shipZ(t);
  const {tiltZ, pitchX} = shipTilt(t);
  const helmAngle = t >= 16.5 && t <= 18.85 ? Math.sin((t - 16.5) * 14.0) * 1.4 : Math.sin(t * 1.2) * 0.25;

  const hitDt = t >= 18.85 ? t - 18.85 : -1;
  const doorBob = 0.08 * Math.sin(t * 2.2);
  const climbU = t >= 23.4 ? sm(cl((t - 23.4) / 1.2)) : 0;

  return (
    <group>
      {/* ========================= ACT 1-2: SCULPTED 3D RMS TITANIC ========================= */}
      <group position={[0, 0.08 * Math.sin(t * 1.4), sz]}>
        <TitanicShip3D
          hullTex={d.hullPortholes}
          deckTex={d.woodDeck}
          telegraphTex={d.telegraph}
          radarTex={d.radarMap}
          bridgeWallTex={d.bridgeWall}
          helmAngle={helmAngle}
          tiltZ={tiltZ}
          pitchX={pitchX}
          t={t}
        >
          {/* JACK MILLER & LEXI AT ICONIC POINTED V-BOW RAIL */}
          <Cast3D
            who="jack"
            position={[0.38, 4.58, -15.4]}
            rotation={[0, Math.PI, 0]}
            scale={0.95}
            expr={t >= 18.85 ? 'panic' : t >= 3.8 && t <= 7.0 ? 'smirk' : 'deadpan'}
            mouthOpen={mouthFor('jack', t)}
            coffeeInRight={true}
            limbs={t >= 3.8 && t <= 8.8 ? {
              armL: [[-0.28, 0.40, 0.04], [-0.52, 0.50, 0.06]],
              armR: [[0.28, 0.40, 0.04], [0.50, 0.48, 0.06]],
            } : undefined}
          />
          <Cast3D
            who="lexi"
            position={[-0.40, 4.58, -15.6]}
            rotation={[0, Math.PI, 0]}
            scale={0.94}
            expr={t >= 18.85 ? 'panic' : 'deadpan'}
            mouthOpen={mouthFor('lexi', t)}
            headTilt={[0, 0.25, 0]}
          />

          {/* RICHIE RICH & CAPTAIN BOBBY INSIDE DETAILED WHEELHOUSE BRIDGE */}
          <Cast3D
            who="richie"
            position={[-0.95, 5.62, -6.1]}
            rotation={[0, Math.PI, 0]}
            scale={0.97}
            expr={t >= 18.85 ? 'panic' : 'smug'}
            mouthOpen={mouthFor('richie', t)}
            shadesDrop={t >= 18.85 ? 0.85 : 0}
            limbs={{
              armL: [[-0.24, 0.24, 0.08], [-0.20, 0.06, 0.12]],
              armR: [[0.26, 0.34, 0.14], [0.24, 0.42, 0.26]],
            }}
          />
          <Cast3D
            who="bobby"
            position={[0.62, 5.62, -6.05]}
            rotation={[0, Math.PI, 0]}
            scale={0.96}
            expr={t >= 16.4 ? 'rage' : 'nervous'}
            mouthOpen={mouthFor('bobby', t)}
            sweat={t >= 10.0}
            limbs={{
              armL: [[-0.24, 0.34, 0.16], [-0.22, 0.38, 0.32]],
              armR: [[0.24, 0.34, 0.16], [0.22, 0.38, 0.32]],
            }}
          />

          {/* TIMMY UP IN PLANK CROW'S NEST WITH BRASS BINOCULARS CLEANLY AHEAD OF FACE */}
          <Cast3D
            who="timmy"
            position={[0, 11.48, -10.82]}
            rotation={[0, Math.PI, 0]}
            scale={0.88}
            expr={t >= 15.0 ? 'panic' : 'deadpan'}
            mouthOpen={mouthFor('timmy', t)}
            binocularsInRight={true}
            limbs={{
              armL: [[-0.22, 0.24, 0.08], [-0.18, 0.08, 0.12]],
              armR: [[0.22, 0.42, 0.18], [0.06, 0.60, 0.28]],
            }}
          />
        </TitanicShip3D>
      </group>

      {/* ICEBERG COLLISION SHARDS & SPLASH FOAM */}
      {hitDt >= 0 && hitDt < 2.5 && (
        <group position={[-1.4, 2.2, -18.5]}>
          {[0, 1, 2, 3, 4, 5].map((si) => {
            const ang = si * 1.05;
            const dR = hitDt * 3.8;
            return (
              <mesh
                key={'shard' + si}
                position={[Math.cos(ang) * dR, Math.sin(hitDt * 4) * 2.2 + hitDt * 1.2 - hitDt * hitDt * 1.8, Math.sin(ang) * dR]}
                rotation={[hitDt * 5 + si, hitDt * 3, si]}
              >
                <dodecahedronGeometry args={[0.38, 0]} />
                <meshToonMaterial color={si % 2 === 0 ? '#D8F5FF' : '#FFFFFF'} gradientMap={TOON_RAMP} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* ========================= ACT 3: RICH FLOATING DEBRIS + BARN DOOR + HOLLOWED LIFEBOAT ========================= */}
      <group position={[0, 0, 36.0]}>
        {/* Floating Ice Floes, Shipwrecked Suitcases & Wooden Crates populating the Atlantic water! */}
        <IceFloe pos={[-4.2, 0.05, 1.8]} s={[2.4, 0.24, 1.8]} r={0.3} />
        <IceFloe pos={[3.0, 0.05, -3.5]} s={[2.0, 0.24, 1.5]} r={-0.6} />
        <IceFloe pos={[12.5, 0.05, -0.5]} s={[2.8, 0.26, 2.0]} r={0.8} />
        <IceFloe pos={[-2.4, 0.05, -5.8]} s={[2.5, 0.26, 1.9]} r={-0.2} />
        <FloatingCrate pos={[-3.1, 0.08 + doorBob, 0.8]} rot={[0.12, 0.5, -0.06]} col="#6B4226" />
        <FloatingCrate pos={[2.7, 0.08 - doorBob, 1.6]} rot={[-0.08, -0.3, 0.10]} col="#5C3A21" />
        <FloatingCrate pos={[5.8, 0.08 + doorBob, 1.2]} rot={[0.05, 0.9, -0.10]} col="#A46B38" />

        {/* MASSIVE 4-METER WOODEN BARN DOOR */}
        <group position={[0, 0.08 + doorBob, 0]} rotation={[0.02 * Math.sin(t * 2), 0.05, 0.02 * Math.cos(t * 1.7)]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4.2, 0.20, 2.3]} />
            <meshToonMaterial map={d.barnDoor} gradientMap={TOON_RAMP} />
          </mesh>
          <mesh scale={[1.02, 1.08, 1.03]}><boxGeometry args={[4.2, 0.20, 2.3]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>

          <Cast3D
            who="lexi"
            position={[-1.20, 0.14, 0.10]}
            rotation={[0, 0.18, 0]}
            scale={0.94}
            sit={true}
            expr="deadpan"
            mouthOpen={mouthFor('lexi', t)}
            headTilt={[0, -0.25, 0]}
          />

          <Cast3D
            who="jack"
            position={[0.45 + (1 - climbU) * 0.4, 0.20 - (1 - climbU) * 0.45, 0.10 + (1 - climbU) * 0.4]}
            rotation={[0, -0.15, 0]}
            scale={0.95}
            sit={true}
            expr="smirk"
            mouthOpen={mouthFor('jack', t)}
            coffeeInRight={true}
            limbs={{
              armL: [[-0.22, 0.24, 0.08], [-0.18, 0.08, 0.14]],
              armR: [[0.24, 0.30, 0.16], [0.16, 0.36, 0.24]],
            }}
          />
        </group>

        {/* CAPTAIN BOBBY BOBBING IN ORANGE LIFE RING */}
        <Cast3D
          who="bobby"
          position={[4.6, -0.12 + doorBob * 1.4, -1.2]}
          rotation={[0, -0.25, 0]}
          scale={0.96}
          sit={true}
          lifeRing={true}
          expr="rage"
          mouthOpen={mouthFor('bobby', t)}
          limbs={{
            armL: [[-0.26, 0.40, 0.16], [-0.34, 0.58, 0.24]],
            armR: [[0.26, 0.40, 0.16], [0.46, 0.48, 0.28]],
          }}
        />

        {/* REAL HOLLOWED OPEN-TOP WOODEN LIFEBOAT WITH GUNWALE WALLS, OARS & RICHIE'S PURPLE COUPE INSIDE! */}
        <group position={[8.6, 0.02 + doorBob * 0.9, -1.8]} rotation={[0.16 + 0.03 * Math.sin(t * 2.5), -0.35, -0.12]}>
          {/* Bottom plank keel */}
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow><boxGeometry args={[2.55, 0.20, 4.9]} /><meshToonMaterial map={d.woodDeck} gradientMap={TOON_RAMP} /></mesh>
          {/* Left & Right raised Gunwale Walls (carved boat basin!) */}
          <mesh position={[-1.22, 0.52, 0]} castShadow><boxGeometry args={[0.16, 0.80, 4.9]} /><meshToonMaterial color="#7C4D2B" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[1.22, 0.52, 0]} castShadow><boxGeometry args={[0.16, 0.80, 4.9]} /><meshToonMaterial color="#7C4D2B" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 0.52, 2.38]} castShadow><boxGeometry args={[2.55, 0.80, 0.18]} /><meshToonMaterial color="#7C4D2B" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 0.52, -2.38]} castShadow><boxGeometry args={[2.55, 0.80, 0.18]} /><meshToonMaterial color="#7C4D2B" gradientMap={TOON_RAMP} /></mesh>
          {/* Two protruding Wooden Oars */}
          {[-1.5, 1.5].map((ox, i) => (
            <mesh key={'oar' + i} position={[ox, 0.72, 0.2]} rotation={[0.25, 0, i === 0 ? 0.55 : -0.55]} castShadow>
              <cylinderGeometry args={[0.045, 0.05, 2.2, 8]} /><meshToonMaterial color="#D4A373" gradientMap={TOON_RAMP} />
            </mesh>
          ))}
          {/* Richie's Full Royal Purple VIP Coupe sitting snugly INSIDE the boat walls! */}
          <group position={[0, 0.30, -0.05]} scale={0.92}>
            <SculptedSedanShell color="#6A28C6" leatherTex={d.leather} dashTex={d.dash} wheelRot={0} />
            <Cast3D
              who="richie"
              position={[-0.38, 0.22, 0.10]}
              scale={0.97}
              sit={true}
              expr="smug"
              limbs={{
                armL: [[-0.20, 0.35, 0.18], [-0.12, 0.44, 0.34]],
                armR: [[0.20, 0.35, 0.18], [0.10, 0.44, 0.34]],
              }}
            />
          </group>
        </group>
      </group>
    </group>
  );
};
