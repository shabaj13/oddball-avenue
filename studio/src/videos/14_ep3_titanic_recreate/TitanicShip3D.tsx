import React, {useMemo} from 'react';
import * as THREE from 'three';
import {TOON_RAMP} from './PaintedTextures';

const INK = '#111016';
const _up = new THREE.Vector3(0, 1, 0);

const RopeCable: React.FC<{a: [number, number, number]; b: [number, number, number]; r?: number; col?: string}> = ({a, b, r = 0.035, col = '#232028'}) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = Math.max(0.05, dir.length());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize());
  return (
    <mesh position={mid} quaternion={q} castShadow>
      <cylinderGeometry args={[r, r, len, 8]} />
      <meshToonMaterial color={col} gradientMap={TOON_RAMP} />
    </mesh>
  );
};

// Unified smooth ExtrudeGeometry ocean-liner ship hull (pointed curved V-bow tapering cleanly into wide midship!)
function createUnifiedHullGeo(height: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Plan view (X = half-width, Y = Z longitudinal mapped via rotateX(PI/2))
  s.moveTo(0, -18.2);                    // Sharp Bow Tip
  s.quadraticCurveTo(2.9, -13.5, 3.6, -7.5); // Smooth sweeping Starboard Bow flare
  s.lineTo(3.6, 14.5);                   // Starboard Midship-to-Stern
  s.quadraticCurveTo(3.1, 16.5, 0, 16.8);
  s.quadraticCurveTo(-3.1, 16.5, -3.6, 14.5);
  s.lineTo(-3.6, -7.5);                  // Port Midship
  s.quadraticCurveTo(-2.9, -13.5, 0, -18.2);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.10,
    bevelSegments: 2,
    curveSegments: 16,
  });
  g.rotateX(Math.PI * 0.5);
  return g;
}

const LifebuoyProp: React.FC<{pos: [number, number, number]; rot?: [number, number, number]}> = ({pos, rot = [0, 0, 0]}) => (
  <group position={pos} rotation={rot}>
    <mesh><torusGeometry args={[0.24, 0.065, 10, 18]} /><meshToonMaterial color="#F26419" gradientMap={TOON_RAMP} /></mesh>
    <mesh scale={1.08}><torusGeometry args={[0.24, 0.065, 10, 18]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    {[0, 1, 2, 3].map((k) => (
      <mesh key={k} position={[Math.cos(k * Math.PI * 0.5) * 0.24, Math.sin(k * Math.PI * 0.5) * 0.24, 0]}>
        <sphereGeometry args={[0.072, 8, 8]} /><meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} />
      </mesh>
    ))}
  </group>
);

const BollardProp: React.FC<{pos: [number, number, number]}> = ({pos}) => (
  <group position={pos}>
    <mesh position={[0, 0.06, 0]}><boxGeometry args={[0.52, 0.12, 0.28]} /><meshToonMaterial color="#2A2D36" gradientMap={TOON_RAMP} /></mesh>
    {[-0.13, 0.13].map((bx, i) => (
      <mesh key={i} position={[bx, 0.22, 0]} castShadow><cylinderGeometry args={[0.07, 0.08, 0.30, 10]} /><meshToonMaterial color="#1E2028" gradientMap={TOON_RAMP} /></mesh>
    ))}
    {/* Coiled tan Manila anchor rope beside bollard */}
    <mesh position={[0.42, 0.08, 0.06]} rotation={[Math.PI * 0.5, 0, 0]}><torusGeometry args={[0.18, 0.055, 8, 16]} /><meshToonMaterial color="#C89F62" gradientMap={TOON_RAMP} /></mesh>
  </group>
);

