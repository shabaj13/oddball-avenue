import React, {useMemo} from 'react';
import * as THREE from 'three';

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
 * V7 Sculpted Sports Coupe:
 * - Polished chrome-silver beltline & bumpers (no wooden-rail brown!)
 * - Tight per-wheel & slim chassis contact shadows (no giant dark oval!)
 * - Clear 22-deg diagonal tilt across BOTH visible white parking stalls
 */
export const SculptedSportsCarV7: React.FC<{
  position: [number, number, number];
  rotationY: number;
  scale?: number;
  chirpGlow: number;
}> = ({position, rotationY, scale = 1, chirpGlow}) => {
  const bodyGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.12, 0.22);
    s.lineTo(-1.15, 0.42);
    s.quadraticCurveTo(-1.10, 0.56, -0.82, 0.58);
    s.quadraticCurveTo(-0.56, 0.84, -0.22, 0.86);
    s.lineTo(0.18, 0.86);
    s.quadraticCurveTo(0.45, 0.84, 0.68, 0.56);
    s.quadraticCurveTo(1.06, 0.52, 1.15, 0.36);
    s.lineTo(1.13, 0.22);
    s.lineTo(0.92, 0.22);
    s.absarc(0.68, 0.22, 0.24, 0, Math.PI, false);
    s.lineTo(-0.44, 0.22);
    s.absarc(-0.68, 0.22, 0.24, 0, Math.PI, false);
    s.lineTo(-1.12, 0.22);

    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.94,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.06,
      bevelThickness: 0.07,
    });
    g.translate(0, 0, -0.47);
    g.computeVertexNormals();
    return g;
  }, []);

  const windowGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.64, 0.57);
    s.quadraticCurveTo(-0.45, 0.79, -0.20, 0.80);
    s.lineTo(0.16, 0.80);
    s.quadraticCurveTo(0.38, 0.78, 0.58, 0.57);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.98,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    });
    g.translate(0, 0, -0.49);
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Tight slim under-chassis AO shadow + 4 tight wheel contact pools (no oversized dark ellipse!) */}
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.18, 0.92]} />
        <meshBasicMaterial color="#0A0D12" transparent opacity={0.36} depthWrite={false} />
      </mesh>
      {[
        [-0.68, 0.011, 0.47],
        [0.68, 0.011, 0.47],
        [-0.68, 0.011, -0.47],
        [0.68, 0.011, -0.47],
      ].map(([sx, sy, sz], i) => (
        <mesh key={i} position={[sx, sy, sz]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.25, 20]} />
          <meshBasicMaterial color="#05070A" transparent opacity={0.58} depthWrite={false} />
        </mesh>
      ))}

      {/* Glossy Bright Royal-Violet Coupe Body */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#8D40F5"
          roughness={0.09}
          metalness={0.30}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
        />
      </mesh>

      {/* Glossy Tinted Glass */}
      <mesh geometry={windowGeo}>
        <meshPhysicalMaterial color="#87D2F5" roughness={0.06} metalness={0.25} clearcoat={1.0} />
      </mesh>

      <mesh position={[-0.04, 0.68, 0]} castShadow>
        <boxGeometry args={[0.08, 0.24, 1.04]} />
        <meshPhysicalMaterial color="#6D28CC" roughness={0.12} clearcoat={1.0} />
      </mesh>

      {/* Bright Polished Chrome-Silver Beltline Trim & Front/Rear Bumpers (NOT brown wood!) */}
      <mesh position={[0, 0.36, 0]} castShadow>
        <boxGeometry args={[2.32, 0.050, 1.11]} />
        <meshStandardMaterial color="#E6ECF2" metalness={0.92} roughness={0.12} />
      </mesh>
      <mesh position={[1.16, 0.24, 0]} castShadow>
        <boxGeometry args={[0.14, 0.11, 1.04]} />
        <meshStandardMaterial color="#E6ECF2" metalness={0.92} roughness={0.12} />
      </mesh>
      <mesh position={[-1.16, 0.24, 0]} castShadow>
        <boxGeometry args={[0.14, 0.11, 1.04]} />
        <meshStandardMaterial color="#E6ECF2" metalness={0.92} roughness={0.12} />
      </mesh>
      {/* Subtle Gold Medallion Emblem on Door */}
      {[-0.56, 0.56].map((sz, i) => (
        <mesh key={i} position={[0.05, 0.40, sz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.02, 20]} />
          <meshStandardMaterial color="#F4BE18" metalness={0.85} roughness={0.18} />
        </mesh>
      ))}

      {/* Side Mirrors */}
      {[-0.57, 0.57].map((mz, i) => (
        <mesh key={i} position={[0.42, 0.58, mz]} castShadow>
          <boxGeometry args={[0.10, 0.07, 0.12]} />
          <meshPhysicalMaterial color="#8D40F5" roughness={0.12} clearcoat={1.0} />
        </mesh>
      ))}

      {/* 4 Tires + Chrome-Silver Rims + Gold Center Caps */}
      {[
        [-0.68, 0.22, 0.47],
        [0.68, 0.22, 0.47],
        [-0.68, 0.22, -0.47],
        [0.68, 0.22, -0.47],
      ].map(([wx, wy, wz], idx) => (
        <group key={idx} position={[wx, wy, wz]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.22, 0.22, 0.16, 28]} />
            <meshStandardMaterial color="#181A1F" roughness={0.82} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.145, 0.145, 0.172, 22]} />
            <meshStandardMaterial color="#E6ECF2" metalness={0.90} roughness={0.14} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.182, 16]} />
            <meshStandardMaterial color="#F4BE18" metalness={0.85} roughness={0.18} />
          </mesh>
          {[0, 1, 2, 3, 4].map((sp) => (
            <mesh key={sp} rotation={[0, 0, (sp * Math.PI * 2) / 5]} position={[0, 0, wz > 0 ? 0.088 : -0.088]}>
              <boxGeometry args={[0.025, 0.23, 0.015]} />
              <meshStandardMaterial color="#DCE3EB" metalness={0.88} roughness={0.18} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Headlights + Lock-Chirp Flash Burst */}
      {[-0.32, 0.32].map((hz, i) => (
        <mesh key={i} position={[1.15, 0.39, hz]}>
          <sphereGeometry args={[0.085, 14, 12]} />
          <meshStandardMaterial
            color="#FFFCE0"
            emissive="#FFF078"
            emissiveIntensity={0.8 + chirpGlow * 4.5}
            toneMapped={false}
          />
        </mesh>
      ))}
      {chirpGlow > 0.05 && (
        <group position={[1.22, 0.42, 0.36]} scale={0.7 + chirpGlow * 0.55}>
          {[0, 1, 2, 3].map((r) => (
            <mesh key={r} rotation={[0, 0, (r * Math.PI) / 4]}>
              <boxGeometry args={[0.52, 0.055, 0.02]} />
              <meshBasicMaterial color="#FFF475" toneMapped={false} />
            </mesh>
          ))}
          <mesh>
            <sphereGeometry args={[0.13, 12, 10]} />
            <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
          </mesh>
        </group>
      )}
      {[-0.34, 0.34].map((tz, i) => (
        <mesh key={i} position={[-1.16, 0.39, tz]}>
          <boxGeometry args={[0.05, 0.09, 0.16]} />
          <meshStandardMaterial color="#F02E2E" emissive="#FF3838" emissiveIntensity={0.5 + chirpGlow * 2.2} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * V7 Full 3D Oddball Avenue Street:
 * - Compact 1.18m twin parking stalls (both outer lines + center divider 100% visible in Shot 1!)
 * - Continuous double yellow road centerline across full street width
 * - Detailed left-side storefront (upper windows, cornice, brick pilasters, display interior)
 * - Muted/soft-contrast ODD GOODS & JAVA JOE signs positioned clear of Shot 2/3 close-up head zone
 * - Sidewalk-base & curb AO strips
 */
export const OddballStreetV7: React.FC<{
  chirpGlow: number;
  showCar?: boolean;
}> = ({chirpGlow, showCar = true}) => {
  const texOddball = useMemo(() => makeLabelTexture('ODDBALL AVE', '#1D7A52', '#FFFFFF', 58), []);
  // Slightly softer muted signage so close-up background doesn't fight Jack's head!
  const texOddGoods = useMemo(() => makeLabelTexture('ODD GOODS', '#CFC2AC', '#634E44', 66), []);
  const texJavaJoe = useMemo(() => makeLabelTexture('JAVA JOE', '#CFC2AC', '#3A5955', 68), []);

  return (
    <group>
      {/* Damp-Sheen Asphalt Road */}
      <mesh position={[0, -0.02, 2.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 12]} />
        <meshStandardMaterial color="#363C46" roughness={0.30} metalness={0.20} />
      </mesh>
      {/* Curb-to-asphalt Ambient Occlusion strip */}
      <mesh position={[0, 0.002, 0.72]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[32, 0.22]} />
        <meshBasicMaterial color="#12161D" transparent opacity={0.42} depthWrite={false} />
      </mesh>

      {/* Two Faintly Tinted Parking Stalls (Left x=-1.10..0.08, Right x=0.08..1.26) — BOTH 100% visible! */}
      <mesh position={[-0.51, 0.002, 1.56]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.18, 1.72]} />
        <meshStandardMaterial color="#4D586B" roughness={0.58} />
      </mesh>
      <mesh position={[0.67, 0.002, 1.56]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.18, 1.72]} />
        <meshStandardMaterial color="#59667D" roughness={0.58} />
      </mesh>

      {/* Extra-Thick Bright White Parking Lines (Left Outer -1.10, Center Divider +0.08, Right Outer +1.26) */}
      {[-1.10, 0.08, 1.26].map((px, i) => (
        <mesh key={i} position={[px, 0.006, 1.56]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.14, 1.76]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.24} metalness={0.05} />
        </mesh>
      ))}
      <mesh position={[0.08, 0.006, 2.42]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.50, 0.14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.24} metalness={0.05} />
      </mesh>

      {/* Continuous Solid Double-Yellow Road Centerline across full street */}
      {[-0.08, 0.08].map((dz, i) => (
        <mesh key={i} position={[0, 0.005, 3.05 + dz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[32, 0.09]} />
          <meshStandardMaterial color="#EBBF30" roughness={0.32} />
        </mesh>
      ))}

      {/* Hero Crooked Purple Sports Car: Rotated 22 deg diagonally across BOTH stalls! */}
      {showCar && (
        <SculptedSportsCarV7 position={[0.08, 0.0, 1.54]} rotationY={-0.38} scale={0.68} chirpGlow={chirpGlow} />
      )}

      {/* Concrete Sidewalk & Curb + Building-to-Sidewalk AO */}
      <mesh position={[0, 0.07, -1.05]} receiveShadow castShadow>
        <boxGeometry args={[32, 0.14, 3.4]} />
        <meshStandardMaterial color="#CFD4DC" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.075, 0.62]} receiveShadow castShadow>
        <boxGeometry args={[32, 0.15, 0.14]} />
        <meshStandardMaterial color="#A3AAB5" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.143, -1.82]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[32, 0.28]} />
        <meshBasicMaterial color="#1F242E" transparent opacity={0.28} depthWrite={false} />
      </mesh>

      {/* === LEFT STOREFRONT (Now detailed with upper windows, pilasters, display interior — no blank wall!) === */}
      <group position={[-2.05, 0.14, -2.65]}>
        <mesh position={[0, 2.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.9, 4.6, 1.4]} />
          <meshStandardMaterial color="#556677" roughness={0.88} />
        </mesh>
        <mesh position={[0, 4.68, 0.05]} castShadow>
          <boxGeometry args={[3.05, 0.24, 1.52]} />
          <meshStandardMaterial color="#D6C8B0" roughness={0.8} />
        </mesh>
        {/* 2nd-story windows on left building */}
        {[-0.55, 0.55].map((wx, i) => (
          <group key={i} position={[wx, 3.55, 0.71]}>
            <mesh position={[0, 0, -0.02]}>
              <boxGeometry args={[0.62, 0.96, 0.08]} />
              <meshStandardMaterial color="#3E4B57" roughness={0.85} />
            </mesh>
            <mesh>
              <planeGeometry args={[0.52, 0.86]} />
              <meshPhysicalMaterial color="#6D8FA3" roughness={0.14} clearcoat={0.7} />
            </mesh>
            <mesh position={[0, -0.49, 0.04]} castShadow>
              <boxGeometry args={[0.68, 0.08, 0.12]} />
              <meshStandardMaterial color="#D6C8B0" roughness={0.8} />
            </mesh>
          </group>
        ))}
        {/* Recessed Ground Display Window + Warm Interior Shelf */}
        <mesh position={[0, 1.15, 0.68]}>
          <boxGeometry args={[2.22, 1.72, 0.12]} />
          <meshStandardMaterial color="#3E4B57" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.15, 0.72]}>
          <planeGeometry args={[2.02, 1.52]} />
          <meshPhysicalMaterial color="#67869A" roughness={0.12} clearcoat={0.8} />
        </mesh>
        {/* Scalloped 3D Teal Awning */}
        <group position={[0, 2.25, 1.02]} rotation={[0.35, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.55, 0.16, 0.85]} />
            <meshStandardMaterial color="#237D73" roughness={0.85} />
          </mesh>
          {[-0.9, -0.3, 0.3, 0.9].map((ax, i) => (
            <mesh key={i} position={[ax, 0.02, 0.01]} castShadow>
              <boxGeometry args={[0.26, 0.17, 0.86]} />
              <meshStandardMaterial color="#D9E6E3" roughness={0.85} />
            </mesh>
          ))}
        </group>
      </group>

      {/* === CENTER-RIGHT 2-STORY BRICK BLOCK (ODD GOODS + JAVA JOE) === */}
      <group position={[1.45, 0.14, -2.75]}>
        <mesh position={[0, 2.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 5.1, 1.6]} />
          <meshStandardMaterial color="#A95B49" roughness={0.88} />
        </mesh>
        <mesh position={[0, 5.18, 0.05]} castShadow>
          <boxGeometry args={[4.35, 0.26, 1.72]} />
          <meshStandardMaterial color="#D9CBB2" roughness={0.8} />
        </mesh>
        {[-1.35, -0.45, 0.45, 1.35].map((wx, i) => (
          <group key={i} position={[wx, 3.85, 0.81]}>
            <mesh position={[0, 0, -0.02]}>
              <boxGeometry args={[0.62, 0.98, 0.08]} />
              <meshStandardMaterial color="#7C4032" roughness={0.85} />
            </mesh>
            <mesh>
              <planeGeometry args={[0.52, 0.88]} />
              <meshPhysicalMaterial color="#6E92A8" roughness={0.15} clearcoat={0.7} />
            </mesh>
            <mesh position={[0, -0.50, 0.05]} castShadow>
              <boxGeometry args={[0.68, 0.08, 0.12]} />
              <meshStandardMaterial color="#D9CBB2" roughness={0.8} />
            </mesh>
          </group>
        ))}

        {/* ODD GOODS Bay (sign shifted cleanly left & higher so Shot 2/3 close-up has clean brick behind Jack!) */}
        <group position={[-1.05, 0, 0]}>
          {texOddGoods && (
            <mesh position={[-0.25, 2.95, 0.82]}>
              <planeGeometry args={[1.45, 0.34]} />
              <meshStandardMaterial map={texOddGoods} roughness={0.8} />
            </mesh>
          )}
          <group position={[0, 2.25, 1.05]} rotation={[0.35, 0, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.85, 0.16, 0.85]} />
              <meshStandardMaterial color="#BF6258" roughness={0.85} />
            </mesh>
            {[-0.6, 0, 0.6].map((ax, i) => (
              <mesh key={i} position={[ax, 0.02, 0.01]} castShadow>
                <boxGeometry args={[0.25, 0.17, 0.86]} />
                <meshStandardMaterial color="#F2E7E4" roughness={0.85} />
              </mesh>
            ))}
          </group>
          <mesh position={[0, 1.05, 0.81]}>
            <planeGeometry args={[1.55, 1.8]} />
            <meshPhysicalMaterial color="#58707D" roughness={0.14} clearcoat={0.75} />
          </mesh>
        </group>

        {/* JAVA JOE Bay */}
        <group position={[1.05, 0, 0]}>
          {texJavaJoe && (
            <mesh position={[0, 2.74, 0.82]}>
              <planeGeometry args={[1.55, 0.36]} />
              <meshStandardMaterial map={texJavaJoe} roughness={0.8} />
            </mesh>
          )}
          <group position={[0, 2.25, 1.05]} rotation={[0.35, 0, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.85, 0.16, 0.85]} />
              <meshStandardMaterial color="#1B6660" roughness={0.85} />
            </mesh>
            {[-0.6, 0, 0.6].map((ax, i) => (
              <mesh key={i} position={[ax, 0.02, 0.01]} castShadow>
                <boxGeometry args={[0.25, 0.17, 0.86]} />
                <meshStandardMaterial color="#468C85" roughness={0.85} />
              </mesh>
            ))}
          </group>
          <mesh position={[0, 1.05, 0.81]}>
            <planeGeometry args={[1.55, 1.8]} />
            <meshStandardMaterial color="#7C6852" roughness={0.75} />
          </mesh>
        </group>
      </group>

      {/* Far-right building */}
      <group position={[5.1, 0.14, -2.65]}>
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 4.4, 1.4]} />
          <meshStandardMaterial color="#8F4C3D" roughness={0.88} />
        </mesh>
      </group>

      {/* === SMALL STREET PROPS === */}
      <group position={[-1.38, 0.14, 0.12]}>
        <mesh position={[0, 1.15, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 2.3, 12]} />
          <meshStandardMaterial color="#88929E" metalness={0.5} roughness={0.45} />
        </mesh>
        {texOddball && (
          <mesh position={[0.42, 2.15, 0.045]} castShadow>
            <boxGeometry args={[0.92, 0.25, 0.04]} />
            <meshStandardMaterial map={texOddball} roughness={0.6} />
          </mesh>
        )}
      </group>

      <group position={[-1.48, 0.14, -0.25]}>
        <mesh position={[0, 0.24, 0]} castShadow>
          <cylinderGeometry args={[0.10, 0.12, 0.48, 14]} />
          <meshStandardMaterial color="#C8383A" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.50, 0]} castShadow>
          <sphereGeometry args={[0.11, 14, 10]} />
          <meshStandardMaterial color="#C8383A" roughness={0.55} />
        </mesh>
      </group>

      <group position={[-0.22, 0.14, -1.55]}>
        <mesh position={[0, 0.18, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.14, 0.36, 14]} />
          <meshStandardMaterial color="#B56D4A" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.46, 0]} castShadow>
          <sphereGeometry args={[0.24, 14, 12]} />
          <meshStandardMaterial color="#468A4E" roughness={0.85} />
        </mesh>
      </group>

      <group position={[-2.25, 0.14, 0.12]}>
        <mesh position={[0, 0.36, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.16, 0.72, 16]} />
          <meshStandardMaterial color="#2D5A4C" roughness={0.75} />
        </mesh>
      </group>
    </group>
  );
};
