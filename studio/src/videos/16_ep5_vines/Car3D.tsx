import React, {useMemo} from 'react';
import * as THREE from 'three';

const INK = '#131218';

function createSedanLowerGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-2.02, 0.28);
  s.lineTo(-1.68, 0.28);
  s.absarc(-1.28, 0.30, 0.40, Math.PI, 0, true);
  s.lineTo(-0.88, 0.28);
  s.lineTo(0.88, 0.28);
  s.absarc(1.28, 0.30, 0.40, Math.PI, 0, true);
  s.lineTo(1.72, 0.28);
  s.quadraticCurveTo(2.10, 0.30, 2.08, 0.56);
  s.quadraticCurveTo(2.04, 0.72, 1.65, 0.77);
  s.lineTo(0.82, 0.84);
  s.lineTo(0.70, 0.74);
  s.lineTo(-0.86, 0.74);
  s.lineTo(-0.96, 0.86);
  s.lineTo(-1.84, 0.82);
  s.quadraticCurveTo(-2.08, 0.78, -2.06, 0.44);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {depth: 1.64, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.05, bevelSegments: 3, curveSegments: 16});
  g.translate(0, 0, -0.82);
  return g;
}

function createSedanRoofGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.88, 1.48);
  s.quadraticCurveTo(-0.10, 1.60, 0.46, 1.54);
  s.quadraticCurveTo(0.66, 1.52, 0.72, 1.44);
  s.lineTo(-0.90, 1.44);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 1.50, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 3});
  g.translate(0, 0, -0.75);
  return g;
}

export const Wheel3D: React.FC<{pos: [number, number, number]; rotX: number}> = ({pos, rotX}) => (
  <group position={pos} rotation={[rotX, 0, Math.PI * 0.5]}>
    <mesh castShadow><cylinderGeometry args={[0.33, 0.33, 0.22, 24]} /><meshStandardMaterial color="#1E2026" roughness={0.85} metalness={0.05} /></mesh>
    <mesh position={[0, 0.115, 0]}><cylinderGeometry args={[0.21, 0.21, 0.024, 20]} /><meshStandardMaterial color="#DCE4EE" roughness={0.22} metalness={0.35} /></mesh>
    {/* Sleek 5-Spoke Alloy Rim + Center Hub Cap (much more realistic than plain X!) */}
    {[0, 1, 2, 3, 4].map((k) => (
      <mesh key={k} position={[Math.sin(k * Math.PI * 0.4) * 0.10, 0.132, Math.cos(k * Math.PI * 0.4) * 0.10]} rotation={[0, k * Math.PI * 0.4, 0]}>
        <boxGeometry args={[0.028, 0.016, 0.19]} />
        <meshStandardMaterial color="#252832" roughness={0.4} />
      </mesh>
    ))}
    <mesh position={[0, 0.136, 0]}><cylinderGeometry args={[0.048, 0.048, 0.02, 12]} /><meshStandardMaterial color="#F2B705" roughness={0.25} metalness={0.45} /></mesh>
  </group>
);

