import React, {useMemo} from 'react';
import * as THREE from 'three';
import {buildDinerTextures, TOON_RAMP} from './PaintedTextures';
import {SculptedSedanShell} from './Car3D';
import {Cast3D} from './Cast3D';
import {mouthFor, sm, cl} from './stage';

export const AUDIO = {
  voice: 'oddball_ep4_diner/voice.wav',
  bed: 'oddball_ep4_diner/bed.wav',
  duck: 0.26,
  room: 0.0,
};

export function useSetData() {
  return useMemo(() => buildDinerTextures(), []);
}

const INK = '#121118';

// Towering 3-Layer Burger Stack with Sesame Seeds, Melted Cheddar, Lettuce & Tomato!
const FoodTower: React.FC<{jumpY: number; dropY: number}> = ({jumpY, dropY}) => (
  <group position={[0, dropY + jumpY, 0]}>
    <mesh position={[0, 0.02, 0]} receiveShadow>
      <cylinderGeometry args={[0.27, 0.21, 0.035, 18]} />
      <meshToonMaterial color="#E6ECF5" gradientMap={TOON_RAMP} />
    </mesh>
    <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.20, 0.19, 0.06, 16]} /><meshToonMaterial color="#DF9A4E" gradientMap={TOON_RAMP} /></mesh>
    {[0.14, 0.25, 0.36].map((py, i) => (
      <group key={i} position={[0, py, 0]}>
        <mesh><cylinderGeometry args={[0.20, 0.20, 0.065, 16]} /><meshToonMaterial color="#6B371C" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.038, 0]} rotation={[0, i * 0.4, 0]}><boxGeometry args={[0.32, 0.018, 0.32]} /><meshToonMaterial color="#FFC82C" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.052, 0]}><cylinderGeometry args={[0.21, 0.19, 0.02, 12]} /><meshToonMaterial color="#4BB848" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0.04, 0.066, 0.04]}><cylinderGeometry args={[0.17, 0.17, 0.016, 12]} /><meshToonMaterial color="#E63935" gradientMap={TOON_RAMP} /></mesh>
      </group>
    ))}
    <mesh position={[0, 0.445, 0]}><sphereGeometry args={[0.20, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} /><meshToonMaterial color="#DF9A4E" gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[0, 0.445, 0]} scale={[1.05, 1.06, 1.05]}><sphereGeometry args={[0.20, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    {/* Crisp golden sesame seeds crowning the top bun */}
    {[[-0.07, 0.58, 0.10], [0.06, 0.59, 0.08], [0, 0.62, -0.04], [-0.08, 0.55, -0.08], [0.09, 0.55, -0.06]].map(([sx, sy, sz], i) => (
      <mesh key={i} position={[sx, sy, sz]} rotation={[0.4, i, 0.3]} scale={[1.2, 0.5, 0.7]}>
        <sphereGeometry args={[0.015, 6, 6]} /><meshToonMaterial color="#FFF4CC" gradientMap={TOON_RAMP} />
      </mesh>
    ))}
  </group>
);

const PancakeTower: React.FC<{pos: [number, number, number]; jumpY: number}> = ({pos, jumpY}) => (
  <group position={[pos[0], pos[1] + jumpY, pos[2]]}>
    <mesh position={[0, 0.018, 0]}><cylinderGeometry args={[0.22, 0.18, 0.03, 16]} /><meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} /></mesh>
    {[0.05, 0.09, 0.13, 0.17, 0.21].map((py, i) => (
      <mesh key={i} position={[0, py, 0]}><cylinderGeometry args={[0.16 - i * 0.005, 0.16 - i * 0.005, 0.034, 16]} /><meshToonMaterial color="#E5A252" gradientMap={TOON_RAMP} /></mesh>
    ))}
    {/* Glossy amber maple syrup cap + melting butter pat! */}
    <mesh position={[0, 0.23, 0]}><cylinderGeometry args={[0.13, 0.145, 0.014, 14]} /><meshToonMaterial color="#A85315" gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[0, 0.252, 0]} rotation={[0, 0.3, 0]}><boxGeometry args={[0.08, 0.028, 0.08]} /><meshToonMaterial color="#FFE46B" gradientMap={TOON_RAMP} /></mesh>
  </group>
);