export const TitanicShip3D: React.FC<{
  hullTex: THREE.Texture;
  deckTex: THREE.Texture;
  telegraphTex: THREE.Texture;
  radarTex: THREE.Texture;
  bridgeWallTex: THREE.Texture;
  helmAngle: number;
  tiltZ: number;
  pitchX: number;
  t: number;
  children?: React.ReactNode;
}> = ({hullTex, deckTex, telegraphTex, radarTex, bridgeWallTex, helmAngle, tiltZ, pitchX, t, children}) => {
  const redGeo = useMemo(() => createUnifiedHullGeo(1.5), []);
  const blackGeo = useMemo(() => createUnifiedHullGeo(2.8), []);
  const deckGeo = useMemo(() => createUnifiedHullGeo(0.24), []);

  // Bow railing curve points matching ExtrudeGeometry bow V-contour cleanly!
  const railPtsL: [number, number][] = [[0, -17.9], [-1.7, -14.8], [-3.0, -11.2], [-3.4, -7.5]];
  const railPtsR: [number, number][] = [[0, -17.9], [1.7, -14.8], [3.0, -11.2], [3.4, -7.5]];

  return (
    <group rotation={[pitchX, 0, tiltZ]}>
      {/* UNIFIED SCULPTED OCEAN LINER HULL (Crimson Lower Waterline + White Band + Black Upper Hull + Curved Plank Deck!) */}
      <mesh geometry={redGeo} position={[0, 1.4, 0]} castShadow receiveShadow>
        <meshToonMaterial color="#B8252A" gradientMap={TOON_RAMP} />
      </mesh>
      <mesh geometry={deckGeo} position={[0, 1.56, 0]} scale={[1.008, 1.0, 1.004]}>
        <meshToonMaterial color="#F4F1E8" gradientMap={TOON_RAMP} />
      </mesh>
      <mesh geometry={blackGeo} position={[0, 4.2, 0]} castShadow receiveShadow>
        <meshToonMaterial color="#181A22" gradientMap={TOON_RAMP} />
      </mesh>
      <mesh geometry={blackGeo} position={[0, 4.2, 0]} scale={[1.01, 1.01, 1.005]}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} />
      </mesh>
      <mesh geometry={deckGeo} position={[0, 4.44, 0]} scale={[0.985, 1.0, 0.99]} receiveShadow>
        <meshToonMaterial map={deckTex} gradientMap={TOON_RAMP} />
      </mesh>

      {/* Glowing Golden Porthole Strips mounted snugly along Port & Starboard Sides */}
      {[-3.62, 3.62].map((px, side) =>
        [-6, -3.5, -1, 1.5, 4, 6.5, 9, 11.5].map((pz, pi) => (
          <mesh key={`ph_${side}_${pi}`} position={[px, 2.95, pz]} rotation={[0, side === 0 ? -Math.PI * 0.5 : Math.PI * 0.5, 0]}>
            <circleGeometry args={[0.24, 14]} />
            <meshBasicMaterial color="#FFE382" />
          </mesh>
        ))
      )}
      {/* Angled Bow Portholes */}
      {[-1.55, 1.55].map((bx, side) =>
        [-14.5, -12.6, -10.6].map((bz, bi) => (
          <mesh key={`bph_${side}_${bi}`} position={[bx * (1 + (bz + 14.5) * 0.14), 2.95, bz]} rotation={[0, side === 0 ? -1.12 : 1.12, 0]}>
            <circleGeometry args={[0.22, 12]} />
            <meshBasicMaterial color="#FFE382" />
          </mesh>
        ))
      )}

      {/* Slatted 3-bar Curved Bow Railings + Brass Mounting Posts + Mounted Lifebuoys! */}
      {[railPtsL, railPtsR].map((pts, side) =>
        pts.slice(0, -1).map(([x0, z0], idx) => {
          const [x1, z1] = pts[idx + 1];
          return (
            <group key={`bowrail_${side}_${idx}`}>
              {[4.62, 4.86, 5.10].map((ry) => (
                <RopeCable key={ry} a={[x0, ry, z0]} b={[x1, ry, z1]} r={0.032} col="#EAE7DF" />
              ))}
              <mesh position={[x1, 4.78, z1]}><cylinderGeometry args={[0.035, 0.035, 0.72, 8]} /><meshToonMaterial color="#EAE7DF" gradientMap={TOON_RAMP} /></mesh>
            </group>
          );
        })
      )}
      <LifebuoyProp pos={[-2.6, 4.85, -12.4]} rot={[0, 1.15, 0]} />
      <LifebuoyProp pos={[2.6, 4.85, -12.4]} rot={[0, -1.15, 0]} />

      {/* Rich Foredeck Props behind Jack & Lexi: Bollards + Coiled Anchor Rope + Brass Capstans + Warm Lanterns + Crates! */}
      <BollardProp pos={[-2.1, 4.44, -13.4]} />
      <BollardProp pos={[2.1, 4.44, -13.4]} />
      {/* Brass Anchor Windlass & Chain Winch at [0, 4.44, -13.8] */}
      <group position={[0, 4.44, -13.8]}>
        <mesh position={[0, 0.32, 0]} castShadow><cylinderGeometry args={[0.26, 0.36, 0.64, 14]} /><meshPhysicalMaterial color="#D49A1A" roughness={0.25} metalness={0.85} /></mesh>
        <mesh position={[0, 0.68, 0]}><cylinderGeometry args={[0.40, 0.32, 0.14, 14]} /><meshPhysicalMaterial color="#F2B705" roughness={0.25} metalness={0.85} /></mesh>
      </group>
      {/* Glowing Foredeck Brass Lantern Posts */}
      {[-2.4, 2.4].map((lx, i) => (
        <group key={'dklamp' + i} position={[lx, 4.44, -9.2]}>
          <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.05, 0.07, 1.8, 10]} /><meshToonMaterial color="#23252C" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 1.9, 0]}><sphereGeometry args={[0.18, 12, 10]} /><meshStandardMaterial color="#FFF6C4" emissive="#FFE58F" emissiveIntensity={1.1} /></mesh>
        </group>
      ))}
      {/* Wooden Deck Cargo Crates */}
      <mesh position={[-2.2, 4.80, -10.8]} rotation={[0, 0.25, 0]} castShadow><boxGeometry args={[0.78, 0.72, 0.78]} /><meshToonMaterial map={deckTex} gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[2.2, 4.76, -10.8]} rotation={[0, -0.18, 0]} castShadow><boxGeometry args={[0.68, 0.64, 0.68]} /><meshToonMaterial map={deckTex} gradientMap={TOON_RAMP} /></mesh>

      {/* Main White Superstructure Deck + Lifeboat Davits along Sides */}
      <mesh position={[0, 4.95, 2.8]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 1.1, 18.0]} />
        <meshToonMaterial color="#F2EFE7" gradientMap={TOON_RAMP} />
      </mesh>
      <mesh position={[0, 4.95, 2.8]} scale={[1.02, 1.04, 1.01]}><boxGeometry args={[5.8, 1.1, 18.0]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>

      {/* DETAILED WHEELHOUSE / BRIDGE ([0, 5.50, -6.2]) with Rich Oak Bulkhead Wall, Ship Clock, Glowing Radar Screen, Helm & Telegraph! */}
      <group position={[0, 5.50, -6.2]}>
        <mesh position={[0, 0.05, 0]} receiveShadow><boxGeometry args={[4.6, 0.14, 2.8]} /><meshToonMaterial map={deckTex} gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 2.15, 0]} castShadow><boxGeometry args={[4.8, 0.18, 3.0]} /><meshToonMaterial color="#F2EFE7" gradientMap={TOON_RAMP} /></mesh>
        {/* Solid Oak Back Bulkhead Wall (eliminates empty background gap behind Bobby & Richie!) */}
        <mesh position={[0, 1.10, 1.32]} castShadow receiveShadow><boxGeometry args={[4.4, 2.0, 0.16]} /><meshToonMaterial map={bridgeWallTex} gradientMap={TOON_RAMP} /></mesh>
        {/* Lower Front Waisting Wood Trim + Brass Handrail */}
        <mesh position={[0, 0.36, -1.28]}><boxGeometry args={[4.4, 0.62, 0.14]} /><meshToonMaterial color="#6B4226" gradientMap={TOON_RAMP} /></mesh>
        {/* Slim Outer Corner Stanchions */}
        {[[-2.2, -1.28], [2.2, -1.28], [-2.2, 1.28], [2.2, 1.28]].map(([px, pz], i) => (
          <mesh key={i} position={[px, 1.1, pz]}><cylinderGeometry args={[0.06, 0.06, 2.1, 8]} /><meshToonMaterial color="#EAE7DF" gradientMap={TOON_RAMP} /></mesh>
        ))}
        {/* Hanging Warm Bridge Lantern */}
        <mesh position={[0, 1.92, -0.3]}><sphereGeometry args={[0.14, 12, 10]} /><meshStandardMaterial color="#FFF6C4" emissive="#FFE58F" emissiveIntensity={1.2} /></mesh>
        {/* Central Navigation Radar & Iceberg Warning Console between Bobby & Richie! */}
        <group position={[-0.18, 0.56, -0.78]}>
          <mesh castShadow><boxGeometry args={[0.88, 0.96, 0.54]} /><meshToonMaterial color="#3A281A" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 0.22, -0.28]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.74, 0.38]} /><meshBasicMaterial map={radarTex} /></mesh>
        </group>
        {/* Wooden Captain's Helm Wheel (Bobby) — fixed pedestal + lower rotating rim so Bobby's face stays clear */}
        <mesh position={[0.62, 0.42, -0.60]}><boxGeometry args={[0.16, 0.72, 0.16]} /><meshToonMaterial color="#4B321C" gradientMap={TOON_RAMP} /></mesh>
        <group position={[0.62, 0.78, -0.60]} rotation={[0, 0, helmAngle]}>
          <mesh><torusGeometry args={[0.32, 0.042, 10, 20]} /><meshToonMaterial color="#7C4D2B" gradientMap={TOON_RAMP} /></mesh>
          <mesh><boxGeometry args={[0.74, 0.036, 0.036]} /><meshToonMaterial color="#7C4D2B" gradientMap={TOON_RAMP} /></mesh>
          <mesh rotation={[0, 0, Math.PI * 0.5]}><boxGeometry args={[0.74, 0.036, 0.036]} /><meshToonMaterial color="#7C4D2B" gradientMap={TOON_RAMP} /></mesh>
        </group>
        {/* Brass Engine Telegraph ("FULL SPEED") beside Richie */}
        <group position={[-1.45, 0.85, -0.52]}>
          <mesh position={[0, -0.45, 0]}><cylinderGeometry args={[0.09, 0.14, 0.90, 12]} /><meshPhysicalMaterial color="#F2B705" roughness={0.25} metalness={0.85} /></mesh>
          <mesh><cylinderGeometry args={[0.22, 0.22, 0.10, 18]} /><meshPhysicalMaterial color="#F2B705" roughness={0.25} metalness={0.85} /></mesh>
          <mesh position={[0, 0, 0.06]} rotation={[Math.PI * 0.5, 0, 0]}><cylinderGeometry args={[0.18, 0.18, 0.02, 18]} /><meshBasicMaterial map={telegraphTex} /></mesh>
        </group>
      </group>

      {/* 4 Iconic Yellow & Black Smokestacks (moved cleanly behind bridge bulkhead!) */}
      {[-0.2, 4.0, 8.2, 12.4].map((fz, fi) => (
        <group key={'fun' + fi} position={[0, 7.2, fz]} rotation={[-0.08, 0, 0]}>
          <mesh castShadow><cylinderGeometry args={[0.85, 0.95, 3.8, 18]} /><meshToonMaterial color="#EAB924" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 1.55, 0]}><cylinderGeometry args={[0.86, 0.87, 0.78, 18]} /><meshToonMaterial color="#18191C" gradientMap={TOON_RAMP} /></mesh>
          <mesh scale={[1.05, 1.01, 1.05]}><cylinderGeometry args={[0.85, 0.95, 3.8, 18]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
          {[0, 1].map((si) => {
            const ph = ((t * 0.7 + fi * 0.35 + si * 0.5) % 1.0);
            return (
              <mesh key={si} position={[0, 2.2 + ph * 2.4, ph * 1.6]} scale={0.6 + ph * 0.9}>
                <sphereGeometry args={[0.55, 10, 8]} />
                <meshBasicMaterial color="#F4F6FA" transparent opacity={(1 - ph) * 0.7} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Main Mast + Detailed Wood-Plank Crow's Nest Basket + Brass Bell + Lookout Rigging Cables */}
      <group position={[0, 4.44, -10.5]}>
        <mesh position={[0, 3.6, 0.38]} castShadow><cylinderGeometry args={[0.14, 0.24, 7.2, 12]} /><meshToonMaterial color="#A87444" gradientMap={TOON_RAMP} /></mesh>
        {/* Crow's Nest Basket with Iron Rim Band + Ladder Rungs */}
        <mesh position={[0, 6.8, -0.15]} castShadow><cylinderGeometry args={[0.84, 0.68, 0.96, 16]} /><meshToonMaterial map={deckTex} gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 7.26, -0.15]}><cylinderGeometry args={[0.86, 0.86, 0.12, 16]} /><meshToonMaterial color="#23252C" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 6.8, -0.15]} scale={[1.05, 1.05, 1.05]}><cylinderGeometry args={[0.84, 0.68, 0.96, 16]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
        {/* Brass Ship Bell mounted beside Crow's Nest */}
        <mesh position={[0.78, 7.05, -0.15]}><coneGeometry args={[0.12, 0.22, 10]} /><meshPhysicalMaterial color="#F2B705" roughness={0.2} metalness={0.85} /></mesh>
      </group>
      {/* Ship Rigging Cables connecting Mast to Port/Starboard Bow & Bridge (clear of center face sightline) */}
      <RopeCable a={[0, 11.4, -10.12]} b={[-2.3, 5.10, -13.2]} r={0.026} col="#23252C" />
      <RopeCable a={[0, 11.4, -10.12]} b={[2.3, 5.10, -13.2]} r={0.026} col="#23252C" />
      <RopeCable a={[0, 11.4, -10.12]} b={[-3.3, 5.10, -7.6]} r={0.024} col="#23252C" />
      <RopeCable a={[0, 11.4, -10.12]} b={[3.3, 5.10, -7.6]} r={0.024} col="#23252C" />
      <RopeCable a={[0, 11.4, -10.12]} b={[0, 7.75, -4.8]} r={0.028} col="#23252C" />

      {children}
    </group>
  );
};
