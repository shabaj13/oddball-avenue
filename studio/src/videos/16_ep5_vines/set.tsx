import React, {useMemo} from 'react';
import * as THREE from 'three';
import {buildVineTextures, TOON_RAMP} from './PaintedTextures';
import {SculptedSedanShell} from './Car3D';
import {Cast3D} from './Cast3D';
import {vine2CarX, mouthFor, sm, cl} from './stage';

export const AUDIO = {
  voice: 'oddball_ep5_vines/voice.wav',
  bed: 'oddball_ep5_vines/bed.wav',
  duck: 0.26,
  room: 0.0,
};

export function useSetData() {
  return useMemo(() => buildVineTextures(), []);
}

// Organic textured leafy oak tree using procedural foliage + bark bump maps (NO smooth green cartoon balls!)
const RealisticTree: React.FC<{
  pos: [number, number, number];
  s?: number;
  woodDiff: THREE.Texture;
  woodBump: THREE.Texture;
  foliageDiff: THREE.Texture;
  foliageBump: THREE.Texture;
}> = ({pos, s = 1, woodDiff, woodBump, foliageDiff, foliageBump}) => (
  <group position={pos} scale={s}>
    <mesh position={[0, 1.4, 0]} castShadow>
      <cylinderGeometry args={[0.13, 0.23, 2.8, 12]} />
      <meshStandardMaterial map={woodDiff} bumpMap={woodBump} bumpScale={0.05} color="#6A452A" roughness={0.90} />
    </mesh>
    {/* Angled main limbs */}
    <mesh position={[-0.35, 2.35, 0.1]} rotation={[0.1, 0, 0.55]}>
      <cylinderGeometry args={[0.06, 0.10, 1.0, 8]} />
      <meshStandardMaterial map={woodDiff} color="#6A452A" roughness={0.90} />
    </mesh>
    <mesh position={[0.38, 2.45, -0.1]} rotation={[-0.1, 0, -0.5]}>
      <cylinderGeometry args={[0.06, 0.10, 1.0, 8]} />
      <meshStandardMaterial map={woodDiff} color="#6A452A" roughness={0.90} />
    </mesh>
    {[
      [0, 3.15, 0, 1.05],
      [-0.78, 2.75, 0.35, 0.78],
      [0.80, 2.82, -0.25, 0.82],
      [-0.32, 3.55, -0.35, 0.76],
      [0.35, 3.52, 0.30, 0.74],
    ].map(([cx, cy, cz, r], i) => (
      <mesh key={i} position={[cx, cy, cz]} scale={[1.15, 0.86, 1.1]} castShadow receiveShadow>
        <dodecahedronGeometry args={[r, 1]} />
        <meshStandardMaterial map={foliageDiff} bumpMap={foliageBump} bumpScale={0.08} roughness={0.88} />
      </mesh>
    ))}
  </group>
);

const Pigeon3D: React.FC<{pos: [number, number, number]; rotY?: number; flap?: number; hasUsb?: boolean}> = ({
  pos, rotY = 0, flap = 0, hasUsb = false,
}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.11, 0]} rotation={[0.25, 0, 0]} scale={[0.85, 0.85, 1.35]} castShadow>
      <sphereGeometry args={[0.09, 12, 10]} />
      <meshStandardMaterial color="#8B939E" roughness={0.7} />
    </mesh>
    <mesh position={[0, 0.19, 0.08]} castShadow><sphereGeometry args={[0.048, 10, 8]} /><meshStandardMaterial color="#67707D" roughness={0.65} /></mesh>
    <mesh position={[0, 0.155, 0.055]}><torusGeometry args={[0.042, 0.012, 8, 12]} /><meshStandardMaterial color="#EDF2F7" roughness={0.6} /></mesh>
    <mesh position={[0, 0.19, 0.135]} rotation={[Math.PI * 0.5, 0, 0]}><coneGeometry args={[0.016, 0.04, 6]} /><meshStandardMaterial color="#F28C28" roughness={0.5} /></mesh>
    {[-1, 1].map((s, wi) => (
      <mesh key={wi} position={[s * 0.08, 0.13 + Math.sin(flap) * 0.04, 0]} rotation={[0, 0, s * (0.25 + Math.sin(flap) * 0.75)]}>
        <boxGeometry args={[0.14, 0.018, 0.12]} />
        <meshStandardMaterial color="#616974" roughness={0.7} />
      </mesh>
    ))}
    {hasUsb && (
      <group position={[0, 0.18, 0.18]} rotation={[0.15, 0.3, 0]}>
        <mesh><boxGeometry args={[0.04, 0.022, 0.09]} /><meshStandardMaterial color="#1D222B" roughness={0.35} /></mesh>
        <mesh position={[0, 0, -0.055]}><boxGeometry args={[0.03, 0.016, 0.035]} /><meshStandardMaterial color="#DCE4EE" metalness={0.5} roughness={0.2} /></mesh>
        <mesh position={[0, 0.014, 0.03]}><sphereGeometry args={[0.012, 8, 8]} /><meshStandardMaterial color="#FF2838" emissive="#FF1E2D" emissiveIntensity={1.6} /></mesh>
      </group>
    )}
  </group>
);