const TallMilkshake: React.FC<{pos: [number, number, number]; jumpY: number}> = ({pos, jumpY}) => (
  <group position={[pos[0], pos[1] + jumpY, pos[2]]}>
    <mesh position={[0, 0.015, 0]}><cylinderGeometry args={[0.055, 0.07, 0.025, 12]} /><meshToonMaterial color="#D8E0EB" gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.068, 0.044, 0.19, 14]} /><meshToonMaterial color="#FF9EBB" gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[0, 0.22, 0]}><sphereGeometry args={[0.065, 12, 10]} /><meshToonMaterial color="#FFF9F0" gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[0, 0.29, 0]}><sphereGeometry args={[0.022, 8, 8]} /><meshToonMaterial color="#E62E2D" gradientMap={TOON_RAMP} /></mesh>
    <mesh position={[0.025, 0.28, 0]} rotation={[0.15, 0, -0.22]}><cylinderGeometry args={[0.008, 0.008, 0.18, 8]} /><meshToonMaterial color="#FF3B4D" gradientMap={TOON_RAMP} /></mesh>
  </group>
);

export const SetBefore: React.FC<{d: ReturnType<typeof useSetData>; f: number}> = ({d}) => {
  return (
    <group>
      {/* ===================== BRIGHT INTERIOR FILL + CRISP BACKLIGHT ===================== */}
      <hemisphereLight args={['#FFF6E6', '#A88B73', 0.95]} />
      <directionalLight position={[-3, 6, 4]} intensity={0.85} color="#FFF4E0" />
      <pointLight position={[0, 2.9, 0.4]} intensity={1.9} distance={15} color="#FFEBD0" />
      <pointLight position={[3.8, 2.7, -1.2]} intensity={1.7} distance={11} color="#FFE4B5" />
      <pointLight position={[-3.8, 2.7, -1.2]} intensity={1.7} distance={11} color="#FFDFB0" />

      {/* Checkerboard Diner Tile Floor (X: -7..+7, Z: -4.2..+5.5) */}
      <mesh position={[0, 0, 0.5]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
        <planeGeometry args={[14.0, 10.0]} />
        <meshToonMaterial map={d.checkerFloor} gradientMap={TOON_RAMP} />
      </mesh>
      <mesh position={[0, 3.75, 0.5]} rotation={[Math.PI * 0.5, 0, 0]}>
        <planeGeometry args={[14.0, 10.0]} />
        <meshToonMaterial color="#F7EBD5" gradientMap={TOON_RAMP} />
      </mesh>

      {/* Left & Right Diner Subway-Tiled + Wainscoted Side Walls (NO bare walls!) */}
      {[-6.2, 6.2].map((wx, wi) => (
        <group key={'wall' + wi} position={[wx, 0, 0.5]} rotation={[0, wi === 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]}>
          <mesh position={[0, 0.58, 0]} receiveShadow><boxGeometry args={[10.0, 1.16, 0.2]} /><meshToonMaterial map={d.boothWood} gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 2.45, 0]} receiveShadow><boxGeometry args={[10.0, 2.6, 0.2]} /><meshToonMaterial map={d.dinerSubwayWall} gradientMap={TOON_RAMP} /></mesh>
        </group>
      ))}

      {/* Back Wall (z = -4.2) with Wainscot, Panoramic Neon-Bordered Windows + Solid Counter Tiled Wall */}
      <mesh position={[-1.4, 0.58, -4.2]} receiveShadow><boxGeometry args={[9.6, 1.16, 0.24]} /><meshToonMaterial map={d.boothWood} gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[-1.4, 3.38, -4.2]}><boxGeometry args={[9.6, 0.78, 0.24]} /><meshToonMaterial map={d.dinerSubwayWall} gradientMap={TOON_RAMP} /></mesh>
      {[-6.1, -2.25, 1.65].map((px, pi) => (
        <mesh key={pi} position={[px, 2.1, -4.2]}><boxGeometry args={[0.26, 2.2, 0.28]} /><meshToonMaterial color="#D8E2EE" gradientMap={TOON_RAMP} /></mesh>
      ))}
      {/* Glowing Teal/Pink Neon Window Frame Trim along upper sill */}
      <mesh position={[-2.2, 3.01, -4.05]}><boxGeometry args={[7.8, 0.055, 0.04]} /><meshStandardMaterial color="#58E8FF" emissive="#4AD2FF" emissiveIntensity={1.1} /></mesh>
      <mesh position={[-2.2, 1.19, -4.05]}><boxGeometry args={[7.8, 0.045, 0.04]} /><meshStandardMaterial color="#FF5E7E" emissive="#FF446A" emissiveIntensity={0.95} /></mesh>
      {/* Subtle window glass reflection */}
      <mesh position={[-2.2, 2.1, -4.18]}><planeGeometry args={[7.5, 1.9]} /><meshPhysicalMaterial color="#BCE6FF" transparent opacity={0.11} roughness={0.1} depthWrite={false} /></mesh>

      {/* Solid Right-Rear Counter Wall: Full Subway Tile Backsplash + Neon Sign + Clock + Posters + Menu Board! */}
      <mesh position={[4.1, 2.45, -4.2]} receiveShadow><boxGeometry args={[4.6, 2.6, 0.24]} /><meshToonMaterial map={d.dinerSubwayWall} gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[4.1, 0.58, -4.14]} receiveShadow><boxGeometry args={[4.6, 1.16, 0.16]} /><meshToonMaterial map={d.boothWood} gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[4.1, 2.86, -4.04]}><planeGeometry args={[2.15, 0.98]} /><meshBasicMaterial map={d.neonDinerSign} /></mesh>
      <mesh position={[2.22, 2.66, -4.04]}><planeGeometry args={[1.45, 0.74]} /><meshBasicMaterial map={d.menuBoard} /></mesh>
      {/* Retro Analog Diner Clock + Framed Berry Shakes Poster behind Counter */}
      <mesh position={[5.62, 2.52, -4.04]}><circleGeometry args={[0.34, 24]} /><meshBasicMaterial map={d.dinerClock} /></mesh>
      <mesh position={[5.62, 1.72, -4.04]}><planeGeometry args={[0.56, 0.70]} /><meshBasicMaterial map={d.posterShake} /></mesh>
      {/* Warm Back-Bar Display Shelf with Stacked Mugs & Syrup Bottles */}
      <mesh position={[4.1, 1.48, -3.92]}><boxGeometry args={[3.4, 0.08, 0.34]} /><meshToonMaterial color="#BA7A4B" gradientMap={TOON_RAMP} /></mesh>
      {[2.75, 3.05, 3.35, 4.75, 5.05].map((mx, mi) => (
        <mesh key={'mug' + mi} position={[mx, 1.60, -3.92]}>
          <cylinderGeometry args={[0.065, 0.058, 0.14, 12]} />
          <meshToonMaterial color={mi % 2 === 0 ? '#FAF7EE' : '#D93B3B'} gradientMap={TOON_RAMP} />
        </mesh>
      ))}
      {[3.80, 4.00, 4.20].map((bx, bi) => (
        <mesh key={'syr' + bi} position={[bx, 1.66, -3.92]}>
          <cylinderGeometry args={[0.045, 0.055, 0.28, 10]} />
          <meshToonMaterial color={['#7A3B1E', '#E63946', '#F4B400'][bi]} gradientMap={TOON_RAMP} />
        </mesh>
      ))}

      {/* Left-Wall Retro Decor behind Mr. Zero's Booth (Clock + Berry Shakes Poster + Warm Brass Sconce) */}
      <mesh position={[-5.95, 2.25, -1.75]} rotation={[0, Math.PI * 0.5, 0]}><planeGeometry args={[0.64, 0.80]} /><meshBasicMaterial map={d.posterShake} /></mesh>
      <mesh position={[-5.95, 2.25, -2.85]} rotation={[0, Math.PI * 0.5, 0]}><circleGeometry args={[0.32, 24]} /><meshBasicMaterial map={d.dinerClock} /></mesh>
      {/* Framed Poster on Back Left Pillar behind Mr. Zero (`x = -3.85`) */}
      <mesh position={[-5.85, 2.05, -4.02]}><planeGeometry args={[0.62, 0.78]} /><meshBasicMaterial map={d.posterShake} /></mesh>

      {/* Vintage Glowing Rainbow Jukebox beside Right Booths ([+1.82, 0, -3.55]) */}
      <group position={[1.82, 0, -3.55]}>
        <mesh position={[0, 0.75, 0]}><boxGeometry args={[0.88, 1.50, 0.52]} /><meshToonMaterial color="#7D3B1E" gradientMap={TOON_RAMP} /></mesh>
        <mesh scale={[1.03, 1.02, 1.04]} position={[0, 0.75, 0]}><boxGeometry args={[0.88, 1.50, 0.52]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
        <mesh position={[0, 1.50, 0]} rotation={[Math.PI * 0.5, 0, 0]}><cylinderGeometry args={[0.44, 0.44, 0.52, 16, 1, false, 0, Math.PI]} /><meshStandardMaterial color="#FF9F1C" emissive="#FF7A18" emissiveIntensity={0.65} /></mesh>
        <mesh position={[0, 0.85, 0.27]}><planeGeometry args={[0.58, 0.68]} /><meshStandardMaterial color="#58E8FF" emissive="#4AD2FF" emissiveIntensity={0.55} /></mesh>
      </group>

      {/* High Ceiling Pendant Lamps (y = 3.25m, clear of cameras) */}
      {[-3.85, 0.0, 3.65].map((lx, li) => (
        <group key={'lamp' + li} position={[lx, 3.25, -0.7]}>
          <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.025, 0.025, 0.56, 8]} /><meshBasicMaterial color="#1D1E26" /></mesh>
          <mesh><coneGeometry args={[0.32, 0.24, 14]} /><meshToonMaterial color={li === 1 ? '#D62828' : '#3DA6A8'} gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, -0.10, 0]}><sphereGeometry args={[0.10, 10, 8]} /><meshStandardMaterial color="#FFF6C4" emissive="#FFE58F" emissiveIntensity={1.2} /></mesh>
        </group>
      ))}

      {/* ===================== REAL 3D BRICK ODDBALL AVENUE OUTSIDE WINDOWS! ===================== */}
      <mesh position={[-1.0, -0.02, -8.5]} rotation={[-Math.PI * 0.5, 0, 0]}><planeGeometry args={[28, 8.8]} /><meshToonMaterial color="#D6CFC2" gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[-1.0, -0.03, -9.8]} rotation={[-Math.PI * 0.5, 0, 0]}><planeGeometry args={[28, 6.2]} /><meshToonMaterial map={d.asphaltRoad} gradientMap={TOON_RAMP} /></mesh>
      {/* Concrete Sidewalk Curb & Red Fire Hydrant & Cast-Iron Streetlamp */}
      <mesh position={[-1.0, 0.05, -6.5]}><boxGeometry args={[24, 0.12, 0.35]} /><meshToonMaterial color="#B5B0A6" gradientMap={TOON_RAMP} /></mesh>
      <group position={[-4.8, 0, -6.65]}>
        <mesh position={[0, 1.8, 0]}><cylinderGeometry args={[0.06, 0.09, 3.6, 10]} /><meshToonMaterial color="#23252C" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 3.65, 0]}><sphereGeometry args={[0.20, 12, 10]} /><meshStandardMaterial color="#FFF6C4" emissive="#FFE58F" emissiveIntensity={1.2} /></mesh>
      </group>
      <group position={[1.4, 0, -6.65]}>
        <mesh position={[0, 0.30, 0]}><cylinderGeometry args={[0.12, 0.14, 0.55, 10]} /><meshToonMaterial color="#D9322E" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.60, 0]}><sphereGeometry args={[0.13, 10, 8]} /><meshToonMaterial color="#D9322E" gradientMap={TOON_RAMP} /></mesh>
      </group>

      {/* Multi-Story Brick & Awning Storefronts Across Oddball Avenue (ZERO flat empty pastel boxes!) */}
      {[
        {x: -5.4, h: 4.8, awnY: 2.2},
        {x: -0.6, h: 5.2, awnY: 2.3},
        {x: 4.2, h: 4.6, awnY: 2.2},
      ].map((b, bi) => (
        <group key={'brickshop' + bi} position={[b.x, 0, -12.6]}>
          <mesh position={[0, b.h * 0.5, 0]}><boxGeometry args={[4.85, b.h, 2.0]} /><meshToonMaterial map={d.brickFacadeTex} gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, b.h * 0.5, 0]} scale={[1.01, 1.01, 1.01]}><boxGeometry args={[4.85, b.h, 2.0]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
          {/* Decorative Roof Cornice */}
          <mesh position={[0, b.h + 0.14, 0.08]}><boxGeometry args={[5.05, 0.28, 2.2]} /><meshToonMaterial color="#4B433F" gradientMap={TOON_RAMP} /></mesh>
          {/* Crisp Striped 3D Storefront Awning */}
          <mesh position={[0, b.awnY, 1.38]} rotation={[0.42, 0, 0]}><boxGeometry args={[3.9, 0.10, 0.92]} /><meshToonMaterial map={d.awningStripeTex} gradientMap={TOON_RAMP} /></mesh>
        </group>
      ))}

      {/* Richie's Purple Coupe cleanly parked at curb outside Diner Window */}
      <group position={[-1.4, 0, -7.8]} rotation={[0, Math.PI * 0.48, 0]} scale={0.92}>
        <SculptedSedanShell color="#722FD6" leatherTex={d.leatherSeat} dashTex={d.dashGauge} brakeOn={false} wheelRot={0} />
      </group>
    </group>
  );
};

