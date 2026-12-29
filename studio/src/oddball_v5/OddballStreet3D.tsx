import React, {useMemo} from 'react';
import * as THREE from 'three';
import {OA_COLORS} from './materials';

function makeLabelTexture(text: string, bg: string, fg: string, fontSize = 68): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 128);
  g.fillStyle = fg;
  g.font = `900 ${fontSize}px "Arial Black", sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 256, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Hero 3D Prop: Richie Rich's Glossy Purple & Gold Luxury Sports Coupe
 * Tilted blatantly across TWO thick shiny white painted parking stalls!
 * Includes headlight flash + amber lock-blink glow on the 0.04s chirp.
 */
export const PurpleLuxuryCar3D: React.FC<{
  position: [number, number, number];
  rotationY: number;
  scale?: number;
  chirpGlow: number; // 0..4.5 emissive boost at 0.04s..0.42s
}> = ({position, rotationY, scale = 1, chirpGlow}) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Sculpted Glossy Royal Purple Sports Coupe (tapered hood + sleek fastback cabin) */}
      <mesh position={[0, 0.39, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.35, 0.38, 1.08]} />
        <meshPhysicalMaterial
          color={OA_COLORS.richiePurple}
          roughness={0.14}
          metalness={0.28}
          clearcoat={1.0}
          clearcoatRoughness={0.08}
        />
      </mesh>
      {/* Sloped Front Hood */}
      <mesh position={[0.85, 0.44, 0]} rotation={[0, 0, -0.14]} castShadow receiveShadow>
        <boxGeometry args={[0.80, 0.26, 1.04]} />
        <meshPhysicalMaterial
          color={OA_COLORS.richiePurple}
          roughness={0.14}
          metalness={0.28}
          clearcoat={1.0}
          clearcoatRoughness={0.08}
        />
      </mesh>
      {/* Sleek Cabin Roof + Pillars */}
      <mesh position={[-0.14, 0.74, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.26, 0.30, 0.94]} />
        <meshPhysicalMaterial
          color={OA_COLORS.richiePurple}
          roughness={0.14}
          metalness={0.28}
          clearcoat={1.0}
          clearcoatRoughness={0.08}
        />
      </mesh>
      {/* Cabin Side Glass & Sloped Windshield */}
      <mesh position={[-0.14, 0.71, 0]}>
        <boxGeometry args={[1.29, 0.21, 0.96]} />
        <meshPhysicalMaterial color="#6EC2E8" roughness={0.08} metalness={0.3} clearcoat={1.0} />
      </mesh>
      <mesh position={[0.45, 0.65, 0]} rotation={[0, 0, -0.58]}>
        <boxGeometry args={[0.38, 0.22, 0.92]} />
        <meshPhysicalMaterial color="#6EC2E8" roughness={0.08} metalness={0.3} clearcoat={1.0} />
      </mesh>
      {/* Luxury Gold Trim Beltline */}
      <mesh position={[0, 0.36, 0]} castShadow>
        <boxGeometry args={[2.39, 0.068, 1.11]} />
        <meshStandardMaterial color={OA_COLORS.richieGold} metalness={0.78} roughness={0.22} />
      </mesh>
      {/* Blank Gold Medallion Crest on Door */}
      {[-0.56, 0.56].map((sz, i) => (
        <mesh key={i} position={[0, 0.39, sz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.095, 0.095, 0.025, 20]} />
          <meshStandardMaterial color={OA_COLORS.richieGold} metalness={0.82} roughness={0.2} />
        </mesh>
      ))}
      {/* 4 Wheels with Gold Rims & Tires */}
      {[
        [-0.74, 0.23, 0.53],
        [0.74, 0.23, 0.53],
        [-0.74, 0.23, -0.53],
        [0.74, 0.23, -0.53],
      ].map(([wx, wy, wz], idx) => (
        <group key={idx} position={[wx, wy, wz]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.23, 0.23, 0.16, 24]} />
            <meshStandardMaterial color="#181B20" roughness={0.78} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.125, 0.125, 0.175, 18]} />
            <meshStandardMaterial color={OA_COLORS.richieGold} metalness={0.8} roughness={0.22} />
          </mesh>
        </group>
      ))}
      {/* Headlights (Bright Bloom Flash on Lock Chirp!) */}
      {[-0.34, 0.34].map((hz, i) => (
        <mesh key={i} position={[1.21, 0.41, hz]}>
          <sphereGeometry args={[0.095, 14, 12]} />
          <meshStandardMaterial
            color="#FFF7CC"
            emissive="#FFE875"
            emissiveIntensity={0.7 + chirpGlow * 4.2}
            toneMapped={false}
          />
        </mesh>
      ))}
      {/* Amber Lock-Blink Corner Indicators */}
      {[-0.46, 0.46].map((bz, i) => (
        <mesh key={i} position={[1.19, 0.31, bz]}>
          <boxGeometry args={[0.07, 0.06, 0.11]} />
          <meshStandardMaterial
            color="#FFB020"
            emissive="#FFA500"
            emissiveIntensity={chirpGlow * 4.8}
            toneMapped={false}
          />
        </mesh>
      ))}
      {/* Red Taillights */}
      {[-0.36, 0.36].map((tz, i) => (
        <mesh key={i} position={[-1.19, 0.40, tz]}>
          <boxGeometry args={[0.05, 0.10, 0.18]} />
          <meshStandardMaterial color="#E62E2D" emissive="#FF2E2D" emissiveIntensity={0.4 + chirpGlow * 1.4} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Full 3D Oddball Avenue Late-Afternoon Downtown Street Set:
 * - Slightly damp asphalt road + thick slightly shiny painted white double parking spaces
 * - Concrete sidewalk + curb + street props (ODDBALL AVE sign, hydrant, trash can, lamp, background car)
 * - Cooler muted slate/brick facade behind Bobby (so red hoodie pops!) + warm golden JAVA JOE café behind Jack
 */
export const OddballStreet3D: React.FC<{chirpGlow: number}> = ({chirpGlow}) => {
  const texOddball = useMemo(() => makeLabelTexture('ODDBALL AVE', '#1D7A52', '#FFFFFF', 58), []);
  const texOddGoods = useMemo(() => makeLabelTexture('ODD GOODS', '#D9CBB2', '#4D3932', 74), []);
  const texJavaJoe = useMemo(() => makeLabelTexture('JAVA JOE', '#D9CBB2', '#234743', 76), []);

  return (
    <group>
      {/* Slightly Wet-Sheen Asphalt Road */}
      <mesh position={[0, -0.02, 2.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 10]} />
        <meshStandardMaterial color="#3A404A" roughness={0.42} metalness={0.14} />
      </mesh>
      {/* Dashed Yellow Road Centerline */}
      {[-4.5, -2.5, -0.5, 1.5, 3.5, 5.5].map((dx, i) => (
        <mesh key={i} position={[dx, 0.004, 4.15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.15, 0.16]} />
          <meshStandardMaterial color="#E8BC2E" roughness={0.35} />
        </mesh>
      ))}

      {/* Thick Slightly Shiny Painted White Parking Spaces (Two Stalls) */}
      {[-1.48, 0.02, 1.52].map((px, i) => (
        <mesh key={i} position={[px, 0.005, 2.25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.10, 2.15]} />
          <meshStandardMaterial color="#F2F5F8" roughness={0.30} metalness={0.08} />
        </mesh>
      ))}
      <mesh position={[0.02, 0.005, 3.30]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.10, 0.10]} />
        <meshStandardMaterial color="#F2F5F8" roughness={0.30} metalness={0.08} />
      </mesh>

      {/* Hero Crooked Purple Luxury Car Straddling the Center Line (scaled cleanly so headlights & stalls fit!) */}
      <PurpleLuxuryCar3D position={[0.02, 0, 2.22]} rotationY={-0.19} scale={0.82} chirpGlow={chirpGlow} />

      {/* Elevated Concrete Sidewalk & Curb */}
      <mesh position={[0, 0.07, -0.85]} receiveShadow castShadow>
        <boxGeometry args={[28, 0.14, 3.2]} />
        <meshStandardMaterial color="#C8CDD5" roughness={0.86} />
      </mesh>
      {/* Concrete curb lip */}
      <mesh position={[0, 0.075, 0.72]} receiveShadow castShadow>
        <boxGeometry args={[28, 0.15, 0.14]} />
        <meshStandardMaterial color="#A3AAB5" roughness={0.78} />
      </mesh>

      {/* === 3D COMMERCIAL STOREFRONTS (Unified Downtown Oddball Ave) === */}
      {/* Left Bay behind Bobby: Cooler Slate-Brick Storefront so Bobby's Red Hoodie POPS! */}
      <group position={[-1.95, 0.14, -2.55]}>
        <mesh position={[0, 2.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 4.2, 1.4]} />
          <meshStandardMaterial color="#596A7A" roughness={0.88} />
        </mesh>
        <mesh position={[0, 4.28, 0.04]} castShadow>
          <boxGeometry args={[2.95, 0.24, 1.52]} />
          <meshStandardMaterial color="#D6C8B0" roughness={0.8} />
        </mesh>
        {/* Display window + warm interior */}
        <mesh position={[0, 1.15, 0.71]}>
          <planeGeometry args={[2.1, 1.6]} />
          <meshPhysicalMaterial color="#607E91" roughness={0.12} clearcoat={0.8} />
        </mesh>
        {/* Teal Awning casting real 3D shadow */}
        <mesh position={[0, 2.25, 1.0]} rotation={[0.35, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.16, 0.85]} />
          <meshStandardMaterial color="#237D73" roughness={0.85} />
        </mesh>
      </group>

      {/* Center-Right 2-Story Brick Block (ODD GOODS + JAVA JOE behind Jack!) */}
      <group position={[1.45, 0.14, -2.65]}>
        <mesh position={[0, 2.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 5.1, 1.6]} />
          <meshStandardMaterial color="#A95B49" roughness={0.88} />
        </mesh>
        <mesh position={[0, 5.18, 0.05]} castShadow>
          <boxGeometry args={[4.35, 0.26, 1.72]} />
          <meshStandardMaterial color="#D9CBB2" roughness={0.8} />
        </mesh>
        {/* 2nd-story windows */}
        {[-1.35, -0.45, 0.45, 1.35].map((wx, i) => (
          <group key={i} position={[wx, 3.85, 0.81]}>
            <mesh>
              <planeGeometry args={[0.56, 0.92]} />
              <meshPhysicalMaterial color="#6E92A8" roughness={0.15} clearcoat={0.7} />
            </mesh>
            <mesh position={[0, -0.48, 0.04]} castShadow>
              <boxGeometry args={[0.66, 0.08, 0.10]} />
              <meshStandardMaterial color="#D9CBB2" roughness={0.8} />
            </mesh>
          </group>
        ))}

        {/* ODD GOODS Bay */}
        <group position={[-1.05, 0, 0]}>
          {texOddGoods && (
            <mesh position={[0, 2.66, 0.82]}>
              <planeGeometry args={[1.65, 0.40]} />
              <meshStandardMaterial map={texOddGoods} roughness={0.75} />
            </mesh>
          )}
          <mesh position={[0, 2.25, 1.05]} rotation={[0.35, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.85, 0.16, 0.85]} />
            <meshStandardMaterial color="#BF6258" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.05, 0.81]}>
            <planeGeometry args={[1.55, 1.8]} />
            <meshPhysicalMaterial color="#58707D" roughness={0.14} clearcoat={0.75} />
          </mesh>
        </group>

        {/* JAVA JOE Bay behind Jack (Deep Teal Awning + Warm Golden Interior) */}
        <group position={[1.05, 0, 0]}>
          {texJavaJoe && (
            <mesh position={[0, 2.66, 0.82]}>
              <planeGeometry args={[1.65, 0.40]} />
              <meshStandardMaterial map={texJavaJoe} roughness={0.75} />
            </mesh>
          )}
          <mesh position={[0, 2.25, 1.05]} rotation={[0.35, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.85, 0.16, 0.85]} />
            <meshStandardMaterial color="#1B6660" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.05, 0.81]}>
            <planeGeometry args={[1.55, 1.8]} />
            <meshStandardMaterial color="#7C6852" roughness={0.65} />
          </mesh>
          {/* Warm café interior lamp glow */}
          <mesh position={[0, 1.55, 0.83]}>
            <sphereGeometry args={[0.12, 12, 10]} />
            <meshStandardMaterial color="#FFD878" emissive="#FFBE42" emissiveIntensity={0.85} />
          </mesh>
        </group>
      </group>

      {/* Far-right building continuing the block */}
      <group position={[5.1, 0.14, -2.55]}>
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 4.4, 1.4]} />
          <meshStandardMaterial color="#8F4C3D" roughness={0.88} />
        </mesh>
      </group>

      {/* === SMALL 3D STREET PROPS (Depth + Lived-In Scale) === */}
      {/* ODDBALL AVE Street Sign (Cleanly inside Shot 1 frame!) */}
      <group position={[-1.38, 0.14, 0.25]}>
        <mesh position={[0, 1.15, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 2.3, 12]} />
          <meshStandardMaterial color="#88929E" metalness={0.5} roughness={0.45} />
        </mesh>
        {texOddball && (
          <mesh position={[0.25, 2.15, 0.045]} castShadow>
            <boxGeometry args={[0.92, 0.25, 0.04]} />
            <meshStandardMaterial map={texOddball} roughness={0.6} />
          </mesh>
        )}
      </group>

      {/* Red Fire Hydrant */}
      <group position={[-1.32, 0.14, -0.05]}>
        <mesh position={[0, 0.24, 0]} castShadow>
          <cylinderGeometry args={[0.10, 0.12, 0.48, 14]} />
          <meshStandardMaterial color="#C8383A" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.50, 0]} castShadow>
          <sphereGeometry args={[0.11, 14, 10]} />
          <meshStandardMaterial color="#C8383A" roughness={0.55} />
        </mesh>
      </group>

      {/* Rounded Street Trash Can (left foreground curb edge) */}
      <group position={[-2.2, 0.14, 0.25]}>
        <mesh position={[0, 0.36, 0]} castShadow>
          <cylinderGeometry args={[0.19, 0.17, 0.72, 16]} />
          <meshStandardMaterial color="#2D5A4C" roughness={0.75} />
        </mesh>
      </group>

      {/* Retro Streetlamp Post */}
      <group position={[2.85, 0.14, 0.32]}>
        <mesh position={[0, 1.75, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 3.5, 12]} />
          <meshStandardMaterial color="#2A3038" metalness={0.55} roughness={0.4} />
        </mesh>
        <mesh position={[0, 3.58, 0]}>
          <sphereGeometry args={[0.18, 14, 12]} />
          <meshStandardMaterial color="#FFF2B8" emissive="#FFD470" emissiveIntensity={0.65} />
        </mesh>
      </group>

      {/* Tiny Distant Background Car down the street for 3D depth */}
      <group position={[4.8, 0, 1.95]} scale={0.75}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[1.9, 0.45, 0.9]} />
          <meshStandardMaterial color="#4B728F" roughness={0.35} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[1.05, 0.30, 0.78]} />
          <meshStandardMaterial color="#4B728F" roughness={0.35} metalness={0.3} />
        </mesh>
      </group>
    </group>
  );
};