export const SculptedSedanShell: React.FC<{
  color: string;
  leatherTex: THREE.Texture;
  dashTex: THREE.Texture;
  brakeOn?: boolean;
  wheelRot: number;
  children?: React.ReactNode;
}> = ({color, leatherTex, dashTex, brakeOn = false, wheelRot, children}) => {
  const lowerGeo = useMemo(() => createSedanLowerGeo(), []);
  const roofGeo = useMemo(() => createSedanRoofGeo(), []);

  return (
    <group>
      <group rotation={[0, -Math.PI * 0.5, 0]}>
        <mesh geometry={lowerGeo} castShadow receiveShadow>
          <meshPhysicalMaterial color={color} roughness={0.14} metalness={0.18} clearcoat={1.0} clearcoatRoughness={0.08} />
        </mesh>
        <mesh geometry={roofGeo}>
          <meshPhysicalMaterial color={color} roughness={0.14} metalness={0.18} clearcoat={1.0} clearcoatRoughness={0.08} />
        </mesh>
      </group>

      {/* Real open driver cabin floor + seat backs + tinted front windshield */}
      <mesh position={[0, 0.34, -0.05]} receiveShadow><boxGeometry args={[1.48, 0.08, 1.62]} /><meshStandardMaterial color="#1D1F26" roughness={0.85} /></mesh>
      <mesh position={[-0.78, 0.56, -0.06]} receiveShadow><boxGeometry args={[0.08, 0.42, 1.56]} /><meshStandardMaterial color="#27242A" roughness={0.75} /></mesh>
      <mesh position={[0.78, 0.56, -0.06]} receiveShadow><boxGeometry args={[0.08, 0.42, 1.56]} /><meshStandardMaterial color="#27242A" roughness={0.75} /></mesh>

      {/* Chrome grille & bumpers */}
      <mesh position={[0, 0.46, 2.13]}><boxGeometry args={[1.04, 0.18, 0.05]} /><meshStandardMaterial color="#252932" roughness={0.35} metalness={0.35} /></mesh>
      <mesh position={[0, 0.30, 2.14]}><boxGeometry args={[1.66, 0.08, 0.06]} /><meshStandardMaterial color="#E6EDF5" roughness={0.18} metalness={0.42} /></mesh>
      {[-0.68, 0.68].map((hx, i) => (
        <mesh key={i} position={[hx, 0.56, 2.13]}><boxGeometry args={[0.32, 0.14, 0.05]} /><meshStandardMaterial color="#FFF7CE" emissive="#FFEFA8" emissiveIntensity={0.65} /></mesh>
      ))}
      {[-0.66, 0.66].map((tx, i) => (
        <mesh key={i} position={[tx, 0.66, -2.11]}>
          <boxGeometry args={[0.38, 0.14, 0.05]} />
          <meshStandardMaterial color={brakeOn ? '#FF2A3C' : '#9E1220'} emissive={brakeOn ? '#FF1E32' : '#000'} emissiveIntensity={brakeOn ? 1.5 : 0} />
        </mesh>
      ))}

      <mesh position={[0, 1.43, -0.14]} rotation={[Math.PI * 0.5, 0, 0]}><planeGeometry args={[1.44, 1.56]} /><meshStandardMaterial color="#BA8D6D" roughness={0.75} /></mesh>
      {[[-0.75, 1.12, 0.68, -0.42], [0.75, 1.12, 0.68, -0.42], [-0.75, 1.12, -0.92, 0.34], [0.75, 1.12, -0.92, 0.34]].map(([px, py, pz, rx], i) => (
        <mesh key={i} position={[px, py, pz]} rotation={[rx, 0, 0]}><boxGeometry args={[0.08, 0.78, 0.08]} /><meshStandardMaterial color={color} roughness={0.22} metalness={0.15} /></mesh>
      ))}
      <mesh position={[0, 1.12, 0.69]} rotation={[-0.42, 0, 0]}><planeGeometry args={[1.44, 0.74]} /><meshPhysicalMaterial color="#D6EEFF" transparent opacity={0.16} roughness={0.04} side={THREE.DoubleSide} depthWrite={false} /></mesh>

      {[-0.38, 0.38].map((sx, i) => (
        <group key={i} position={[sx, 0.38, -0.05]}>
          <mesh position={[0, 0.08, 0.14]} receiveShadow><boxGeometry args={[0.52, 0.15, 0.50]} /><meshStandardMaterial map={leatherTex} roughness={0.65} /></mesh>
          <mesh position={[0, 0.45, -0.10]} rotation={[-0.14, 0, 0]} receiveShadow><boxGeometry args={[0.50, 0.64, 0.13]} /><meshStandardMaterial map={leatherTex} roughness={0.65} /></mesh>
        </group>
      ))}

      <mesh position={[0, 0.74, 0.66]} receiveShadow><boxGeometry args={[1.48, 0.30, 0.38]} /><meshStandardMaterial color="#23252C" roughness={0.7} /></mesh>
      <mesh position={[-0.28, 0.82, 0.46]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.74, 0.22]} /><meshBasicMaterial map={dashTex} /></mesh>

      <group position={[-0.38, 0.88, 0.46]} rotation={[0.42, 0, 0]}>
        <mesh><torusGeometry args={[0.175, 0.028, 12, 26]} /><meshStandardMaterial color="#181A20" roughness={0.5} /></mesh>
        <mesh><boxGeometry args={[0.32, 0.036, 0.024]} /><meshStandardMaterial color="#181A20" roughness={0.5} /></mesh>
      </group>

      <Wheel3D pos={[-0.86, 0.33, 1.28]} rotX={wheelRot} />
      <Wheel3D pos={[0.86, 0.33, 1.28]} rotX={wheelRot} />
      <Wheel3D pos={[-0.86, 0.33, -1.28]} rotX={wheelRot} />
      <Wheel3D pos={[0.86, 0.33, -1.28]} rotX={wheelRot} />

      {/* Driver seated cleanly INSIDE open cabin */}
      {children}
      <mesh visible={false}><boxGeometry args={[0.01, 0.01, 0.01]} /><meshBasicMaterial color={INK} /></mesh>
    </group>
  );
};