export const SetAfter: React.FC<{d: ReturnType<typeof useSetData>; f: number; st: any; cam: THREE.Vector3; vel: any; tod: any}> = ({d, f}) => {
  const t = f / 30;
  const foodDrop = t < 0.28 ? (1 - sm(t / 0.28)) * 0.85 : 0;
  const slamDt = t - 12.70;
  const tableJump = slamDt >= 0 && slamDt < 0.48 ? Math.abs(Math.sin(slamDt * 13.0)) * Math.exp(-slamDt * 6.0) * 0.16 : 0;
  const recRoll = t >= 8.21 ? sm(cl((t - 8.21) / 1.15)) : 0.12;
  const isDeclined = t >= 17.85;
  const shadesDrop = isDeclined ? sm(cl((t - 17.85) / 0.28)) * 0.85 : 0;
  const jackFacepalm = t >= 30.0 && t <= 31.8;

  return (
    <group>
      {/* ===================== 1. MAIN CENTER BOOTH (JACK, LEXI, TIMMY, BOBBY + FOOD TOWER) ===================== */}
      <group position={[0, 0, -1.16]}>
        <mesh position={[0, 0.23, 0]} receiveShadow><boxGeometry args={[2.52, 0.46, 0.72]} /><meshToonMaterial map={d.leatherSeat} gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.72, -0.28]} receiveShadow><boxGeometry args={[2.52, 0.62, 0.18]} /><meshToonMaterial map={d.leatherSeat} gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.46, 0]} scale={[1.01, 1.02, 1.02]}><boxGeometry args={[2.52, 0.46, 0.72]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      </group>

      {/* Chrome-Edged Cream Formica Diner Table (bright silver pedestal legs, never muddy grey!) */}
      <group position={[0, 0, -0.35]}>
        {[-0.75, 0.75].map((lx, i) => (
          <mesh key={i} position={[lx, 0.36, 0]}><cylinderGeometry args={[0.06, 0.14, 0.72, 12]} /><meshToonMaterial color="#DCE4EE" gradientMap={TOON_RAMP} /></mesh>
        ))}
        <mesh position={[0, 0.73, 0]} receiveShadow><boxGeometry args={[2.50, 0.065, 1.02]} /><meshToonMaterial color="#FAF5E8" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.73, 0]} scale={[1.01, 1.15, 1.02]}><boxGeometry args={[2.50, 0.065, 1.02]} /><meshBasicMaterial color="#C8D0DC" side={THREE.BackSide} /></mesh>

        {/* Center Hero Giant Triple-Burger Tower & Syrupy Pancake Stack */}
        <FoodTower jumpY={tableJump} dropY={0.76 + foodDrop} />
        <PancakeTower pos={[0.36, 0.76, -0.08]} jumpY={tableJump * 0.85} />

        {/* Two Whipped-Cream Strawberry Milkshakes with Cherries */}
        <TallMilkshake pos={[-0.36, 0.76, -0.18]} jumpY={tableJump * 0.9} />
        <TallMilkshake pos={[0.96, 0.76, -0.10]} jumpY={tableJump * 1.1} />

        {/* Red Gingham-Lined Basket with Golden Crispy Mozzarella Sticks + Ceramic Marinara Dip Cup! */}
        <group position={[-0.48, 0.76 + tableJump * 1.1, 0.16]}>
          <mesh position={[0, 0.032, 0]}><cylinderGeometry args={[0.17, 0.13, 0.06, 12]} /><meshToonMaterial color="#D9383A" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 0.063, 0]} rotation={[-Math.PI * 0.5, 0, 0]}><circleGeometry args={[0.155, 12]} /><meshBasicMaterial map={d.ginghamLiner} /></mesh>
          {[[-0.06, 0.08, 0.02, 0.3], [0, 0.09, -0.02, 0.05], [0.06, 0.08, 0.02, -0.32], [-0.02, 0.10, 0.04, 0.45], [0.04, 0.10, -0.04, -0.45]].map(([mx, my, mz, rz], mi) => (
            <mesh key={mi} position={[mx, my, mz]} rotation={[0.45, mi * 0.5, rz]}>
              <cylinderGeometry args={[0.020, 0.020, 0.15, 8]} /><meshToonMaterial color="#E5A238" gradientMap={TOON_RAMP} />
            </mesh>
          ))}
          {/* Red Marinara Sauce Dip Bowl */}
          <mesh position={[0.11, 0.07, 0.05]}><cylinderGeometry args={[0.042, 0.032, 0.035, 10]} /><meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0.11, 0.088, 0.05]}><cylinderGeometry args={[0.036, 0.036, 0.008, 10]} /><meshToonMaterial color="#D62828" gradientMap={TOON_RAMP} /></mesh>
        </group>

        {/* Chrome Napkin Dispenser + Salt/Pepper Shakers + Ketchup & Mustard Bottles */}
        <mesh position={[-0.86, 0.82 + tableJump, 0.08]}><boxGeometry args={[0.11, 0.12, 0.09]} /><meshToonMaterial color="#DCE4EE" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0.72, 0.85 + tableJump, -0.18]}><cylinderGeometry args={[0.035, 0.042, 0.18, 10]} /><meshToonMaterial color="#D62828" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0.82, 0.85 + tableJump, -0.12]}><cylinderGeometry args={[0.035, 0.042, 0.18, 10]} /><meshToonMaterial color="#F7B801" gradientMap={TOON_RAMP} /></mesh>

        {/* Continuous 2-Part Curling Thermal Receipt (Top itemized on table, Bottom $9,042 Total cascading over edge!) */}
        <group position={[0.62, 0.77, 0.05]}>
          <mesh position={[0, 0.005, 0.22 * recRoll]} rotation={[-Math.PI * 0.5, 0, 0]}>
            <planeGeometry args={[0.30, 0.65 * recRoll]} />
            <meshBasicMaterial map={d.receiptTopTex} side={THREE.DoubleSide} />
          </mesh>
          {recRoll > 0.45 && (
            <mesh position={[0, -0.32 * (recRoll - 0.35), 0.48]} rotation={[0.08, 0, 0]}>
              <planeGeometry args={[0.30, 0.72 * recRoll]} />
              <meshBasicMaterial map={d.receiptBottomTex} side={THREE.DoubleSide} />
            </mesh>
          )}
        </group>
      </group>

      {/* Chrome Diner Stool on Right Side */}
      <group position={[1.58, 0, -0.30]}>
        <mesh position={[0, 0.26, 0]}><cylinderGeometry args={[0.04, 0.12, 0.52, 12]} /><meshToonMaterial color="#DCE4EE" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.52, 0]}><cylinderGeometry args={[0.22, 0.22, 0.07, 16]} /><meshToonMaterial color="#D93B3B" gradientMap={TOON_RAMP} /></mesh>
      </group>

      {/* JACK MILLER */}
      <Cast3D
        who="jack"
        position={[-0.65, 0.10, -1.04]}
        rotation={[0, 0.12, 0]}
        scale={0.96}
        sit={true}
        expr={t >= 30.0 ? 'halfblink' : t >= 12.6 && t <= 16.5 ? 'nervous' : 'deadpan'}
        mouthOpen={mouthFor('jack', t)}
        coffeeInRight={true}
        headTilt={jackFacepalm ? [-0.14, 0.06, -0.08] : [0, 0.08 * Math.sin(t * 2.2), 0]}
        limbs={jackFacepalm ? {
          armL: [[-0.24, 0.34, 0.16], [-0.14, 0.48, 0.24]],
          armR: [[0.24, 0.30, 0.10], [0.22, 0.22, 0.16]],
        } : {
          armL: [[-0.26, 0.28, 0.14], [-0.18, 0.22, 0.24]],
          armR: [[0.28, 0.34, 0.16], [0.24, 0.32, 0.26]],
        }}
      />

      {/* LEXI */}
      <Cast3D
        who="lexi"
        position={[0.68, 0.10, -1.04]}
        rotation={[0, -0.15, 0]}
        scale={0.94}
        sit={true}
        expr={t >= 8.2 && t <= 12.4 ? 'smirk' : 'deadpan'}
        mouthOpen={mouthFor('lexi', t)}
        headTilt={[0, -0.14, 0]}
        limbs={{
          armL: [[-0.22, 0.28, 0.18], [-0.10, 0.22, 0.34]],
          armR: [[0.22, 0.26, 0.14], [0.18, 0.22, 0.22]],
        }}
      />

      {/* TIMMY */}
      <Cast3D
        who="timmy"
        position={[-1.62, 0, -0.25]}
        rotation={[0, 0.62, 0]}
        scale={0.90}
        expr={t >= 26.3 ? 'happy' : t >= 12.6 && t <= 16.5 ? 'panic' : 'deadpan'}
        mouthOpen={mouthFor('timmy', t)}
        friesInRight={true}
        limbs={t >= 26.3 ? {
          armL: [[-0.24, 0.26, 0.08], [-0.18, 0.10, 0.12]],
          armR: [[0.28, 0.42, 0.14], [0.28, 0.46, 0.24]],
        } : undefined}
      />

      {/* BOBBY BROWN */}
      <Cast3D
        who="bobby"
        position={[1.56, 0, -0.22]}
        rotation={[0, -0.78, 0]}
        scale={0.96}
        expr={t >= 12.6 && t <= 20.5 ? 'rage' : 'nervous'}
        mouthOpen={mouthFor('bobby', t)}
        sweat={t >= 12.7}
        torsoTilt={slamDt >= 0 && slamDt < 0.35 ? [0.22, 0, 0] : [0.06, 0, 0]}
        limbs={slamDt >= 0 && slamDt < 0.25 ? {
          armL: [[-0.26, 0.42, 0.18], [-0.18, 0.16, 0.36]],
          armR: [[0.26, 0.42, 0.18], [0.18, 0.16, 0.36]],
        } : t >= 12.75 && t <= 16.5 ? {
          armL: [[-0.28, 0.50, 0.14], [-0.24, 0.58, 0.24]],
          armR: [[0.28, 0.50, 0.14], [0.24, 0.58, 0.24]],
        } : undefined}
      />

      {/* ===================== 2. ESPRESSO COUNTER, SCULPTED 1950s REGISTER & RICHIE RICH ===================== */}
      <group position={[3.85, 0, -2.25]}>
        <mesh position={[0, 0.48, 0]} receiveShadow><boxGeometry args={[3.2, 0.96, 0.80]} /><meshToonMaterial color="#3DA6A8" gradientMap={TOON_RAMP} /></mesh>
        {/* Chrome Counter Trim Strip */}
        <mesh position={[0, 0.08, 0.41]}><boxGeometry args={[3.2, 0.14, 0.02]} /><meshToonMaterial color="#DCE4EE" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.98, 0]} receiveShadow><boxGeometry args={[3.3, 0.08, 0.90]} /><meshToonMaterial color="#FAF5E8" gradientMap={TOON_RAMP} /></mesh>

        {/* Sculpted Retro Cash Register (Cream & Brass Toon — never dark brown box!) + Mechanical Keys + Top Flag + Terminal */}
        <group position={[0.12, 1.02, 0.20]} rotation={[0, -0.16, 0]}>
          {/* Cash Drawer Base with Gold Handle */}
          <mesh position={[0, 0.06, 0]}><boxGeometry args={[0.48, 0.12, 0.38]} /><meshToonMaterial color="#E6B83A" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 0.06, 0.20]}><boxGeometry args={[0.16, 0.03, 0.025]} /><meshToonMaterial color="#FFF4CC" gradientMap={TOON_RAMP} /></mesh>
          {/* Upper Stepped Enameled Cash Register Body + Keypad Slope */}
          <mesh position={[0, 0.22, -0.04]}><boxGeometry args={[0.44, 0.22, 0.26]} /><meshToonMaterial color="#D93B3B" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 0.22, -0.04]} scale={[1.04, 1.05, 1.06]}><boxGeometry args={[0.44, 0.22, 0.26]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
          {/* Keyboard Face with White Key Rows */}
          <mesh position={[0, 0.16, 0.11]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.38, 0.14, 0.04]} /><meshToonMaterial color="#FAF6EC" gradientMap={TOON_RAMP} /></mesh>
          {/* Top Price Display Crown */}
          <mesh position={[0, 0.40, -0.06]}><boxGeometry args={[0.26, 0.12, 0.06]} /><meshToonMaterial color="#181A22" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 0.40, -0.025]}><planeGeometry args={[0.22, 0.08]} /><meshBasicMaterial color={isDeclined ? '#FF4454' : '#58FF9B'} /></mesh>

          {/* Prominent Card Terminal Screen cleanly beside Register on the right */}
          <mesh position={[0.48, 0.24, 0.22]} rotation={[-0.10, -0.12, 0]}><boxGeometry args={[0.56, 0.38, 0.08]} /><meshToonMaterial color="#23252C" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0.48, 0.24, 0.265]} rotation={[-0.10, -0.12, 0]}><planeGeometry args={[0.48, 0.30]} /><meshBasicMaterial map={isDeclined ? d.terminalDeclined : d.terminalVip} /></mesh>
        </group>

        {/* Dual-Group Retro Chrome & Red Espresso Machine on Left of Counter */}
        <group position={[-0.95, 1.02, -0.08]}>
          <mesh position={[0, 0.20, 0]}><boxGeometry args={[0.54, 0.40, 0.36]} /><meshToonMaterial color="#DCE4EE" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 0.30, 0.02]}><boxGeometry args={[0.56, 0.14, 0.38]} /><meshToonMaterial color="#D62828" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[-0.12, 0.22, 0.22]}><cylinderGeometry args={[0.04, 0.04, 0.08, 10]} /><meshToonMaterial color="#252834" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0.12, 0.22, 0.22]}><cylinderGeometry args={[0.04, 0.04, 0.08, 10]} /><meshToonMaterial color="#252834" gradientMap={TOON_RAMP} /></mesh>
          {/* Cup Warmer Rail + Ceramic Espresso Cups on Top */}
          <mesh position={[-0.12, 0.46, 0]}><cylinderGeometry args={[0.055, 0.045, 0.10, 10]} /><meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0.12, 0.46, 0]}><cylinderGeometry args={[0.055, 0.045, 0.10, 10]} /><meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} /></mesh>
        </group>

        {/* Glass Cherry Pie Dome + Silver Milkshake Blender + Gumball Dispenser on Right Counter End! */}
        <mesh position={[-0.45, 1.12, 0.16]}><sphereGeometry args={[0.18, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} /><meshPhysicalMaterial color="#E6F4FF" transparent opacity={0.35} roughness={0.05} /></mesh>
        <mesh position={[-0.45, 1.06, 0.16]}><cylinderGeometry args={[0.15, 0.15, 0.06, 12]} /><meshToonMaterial color="#D62828" gradientMap={TOON_RAMP} /></mesh>
        {/* Mint Milkshake Blender & Silver Cup */}
        <group position={[1.18, 1.02, -0.02]}>
          <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.06, 0.08, 0.44, 12]} /><meshToonMaterial color="#7CE0D8" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 0.24, 0.12]}><cylinderGeometry args={[0.065, 0.048, 0.20, 12]} /><meshToonMaterial color="#DCE4EE" gradientMap={TOON_RAMP} /></mesh>
        </group>
      </group>

      <Cast3D
        who="richie"
        position={[3.40, 0, -1.20]}
        rotation={[0, -0.32, 0]}
        scale={0.98}
        expr={isDeclined ? 'panic' : 'smug'}
        mouthOpen={mouthFor('richie', t)}
        shadesDrop={shadesDrop}
        goldCardInRight={true}
        limbs={isDeclined ? {
          armL: [[-0.26, 0.44, 0.14], [-0.24, 0.54, 0.22]],
          armR: [[0.26, 0.40, 0.18], [0.20, 0.48, 0.34]],
        } : {
          armL: [[-0.24, 0.24, 0.06], [-0.20, 0.06, 0.10]],
          armR: [[0.26, 0.38, 0.18], [0.22, 0.48, 0.36]],
        }}
      />

      {/* ===================== 3. MR. ZERO CORNER VELVET BOOTH + TABLEWARE & GLASS PARTITION ===================== */}
      <group position={[-3.85, 0, -1.55]}>
        <mesh position={[0, 0.23, -0.45]} receiveShadow><boxGeometry args={[1.6, 0.46, 0.68]} /><meshToonMaterial color="#6D1E2E" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.72, -0.72]} receiveShadow><boxGeometry args={[1.6, 0.62, 0.16]} /><meshToonMaterial color="#6D1E2E" gradientMap={TOON_RAMP} /></mesh>
        {/* Frosted Ribbed Chrome Booth Divider Topping the Backrest */}
        <mesh position={[0, 1.15, -0.76]}><boxGeometry args={[1.56, 0.24, 0.04]} /><meshPhysicalMaterial color="#DDF2FF" transparent opacity={0.45} roughness={0.2} /></mesh>
        <mesh position={[0, 1.28, -0.76]}><boxGeometry args={[1.62, 0.05, 0.08]} /><meshToonMaterial color="#DCE4EE" gradientMap={TOON_RAMP} /></mesh>

        <mesh position={[0, 0.36, 0.34]}><cylinderGeometry args={[0.06, 0.14, 0.72, 12]} /><meshToonMaterial color="#DCE4EE" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.73, 0.34]} receiveShadow><boxGeometry args={[1.45, 0.065, 0.78]} /><meshToonMaterial color="#523222" gradientMap={TOON_RAMP} /></mesh>
        {/* Warm Tiffany Booth Lamp + Diner Menu Stand + Ketchup + Napkins on Mr. Zero's table */}
        <mesh position={[-0.55, 0.90, 0.32]}><cylinderGeometry args={[0.03, 0.06, 0.28, 10]} /><meshToonMaterial color="#E6B83A" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[-0.55, 1.06, 0.32]}><coneGeometry args={[0.16, 0.14, 12]} /><meshStandardMaterial color="#FFCA4B" emissive="#FFA822" emissiveIntensity={0.85} /></mesh>
        <mesh position={[0.48, 0.85, 0.22]}><cylinderGeometry args={[0.032, 0.038, 0.17, 10]} /><meshToonMaterial color="#D62828" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0.58, 0.82, 0.30]}><boxGeometry args={[0.10, 0.11, 0.08]} /><meshToonMaterial color="#DCE4EE" gradientMap={TOON_RAMP} /></mesh>
      </group>

      <Cast3D
        who="mr_zero"
        position={[-3.85, 0.10, -1.90]}
        rotation={[0, 0.22, 0]}
        scale={1.02}
        sit={true}
        expr="smirk"
        mouthOpen={mouthFor('mr_zero', t)}
        milkshakeInRight={true}
        tabletInLeft={true}
        tabletTex={d.tabletZero}
        limbs={{
          armL: [[-0.26, 0.32, 0.18], [-0.18, 0.36, 0.32]],
          armR: [[0.28, 0.36, 0.14], [0.26, 0.44, 0.26]],
        }}
      />
    </group>
  );
};