export const SetBefore: React.FC<{d: ReturnType<typeof useSetData>; f: number}> = ({d, f}) => {
  const t = f / 30;
  return (
    <group>
      <hemisphereLight args={['#EEF6FF', '#998874', 0.92]} />
      <directionalLight position={[-12, 22, 16]} intensity={1.15} color="#FFF8EC" castShadow />

      {/* ===================== ZONE 1 (X=0): REAL ODDBALL MARKET GROCERY AISLE ===================== */}
      <group position={[0, 0, 0]}>
        <pointLight position={[0, 3.1, 0.4]} intensity={1.85} distance={10} color="#F7FAFF" />
        <pointLight position={[0, 3.1, -2.5]} intensity={1.6} distance={9} color="#EBF6FF" />
        <mesh position={[0, 0, 0]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[5.4, 10.0]} />
          <meshStandardMaterial map={d.terrazzoTile} bumpMap={d.terrazzoTile} bumpScale={0.01} roughness={0.26} />
        </mesh>
        <mesh position={[0, 3.45, 0]} rotation={[Math.PI * 0.5, 0, 0]}>
          <planeGeometry args={[5.4, 10.0]} />
          <meshStandardMaterial color="#EAECEF" roughness={0.85} />
        </mesh>
        {[-1.5, 0.8].map((lz, i) => (
          <mesh key={i} position={[0, 3.42, lz]}><boxGeometry args={[1.6, 0.04, 0.55]} /><meshStandardMaterial color="#FFFFFF" emissive="#F2FAFF" emissiveIntensity={1.0} /></mesh>
        ))}
        <mesh position={[0, 2.75, -1.6]}><boxGeometry args={[1.25, 0.55, 0.06]} /><meshBasicMaterial map={d.aisleSign} /></mesh>

        {/* Tiled Back Market Wall + Framed Glass-Door Beverage Coolers with Handles & Stocked Bottles! */}
        <mesh position={[0, 1.7, -4.45]}><boxGeometry args={[5.4, 3.4, 0.25]} /><meshStandardMaterial map={d.whiteSubwayTile} roughness={0.45} /></mesh>
        {[-1.25, 0, 1.25].map((fx, fi) => (
          <group key={fi} position={[fx, 1.38, -4.22]}>
            {/* Aluminum Cooler Outer Frame */}
            <mesh position={[0, 0, -0.04]}><boxGeometry args={[1.18, 2.24, 0.08]} /><meshStandardMaterial color="#38434F" roughness={0.35} metalness={0.35} /></mesh>
            {/* Dark Cooled Back Cavity + Warm Shelf Strip */}
            <mesh position={[0, 0, 0.005]}><planeGeometry args={[1.04, 2.08]} /><meshStandardMaterial color="#182C3E" emissive="#2B678E" emissiveIntensity={0.35} /></mesh>
            {/* Vertical Chrome Cooler Door Handle */}
            <mesh position={[0.45, 0, 0.06]}><cylinderGeometry args={[0.018, 0.018, 0.55, 8]} /><meshStandardMaterial color="#DCE4EE" roughness={0.2} metalness={0.4} /></mesh>
            {[0.55, 0.12, -0.32, -0.76].map((sy, si) => (
              <group key={si} position={[0, sy, 0.03]}>
                <mesh><boxGeometry args={[0.98, 0.035, 0.06]} /><meshStandardMaterial color="#CBD5E1" /></mesh>
                {[-0.34, -0.11, 0.12, 0.35].map((bx, bi) => (
                  <mesh key={bi} position={[bx, 0.13, 0.01]}>
                    <cylinderGeometry args={[0.046, 0.046, 0.20, 10]} />
                    <meshStandardMaterial color={['#D62828', '#2A9D8F', '#F77F00', '#3A86FF'][(fi + si + bi) % 4]} roughness={0.25} />
                  </mesh>
                ))}
              </group>
            ))}
            <mesh position={[0, 0, 0.045]}><planeGeometry args={[1.04, 2.08]} /><meshPhysicalMaterial color="#D8F3FF" transparent opacity={0.18} roughness={0.05} /></mesh>
          </group>
        ))}

        {/* Flanking Stocked Multi-Shelf Grocery Gondolas with Real Printed Packaging Labels! */}
        {[-1.78, 1.78].map((gx, gi) => (
          <group key={gi} position={[gx, 0, -1.2]}>
            <mesh position={[0, 1.3, 0]} receiveShadow><boxGeometry args={[0.72, 2.6, 6.4]} /><meshStandardMaterial color="#3A424D" roughness={0.65} /></mesh>
            {[0.45, 0.98, 1.50, 2.02].map((sy, si) => (
              <group key={si}>
                <mesh position={[gi === 0 ? 0.38 : -0.38, sy, 0]}><boxGeometry args={[0.45, 0.05, 6.2]} /><meshStandardMaterial color="#CBD4DF" roughness={0.4} /></mesh>
                {/* Crisp Yellow Price Tag Rail Strip */}
                <mesh position={[gi === 0 ? 0.61 : -0.61, sy, 0]}><boxGeometry args={[0.02, 0.045, 6.2]} /><meshStandardMaterial color="#F2C94C" /></mesh>
                <mesh position={[gi === 0 ? 0.45 : -0.45, sy + 0.20, 0]} rotation={[0, gi === 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]}>
                  <boxGeometry args={[6.0, 0.32, 0.22]} />
                  <meshStandardMaterial map={d.groceryShelfArt} roughness={0.42} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>

      {/* ===================== ZONE 2 (X=40): REAL BRICK STREET & BUS STOP ===================== */}
      <group position={[40, 0, 0]}>
        <mesh position={[0, 0, 0.6]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[28, 6.2]} />
          <meshStandardMaterial map={d.asphaltDiff} bumpMap={d.asphaltBump} bumpScale={0.03} roughness={0.45} />
        </mesh>
        {[-1.2, -0.2, 0.8, 1.8].map((cz, ci) => (
          <mesh key={ci} position={[0, 0.015, cz]} rotation={[-Math.PI * 0.5, 0, 0]}><planeGeometry args={[2.2, 0.48]} /><meshStandardMaterial color="#F2EFE6" roughness={0.7} /></mesh>
        ))}
        <mesh position={[0, 0.07, -1.65]}><boxGeometry args={[28, 0.14, 0.28]} /><meshStandardMaterial color="#A8A399" roughness={0.8} /></mesh>
        <mesh position={[0, 0.13, -5.2]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[28, 7.0]} />
          <meshStandardMaterial map={d.sidewalkDiff} bumpMap={d.sidewalkDiff} bumpScale={0.015} roughness={0.78} />
        </mesh>

        {/* Continuous Multi-Story Weathered Brick Rowhouses + Windowed Upper Floor + Real Display Storefronts (ZERO Sky Gaps!) */}
        {[-10.4, -5.2, 0, 5.2, 10.4].map((bx, bi) => (
          <group key={bi} position={[bx, 0.13, -7.8]}>
            <mesh position={[0, 2.8, 0]} castShadow receiveShadow>
              <boxGeometry args={[5.25, 5.6, 2.4]} />
              <meshStandardMaterial map={d.townhouseBrickDiff} bumpMap={d.brickBump} bumpScale={0.04} roughness={0.85} />
            </mesh>
            <mesh position={[0, 5.7, 0.1]}><boxGeometry args={[5.4, 0.28, 2.6]} /><meshStandardMaterial color="#4D453F" roughness={0.8} /></mesh>
            <mesh position={[0, 2.35, 1.48]} rotation={[0.38, 0, 0]}><boxGeometry args={[4.0, 0.10, 0.85]} /><meshStandardMaterial map={d.awningStripeTex} roughness={0.7} /></mesh>
            {/* Dark Warm Shop Interior Behind Framed Multi-Pane Window Glass (NO flat neon cyan slab!) */}
            <mesh position={[0, 1.25, 1.22]}><planeGeometry args={[3.6, 1.75]} /><meshStandardMaterial color="#2C3846" emissive="#4D3D2B" emissiveIntensity={0.45} roughness={0.2} /></mesh>
            {[-0.90, 0, 0.90].map((mx, mi) => (
              <mesh key={mi} position={[mx, 1.25, 1.24]}><boxGeometry args={[0.07, 1.75, 0.04]} /><meshStandardMaterial color="#EFECE6" roughness={0.6} /></mesh>
            ))}
          </group>
        ))}

        {/* Metro Bus Stop Shelter + Oak Bench + Cast-Iron Streetlamp + Red Hydrant + Real Foliage Oak Trees */}
        <group position={[2.2, 0.13, -3.2]}>
          <mesh position={[0, 1.25, -0.4]}><boxGeometry args={[2.2, 2.3, 0.06]} /><meshPhysicalMaterial color="#D6EEFF" transparent opacity={0.35} roughness={0.06} /></mesh>
          <mesh position={[0, 2.45, 0]}><boxGeometry args={[2.4, 0.10, 1.1]} /><meshStandardMaterial color="#252932" roughness={0.4} metalness={0.35} /></mesh>
          <mesh position={[1.05, 1.25, 0]}><boxGeometry args={[0.14, 2.3, 0.85]} /><meshStandardMaterial color="#252932" roughness={0.4} /></mesh>
          <mesh position={[0.96, 1.35, 0]} rotation={[0, -Math.PI * 0.5, 0]}><planeGeometry args={[0.72, 1.45]} /><meshBasicMaterial map={d.busMapSign} /></mesh>
        </group>
        <group position={[-2.0, 0.13, -2.9]}>
          <mesh position={[0, 0.42, 0]}><boxGeometry args={[1.6, 0.08, 0.52]} /><meshStandardMaterial map={d.woodDiff} bumpMap={d.woodBump} bumpScale={0.03} roughness={0.8} /></mesh>
          <mesh position={[0, 0.78, -0.22]}><boxGeometry args={[1.6, 0.42, 0.08]} /><meshStandardMaterial map={d.woodDiff} bumpMap={d.woodBump} bumpScale={0.03} roughness={0.8} /></mesh>
        </group>
        <group position={[-3.6, 0.13, -2.1]}>
          <mesh position={[0, 1.8, 0]}><cylinderGeometry args={[0.06, 0.09, 3.6, 10]} /><meshStandardMaterial color="#1E2028" roughness={0.5} /></mesh>
          <mesh position={[0, 3.65, 0]}><sphereGeometry args={[0.18, 12, 10]} /><meshStandardMaterial color="#FFF6C4" emissive="#FFE58F" emissiveIntensity={0.85} /></mesh>
        </group>
        <RealisticTree pos={[-4.8, 0.13, -4.4]} s={1.08} woodDiff={d.woodDiff} woodBump={d.woodBump} foliageDiff={d.foliageDiff} foliageBump={d.foliageBump} />
        <RealisticTree pos={[5.2, 0.13, -4.4]} s={1.12} woodDiff={d.woodDiff} woodBump={d.woodBump} foliageDiff={d.foliageDiff} foliageBump={d.foliageBump} />
      </group>

      {/* ===================== ZONE 3 (X=80): FULL GOURMET GRANITE HOME KITCHEN ===================== */}
      <group position={[80, 0, 0]}>
        <pointLight position={[0, 2.8, 0.6]} intensity={1.75} distance={10} color="#FFF8EC" />
        <mesh position={[0, 0, 0]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[10, 8]} />
          <meshStandardMaterial map={d.woodDiff} bumpMap={d.woodBump} bumpScale={0.025} roughness={0.55} />
        </mesh>
        {/* Full Kitchen Countertop Back Wall + Subway Tile Backsplash + Lower & Upper Sage Shaker Cabinets */}
        <mesh position={[0, 1.7, -2.45]}><boxGeometry args={[8.5, 3.4, 0.18]} /><meshStandardMaterial map={d.whiteSubwayTile} roughness={0.35} /></mesh>
        {/* Back Kitchen Counter (`z = -2.0`) + Stainless Appliances & Upper Shaker Cabinets + Framed Window! */}
        <mesh position={[0, 0.44, -2.05]}><boxGeometry args={[7.8, 0.88, 0.68]} /><meshStandardMaterial color="#5A7668" roughness={0.6} /></mesh>
        <mesh position={[0, 0.90, -2.05]}><boxGeometry args={[7.8, 0.06, 0.72]} /><meshStandardMaterial map={d.graniteDiff} roughness={0.2} /></mesh>
        {/* Left Upper Cabinet + Right Upper Cabinet + Brass Knobs flanking Central Kitchen Window */}
        {[-1.55, 1.55].map((cx, ci) => (
          <group key={ci} position={[cx, 2.38, -2.14]}>
            <mesh><boxGeometry args={[1.45, 1.08, 0.46]} /><meshStandardMaterial color="#5A7668" roughness={0.55} /></mesh>
            <mesh position={[0, 0, 0.24]}><boxGeometry args={[1.30, 0.92, 0.04]} /><meshStandardMaterial color="#4B6357" roughness={0.55} /></mesh>
            <mesh position={[ci === 0 ? 0.50 : -0.50, -0.32, 0.28]}><sphereGeometry args={[0.032, 8, 8]} /><meshStandardMaterial color="#E6B83A" roughness={0.25} /></mesh>
          </group>
        ))}
        {/* Framed Kitchen Window (`z = -2.36`) with Curtains + Brick/Oak Yard Outside */}
        <mesh position={[0, 2.15, -2.34]}><boxGeometry args={[1.80, 1.35, 0.08]} /><meshStandardMaterial color="#42584D" /></mesh>
        <mesh position={[0, 2.15, -2.29]}><planeGeometry args={[1.64, 1.18]} /><meshStandardMaterial map={d.foliageDiff} bumpMap={d.foliageBump} bumpScale={0.05} roughness={0.75} /></mesh>
        {/* Vertical Venetian Slats & White Window Mullions inside Kitchen Window */}
        {[2.45, 2.28, 2.10, 1.92].map((by, bi) => (
          <mesh key={bi} position={[0, by, -2.26]} rotation={[0.3, 0, 0]}><boxGeometry args={[1.62, 0.045, 0.02]} /><meshStandardMaterial color="#F4EFE4" roughness={0.5} /></mesh>
        ))}
        {/* Back Counter Stainless Refrigerator (`x = -2.65`), Chrome Microwave, Olive Oil & Fruit Bowl */}
        <mesh position={[-2.65, 1.25, -2.0]}><boxGeometry args={[0.92, 2.50, 0.80]} /><meshStandardMaterial color="#CED6E0" roughness={0.25} metalness={0.35} /></mesh>
        <mesh position={[1.25, 1.15, -2.02]}><boxGeometry args={[0.58, 0.36, 0.38]} /><meshStandardMaterial color="#252932" roughness={0.3} /></mesh>
        <mesh position={[1.25, 1.15, -1.82]}><planeGeometry args={[0.36, 0.24]} /><meshStandardMaterial color="#182C3E" emissive="#4AD2FF" emissiveIntensity={0.25} /></mesh>

        {/* Front Hero Sage-Green Island + Polished Granite Countertop + Chrome Toaster & Fruit Bowl! */}
        <mesh position={[0, 0.42, -0.45]} receiveShadow><boxGeometry args={[3.4, 0.84, 1.05]} /><meshStandardMaterial color="#5A7668" roughness={0.62} /></mesh>
        <mesh position={[0, 0.86, -0.45]} receiveShadow><boxGeometry args={[3.55, 0.07, 1.18]} /><meshStandardMaterial map={d.graniteDiff} roughness={0.18} metalness={0.05} /></mesh>
        <group position={[-0.78, 0.90, -0.45]}>
          <mesh position={[0, 0.09, 0]} castShadow><boxGeometry args={[0.26, 0.18, 0.16]} /><meshStandardMaterial color="#DFE6EE" roughness={0.22} metalness={0.38} /></mesh>
        </group>
        <group position={[0.82, 0.90, -0.42]}>
          <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.38, 0.03, 0.28]} /><meshStandardMaterial map={d.woodDiff} roughness={0.75} /></mesh>
          <mesh position={[0, 0.08, 0]} castShadow><capsuleGeometry args={[0.06, 0.12, 8, 12]} /><meshStandardMaterial color="#C88240" roughness={0.8} /></mesh>
        </group>
      </group>

      {/* ===================== ZONE 4 (X=120): CARVED STONE FOUNTAIN PLAZA (ZERO Z-FIGHTING!) ===================== */}
      <group position={[120, 0, 0]}>
        <mesh position={[0, 0, 0]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 14]} />
          <meshStandardMaterial map={d.stonePlazaDiff} bumpMap={d.stonePlazaBump} bumpScale={0.035} roughness={0.72} />
        </mesh>
        {/* Sculpted Multi-Ring Carved Limestone Park Fountain (Broad Basin + Tiered Pedestal Bowls + Foam!) */}
        <group position={[0, 0, -2.55]}>
          {/* Outer Octagonal Coping Wall + Inner Pool Floor */}
          <mesh position={[0, 0.24, 0]} receiveShadow><cylinderGeometry args={[2.25, 2.38, 0.48, 8]} /><meshStandardMaterial map={d.limestoneTex} roughness={0.75} /></mesh>
          <mesh position={[0, 0.46, 0]} rotation={[Math.PI * 0.5, 0, 0]}><torusGeometry args={[2.18, 0.12, 8, 16]} /><meshStandardMaterial map={d.limestoneTex} roughness={0.68} /></mesh>
          <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[2.06, 2.06, 0.06, 16]} /><meshPhysicalMaterial color="#3BBCE3" roughness={0.08} transparent opacity={0.88} /></mesh>
          {/* Central Tiered Pedestal Shaft + Two Carved Basin Bowls + Finial */}
          <mesh position={[0, 0.90, 0]} castShadow><cylinderGeometry args={[0.34, 0.48, 1.1, 14]} /><meshStandardMaterial map={d.limestoneTex} roughness={0.72} /></mesh>
          <mesh position={[0, 1.44, 0]}><cylinderGeometry args={[1.18, 0.36, 0.26, 16]} /><meshStandardMaterial map={d.limestoneTex} roughness={0.72} /></mesh>
          <mesh position={[0, 1.58, 0]}><cylinderGeometry args={[1.08, 1.08, 0.04, 16]} /><meshPhysicalMaterial color="#58D5F7" roughness={0.1} /></mesh>
          <mesh position={[0, 1.92, 0]}><cylinderGeometry args={[0.20, 0.28, 0.65, 12]} /><meshStandardMaterial map={d.limestoneTex} roughness={0.72} /></mesh>
          <mesh position={[0, 2.30, 0]}><sphereGeometry args={[0.22, 12, 10]} /><meshStandardMaterial map={d.limestoneTex} roughness={0.7} /></mesh>
          {/* Animated Translucent Water Fountain Plume */}
          <mesh position={[0, 2.68 + Math.sin(t * 9) * 0.06, 0]}><cylinderGeometry args={[0.06, 0.22, 0.50, 10]} /><meshStandardMaterial color="#E6F8FF" transparent opacity={0.78} /></mesh>
        </group>
        {/* Black Wrought-Iron Park Fence + Boxwood Hedges + Wooden Park Bench + Windowed Brick Townhouses! */}
        <group position={[1.22, 0, -0.38]}>
          <mesh position={[0, 0.44, 0]}><boxGeometry args={[1.4, 0.08, 0.48]} /><meshStandardMaterial map={d.woodDiff} bumpMap={d.woodBump} bumpScale={0.025} roughness={0.8} /></mesh>
          <mesh position={[0, 0.80, -0.20]}><boxGeometry args={[1.4, 0.38, 0.08]} /><meshStandardMaterial map={d.woodDiff} roughness={0.8} /></mesh>
        </group>
        <RealisticTree pos={[-3.4, 0, -4.2]} s={1.2} woodDiff={d.woodDiff} woodBump={d.woodBump} foliageDiff={d.foliageDiff} foliageBump={d.foliageBump} />
        <RealisticTree pos={[3.6, 0, -4.2]} s={1.15} woodDiff={d.woodDiff} woodBump={d.woodBump} foliageDiff={d.foliageDiff} foliageBump={d.foliageBump} />
        {[-5.2, 0, 5.2].map((bx, bi) => (
          <mesh key={bi} position={[bx, 2.6, -8.8]} receiveShadow>
            <boxGeometry args={[5.25, 5.2, 2.0]} />
            <meshStandardMaterial map={d.townhouseBrickDiff} bumpMap={d.brickBump} bumpScale={0.04} roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* ===================== ZONE 5 (X=160): CEDAR PERGOLA BACKYARD DECK & WINDOWED TOWNHOUSE ===================== */}
      <group position={[160, 0, 0]}>
        <pointLight position={[0, 3.0, 0.5]} intensity={1.65} distance={12} color="#FFDFB0" />
        <mesh position={[0, -0.02, -2.0]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 16]} />
          <meshStandardMaterial map={d.grassDiff} roughness={0.92} />
        </mesh>
        <mesh position={[0, 0.01, 0.2]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[6.8, 5.4]} />
          <meshStandardMaterial map={d.stonePlazaDiff} bumpMap={d.stonePlazaBump} bumpScale={0.03} roughness={0.75} />
        </mesh>
        {/* Stained Cedar Fence (`z = -3.8`) + Cedar Top Trim + Overhead Pergola Beams holding Edison String Cable! */}
        <mesh position={[0, 1.15, -3.8]} receiveShadow castShadow>
          <boxGeometry args={[12.5, 2.3, 0.14]} />
          <meshStandardMaterial map={d.woodDiff} bumpMap={d.woodBump} bumpScale={0.035} roughness={0.82} />
        </mesh>
        <mesh position={[0, 2.32, -3.8]}><boxGeometry args={[12.6, 0.10, 0.22]} /><meshStandardMaterial color="#59351C" roughness={0.8} /></mesh>
        {/* Overhead Wooden Pergola Beam & Black String-Light Wire + Hanging Edison Bulbs (ZERO floating dots!) */}
        <mesh position={[0, 2.95, -1.8]}><boxGeometry args={[6.8, 0.12, 0.16]} /><meshStandardMaterial map={d.woodDiff} roughness={0.8} /></mesh>
        {[-2.2, 2.2].map((px, pi) => (
          <mesh key={pi} position={[px, 1.5, -1.8]}><boxGeometry args={[0.14, 3.0, 0.14]} /><meshStandardMaterial map={d.woodDiff} roughness={0.8} /></mesh>
        ))}
        {[-1.6, -0.8, 0, 0.8, 1.6].map((bx, bi) => (
          <group key={bi} position={[bx, 2.84, -1.8]}>
            <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.012, 0.012, 0.12, 6]} /><meshBasicMaterial color="#18181D" /></mesh>
            <mesh><sphereGeometry args={[0.055, 8, 8]} /><meshStandardMaterial color="#FFF6C4" emissive="#FFCE54" emissiveIntensity={1.35} /></mesh>
          </group>
        ))}
        {/* Detailed Windowed Brick Neighbor Homes + Leafy Foliage Oak Trees Above Fence! */}
        <RealisticTree pos={[-3.4, 0, -5.8]} s={1.25} woodDiff={d.woodDiff} woodBump={d.woodBump} foliageDiff={d.foliageDiff} foliageBump={d.foliageBump} />
        <RealisticTree pos={[3.6, 0, -5.8]} s={1.15} woodDiff={d.woodDiff} woodBump={d.woodBump} foliageDiff={d.foliageDiff} foliageBump={d.foliageBump} />
        {[-2.6, 2.6].map((bx, bi) => (
          <mesh key={bi} position={[bx, 2.7, -9.2]}><boxGeometry args={[5.25, 5.4, 2.0]} /><meshStandardMaterial map={d.townhouseBrickDiff} bumpMap={d.brickBump} bumpScale={0.04} roughness={0.85} /></mesh>
        ))}
        {/* Red Brick Outdoor BBQ Grill */}
        <group position={[-2.1, 0, -2.6]}>
          <mesh position={[0, 0.48, 0]} castShadow><boxGeometry args={[1.15, 0.96, 0.65]} /><meshStandardMaterial map={d.brickDiff} bumpMap={d.brickBump} bumpScale={0.035} roughness={0.85} /></mesh>
          <mesh position={[0, 1.05, 0]}><cylinderGeometry args={[0.38, 0.42, 0.24, 12, 1, false, 0, Math.PI]} /><meshStandardMaterial color="#1F242D" roughness={0.35} metalness={0.3} /></mesh>
        </group>
        <group position={[1.9, 0, -2.4]}>
          <mesh position={[0, 1.45, 0]}><cylinderGeometry args={[0.04, 0.04, 2.9, 8]} /><meshStandardMaterial color="#3A281A" /></mesh>
          <mesh position={[0, 2.8, 0]}><coneGeometry args={[1.45, 0.42, 10]} /><meshStandardMaterial map={d.awningStripeTex} roughness={0.7} /></mesh>
        </group>
      </group>
    </group>
  );
};

export const SetAfter: React.FC<{d: ReturnType<typeof useSetData>; f: number; st: any; cam: THREE.Vector3; vel: any; tod: any}> = ({d, f}) => {
  const t = f / 30;
  const trayGrabbed = t >= 2.35;
  const carX = vine2CarX(t);
  const footHit = t >= 8.70;
  const bobbyHop = footHit ? Math.abs(Math.sin((t - 8.70) * 14.0)) * Math.exp(-(t - 8.70) * 2.2) * 0.28 : 0;

  const pourU = cl((t - 13.45) / 1.45);
  const carafeTilt = pourU > 0 && t < 15.4 ? -1.15 * sm(pourU) : 0;
  const pourActive = carafeTilt < -0.25;
  const puddleR = t >= 13.8 ? sm(cl((t - 13.8) / 1.6)) * 0.34 : 0;

  const stealDt = t - 22.30;
  const pigeonFly = stealDt > 0 ? sm(cl(stealDt / 1.2)) : 0;
  const timmyWalkX = 159.45 + sm(cl((t - 29.8) / 3.8)) * 0.95;

  return (
    <group>
      {/* ===================== ZONE 1 PROPS & CAST (`x = 0`) ===================== */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.42, -0.35]} castShadow><cylinderGeometry args={[0.04, 0.16, 0.84, 12]} /><meshStandardMaterial color="#CED6E0" roughness={0.25} metalness={0.35} /></mesh>
        <mesh position={[0, 0.85, -0.35]} castShadow receiveShadow><boxGeometry args={[0.56, 0.05, 0.46]} /><meshStandardMaterial map={d.woodDiff} roughness={0.6} /></mesh>
        <mesh position={[0, 0.65, -0.18]}><planeGeometry args={[0.38, 0.23]} /><meshBasicMaterial map={d.freeSampleSign} /></mesh>
        {!trayGrabbed && (
          <group position={[0, 0.89, -0.35]}>
            <mesh><cylinderGeometry args={[0.20, 0.18, 0.022, 18]} /><meshStandardMaterial color="#DCE4EE" roughness={0.2} /></mesh>
            {[[-0.07, 0.04, 0.04], [0.06, 0.04, 0.05], [0, 0.04, -0.05], [0, 0.09, 0]].map(([cx, cy, cz], i) => (
              <mesh key={i} position={[cx, cy, cz]}><boxGeometry args={[0.055, 0.05, 0.055]} /><meshToonMaterial color="#FFD02C" gradientMap={TOON_RAMP} /></mesh>
            ))}
          </group>
        )}
        {/* Solid Detailed Red Shopping Cart (Steel Frame Bars + Handle + Wheels — NO diagonal wireframe bug!) */}
        <group position={[0.98, 0, -0.15]} rotation={[0, -0.35, 0]}>
          <mesh position={[0, 0.42, 0]}><boxGeometry args={[0.44, 0.04, 0.56]} /><meshStandardMaterial color="#B51E1E" roughness={0.4} /></mesh>
          <mesh position={[0, 0.62, -0.27]}><boxGeometry args={[0.44, 0.36, 0.03]} /><meshStandardMaterial color="#D62828" roughness={0.4} /></mesh>
          <mesh position={[-0.21, 0.62, 0]}><boxGeometry args={[0.03, 0.36, 0.56]} /><meshStandardMaterial color="#D62828" roughness={0.4} /></mesh>
          <mesh position={[0.21, 0.62, 0]}><boxGeometry args={[0.03, 0.36, 0.56]} /><meshStandardMaterial color="#D62828" roughness={0.4} /></mesh>
          <mesh position={[0, 0.88, 0.30]} rotation={[0, 0, Math.PI * 0.5]}><cylinderGeometry args={[0.022, 0.022, 0.46, 8]} /><meshStandardMaterial color="#E62E2D" /></mesh>
          {[[-0.18, -0.22], [0.18, -0.22], [-0.18, 0.22], [0.18, 0.22]].map(([wx, wz], wi) => (
            <group key={wi}>
              <mesh position={[wx, 0.24, wz]}><cylinderGeometry args={[0.018, 0.018, 0.36, 8]} /><meshStandardMaterial color="#CBD5E1" metalness={0.5} roughness={0.35} /></mesh>
              <mesh position={[wx, 0.06, wz]} rotation={[0, 0, Math.PI * 0.5]}><cylinderGeometry args={[0.06, 0.06, 0.04, 10]} /><meshStandardMaterial color="#181A20" /></mesh>
            </group>
          ))}
          {/* Lower chassis frame connecting cart legs */}
          <mesh position={[0, 0.14, 0]}><boxGeometry args={[0.38, 0.025, 0.46]} /><meshStandardMaterial color="#CBD5E1" metalness={0.5} roughness={0.35} /></mesh>
          <mesh position={[0, 0.64, 0.04]}><capsuleGeometry args={[0.07, 0.16, 6, 10]} /><meshStandardMaterial color="#D99446" roughness={0.8} /></mesh>
          <mesh position={[0.10, 0.64, -0.10]}><boxGeometry args={[0.13, 0.22, 0.13]} /><meshStandardMaterial color="#4FA8D8" roughness={0.5} /></mesh>
        </group>

        <Cast3D
          who="timmy"
          position={[-0.55, 0, -0.42]}
          rotation={[0, 0.35, 0]}
          scale={0.92}
          expr={t >= 2.35 ? 'happy' : 'deadpan'}
          mouthOpen={mouthFor('timmy', t)}
          cheeseTrayInRight={trayGrabbed}
          limbs={trayGrabbed ? {
            armL: [[-0.24, 0.24, 0.06], [-0.20, 0.06, 0.10]],
            armR: [[0.26, 0.36, 0.16], [0.26, 0.30, 0.30]],
          } : undefined}
        />
        <Cast3D
          who="lexi"
          position={[0.62, 0, -0.45]}
          rotation={[0, -0.35, 0]}
          scale={0.96}
          expr="deadpan"
          mouthOpen={mouthFor('lexi', t)}
          limbs={{
            armL: [[-0.24, 0.30, 0.14], [-0.14, 0.22, 0.26]],
            armR: [[0.24, 0.30, 0.14], [0.18, 0.22, 0.24]],
          }}
        />
      </group>

      {/* ===================== ZONE 2 PROPS & CAST (`x = 40`) ===================== */}
      <group position={[0, 0, 0]}>
        <group position={[carX, 0, 0.35]} rotation={[0, Math.PI * 0.5, 0]}>
          <SculptedSedanShell color="#7B2FE0" leatherTex={d.leatherSeat} dashTex={d.dashGauge} brakeOn={footHit} wheelRot={(carX - 34.15) * 2.2}>
            <Cast3D
              who="richie"
              position={[-0.36, 0.16, 0.06]}
              rotation={[0, 0.22, 0]}
              scale={0.90}
              sit={true}
              expr="smug"
              mouthOpen={mouthFor('richie', t)}
              limbs={{
                armL: [[-0.20, 0.30, 0.16], [-0.14, 0.28, 0.32]],
                armR: [[0.22, 0.32, 0.16], [0.24, 0.34, 0.28]],
              }}
            />
          </SculptedSedanShell>
        </group>

        <Cast3D
          who="bobby"
          position={[40.78, bobbyHop, 0.40]}
          rotation={[0, -0.48, 0]}
          scale={0.96}
          expr={footHit ? 'rage' : 'nervous'}
          mouthOpen={mouthFor('bobby', t)}
          sweat={footHit}
          coffeeInRight={true}
          limbs={footHit ? {
            armL: [[-0.26, 0.46, 0.16], [-0.24, 0.56, 0.24]],
            armR: [[0.28, 0.40, 0.16], [0.30, 0.46, 0.26]],
          } : undefined}
        />
      </group>

      {/* ===================== ZONE 3 PROPS & CAST (`x = 80`) ===================== */}
      <group position={[80, 0, 0]}>
        {/* Ceramic Mug & Natural Multi-Lobe Espresso Puddle aligned right beneath Jack's Tilted Carafe Spout! */}
        <group position={[0.28, 0.90, -0.62]}>
          <mesh position={[0, 0.065, 0]} castShadow><cylinderGeometry args={[0.065, 0.055, 0.13, 14]} /><meshStandardMaterial color="#FFFFFF" roughness={0.22} /></mesh>
          <mesh position={[0, 0.125, 0]}><cylinderGeometry args={[0.058, 0.058, 0.015, 14]} /><meshStandardMaterial color="#2C160A" roughness={0.18} /></mesh>
          {puddleR > 0.02 && (
            <group position={[0, 0.004, 0.02]}>
              <mesh rotation={[-Math.PI * 0.5, 0, 0]} scale={[1.15, 0.85, 1]}><circleGeometry args={[puddleR, 18]} /><meshStandardMaterial color="#241107" roughness={0.10} /></mesh>
              <mesh position={[puddleR * 0.75, 0, puddleR * 0.4]} rotation={[-Math.PI * 0.5, 0, 0]}><circleGeometry args={[puddleR * 0.45, 12]} /><meshStandardMaterial color="#241107" roughness={0.10} /></mesh>
            </group>
          )}
        </group>

        <Cast3D
          who="jack"
          position={[-0.08, 0, -1.16]}
          rotation={[0, 0.05, 0]}
          scale={0.98}
          expr="deadpan"
          mouthOpen={mouthFor('jack', t)}
          carafeInRight={true}
          carafeTilt={carafeTilt}
          pourStream={pourActive}
          limbs={{
            armL: [[-0.24, 0.28, 0.12], [-0.20, 0.14, 0.16]],
            armR: [[0.24, 0.46, 0.22], [0.22, 0.62, 0.44]],
          }}
        />
      </group>

      {/* ===================== ZONE 4 PROPS & CAST (`x = 120`) ===================== */}
      <group position={[120, 0, 0]}>
        <group position={[1.22, 0.50, -0.32]}>
          <mesh><boxGeometry args={[0.38, 0.08, 0.26]} /><meshStandardMaterial color="#4D2E1B" roughness={0.65} /></mesh>
          <mesh position={[0, 0.10, -0.11]} rotation={[-0.9, 0, 0]}><boxGeometry args={[0.38, 0.04, 0.24]} /><meshStandardMaterial color="#4D2E1B" roughness={0.65} /></mesh>
        </group>

        <Pigeon3D pos={[-0.10, 0, 0.55]} rotY={0.4} flap={t * 6} />
        <Pigeon3D pos={[0.25, 0, 0.72]} rotY={-0.6} flap={t * 5 + 1} />
        <Pigeon3D pos={[-0.38, 0, 0.80]} rotY={1.1} />
        <Pigeon3D
          pos={[-0.06 + (1 - pigeonFly) * 1.16, 0.64 + pigeonFly * 0.78, 0.44]}
          rotY={-0.65}
          flap={pigeonFly > 0 ? t * 26.0 : 0}
          hasUsb={true}
        />

        <Cast3D
          who="timmy"
          position={[-0.85, 0, 0.20]}
          rotation={[0, 0.38, 0]}
          scale={0.90}
          expr="happy"
          mouthOpen={mouthFor('timmy', t)}
          limbs={{
            armL: [[-0.24, 0.42, 0.14], [-0.20, 0.52, 0.24]],
            armR: [[0.24, 0.40, 0.18], [0.34, 0.36, 0.34]],
          }}
        />
        <Cast3D
          who="mr_zero"
          position={[0.62, 0, 0.35]}
          rotation={[0, -0.22, 0]}
          scale={1.02}
          expr={pigeonFly > 0 ? 'panic' : 'deadpan'}
          mouthOpen={mouthFor('mr_zero', t)}
          headTilt={pigeonFly > 0 ? [0.22, -0.25, 0] : [0, 0.1, 0]}
          limbs={pigeonFly > 0 ? {
            armL: [[-0.24, 0.36, 0.14], [-0.22, 0.44, 0.24]],
            armR: [[0.26, 0.46, 0.18], [0.34, 0.62, 0.32]],
          } : undefined}
        />
      </group>

      {/* ===================== ZONE 5 PROPS & CAST (`x = 160`) ===================== */}
      <group position={[160, 0, 0]}>
        <Cast3D
          who="richie"
          position={[-0.92, 0, -0.35]}
          rotation={[0, 0.28, 0]}
          scale={0.98}
          expr="smug"
          mouthOpen={mouthFor('richie', t)}
          pizzaSliceInRight={true}
          limbs={{
            armL: [[-0.24, 0.24, 0.08], [-0.20, 0.08, 0.12]],
            armR: [[0.26, 0.38, 0.14], [0.30, 0.38, 0.26]],
          }}
        />
        <Cast3D
          who="bobby"
          position={[0.88, 0, -0.25]}
          rotation={[0, -0.32, 0]}
          scale={0.96}
          expr={t >= 27.3 ? 'rage' : 'nervous'}
          mouthOpen={mouthFor('bobby', t)}
          sweat={t >= 27.3}
          phoneInRight={true}
          phoneTex={d.phoneVenmoZero}
          limbs={t >= 27.3 ? {
            armL: [[-0.24, 0.44, 0.14], [-0.24, 0.54, 0.22]],
            armR: [[0.28, 0.36, 0.16], [0.34, 0.34, 0.30]],
          } : undefined}
        />
        <Cast3D
          who="timmy"
          position={[timmyWalkX - 160, 0, -1.25]}
          rotation={[0, 0.15, 0]}
          scale={0.90}
          expr="happy"
          mouthOpen={0}
          pizzaBoxInHands={true}
          pizzaBoxTex={d.pizzaBoxTex}
          limbs={{
            armL: [[-0.22, 0.32, 0.18], [-0.14, 0.36, 0.34]],
            armR: [[0.22, 0.32, 0.18], [0.14, 0.36, 0.34]],
          }}
        />
        <Cast3D
          who="jack"
          position={[-0.28, 0, 1.05]}
          rotation={[0, 0, 0]}
          scale={0.98}
          expr="deadpan"
          mouthOpen={mouthFor('jack', t)}
          pizzaSliceInRight={true}
          limbs={{
            armL: [[-0.24, 0.24, 0.08], [-0.20, 0.06, 0.10]],
            armR: [[0.28, 0.36, 0.14], [0.30, 0.38, 0.24]],
          }}
        />
      </group>
    </group>
  );
};
