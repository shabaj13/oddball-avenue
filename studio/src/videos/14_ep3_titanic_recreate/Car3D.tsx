import React, {useMemo} from 'react';
import * as THREE from 'three';
import {TOON_RAMP} from './PaintedTextures';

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
    <mesh castShadow><cylinderGeometry args={[0.33, 0.33, 0.22, 22]} /><meshToonMaterial color="#20222A" gradientMap={TOON_RAMP} /></mesh>
    <mesh scale={[1.07, 1.05, 1.07]}><cylinderGeometry args={[0.33, 0.33, 0.22, 22]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    <mesh position={[0, 0.115, 0]}><cylinderGeometry args={[0.20, 0.20, 0.025, 18]} /><meshPhysicalMaterial color="#DCE2EC" roughness={0.25} metalness={0.55} /></mesh>
    <mesh position={[0, 0.132, 0]}><boxGeometry args={[0.32, 0.015, 0.045]} /><meshBasicMaterial color="#181A20" /></mesh>
    <mesh position={[0, 0.132, 0]} rotation={[0, Math.PI * 0.5, 0]}><boxGeometry args={[0.32, 0.015, 0.045]} /><meshBasicMaterial color="#181A20" /></mesh>
  </group>
);

export const SculptedSedanShell: React.FC<{
  color: string;
  leatherTex: THREE.Texture;
  dashTex: THREE.Texture;
  brakeOn?: boolean;
  wheelRot: number;
}> = ({color, leatherTex, dashTex, brakeOn = false, wheelRot}) => {
  const lowerGeo = useMemo(() => createSedanLowerGeo(), []);
  const roofGeo = useMemo(() => createSedanRoofGeo(), []);

  return (
    <group>
      <group rotation={[0, -Math.PI * 0.5, 0]}>
        <mesh geometry={lowerGeo} castShadow receiveShadow>
          <meshPhysicalMaterial color={color} roughness={0.22} metalness={0.12} clearcoat={0.85} clearcoatRoughness={0.15} />
        </mesh>
        <mesh geometry={lowerGeo} scale={[1.015, 1.025, 1.02]}><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
        <mesh geometry={roofGeo}>
          <meshPhysicalMaterial color={color} roughness={0.22} metalness={0.12} clearcoat={0.85} clearcoatRoughness={0.15} />
        </mesh>
        <mesh geometry={roofGeo} scale={[1.015, 1.03, 1.02]}><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      </group>

      <mesh position={[0, 0.34, -0.05]} receiveShadow><boxGeometry args={[1.48, 0.08, 1.62]} /><meshToonMaterial color="#1D1F26" gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[-0.78, 0.56, -0.06]} receiveShadow><boxGeometry args={[0.08, 0.42, 1.56]} /><meshToonMaterial color="#27242A" gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[0.78, 0.56, -0.06]} receiveShadow><boxGeometry args={[0.08, 0.42, 1.56]} /><meshToonMaterial color="#27242A" gradientMap={TOON_RAMP} /></mesh>

      <mesh position={[0, 0.46, 2.13]}><boxGeometry args={[1.04, 0.18, 0.05]} /><meshPhysicalMaterial color="#1B1E26" roughness={0.4} metalness={0.5} /></mesh>
      <mesh position={[0, 0.30, 2.14]}><boxGeometry args={[1.66, 0.08, 0.06]} /><meshPhysicalMaterial color="#D5DCE6" roughness={0.2} metalness={0.75} /></mesh>
      {[-0.68, 0.68].map((hx, i) => (
        <mesh key={i} position={[hx, 0.56, 2.13]}><boxGeometry args={[0.32, 0.14, 0.05]} /><meshStandardMaterial color="#FFF7CE" emissive="#FFEFA8" emissiveIntensity={0.45} /></mesh>
      ))}
      {[-0.66, 0.66].map((tx, i) => (
        <mesh key={i} position={[tx, 0.66, -2.11]}>
          <boxGeometry args={[0.38, 0.14, 0.05]} />
          <meshStandardMaterial color={brakeOn ? '#FF2A3C' : '#9E1220'} emissive={brakeOn ? '#FF1E32' : '#000'} emissiveIntensity={brakeOn ? 1.4 : 0} />
        </mesh>
      ))}

      <mesh position={[0, 1.43, -0.14]} rotation={[Math.PI * 0.5, 0, 0]}><planeGeometry args={[1.44, 1.56]} /><meshToonMaterial color="#BA8D6D" gradientMap={TOON_RAMP} /></mesh>
      {[[-0.75, 1.12, 0.68, -0.42], [0.75, 1.12, 0.68, -0.42], [-0.75, 1.12, -0.92, 0.34], [0.75, 1.12, -0.92, 0.34]].map(([px, py, pz, rx], i) => (
        <mesh key={i} position={[px, py, pz]} rotation={[rx, 0, 0]}><boxGeometry args={[0.08, 0.78, 0.08]} /><meshToonMaterial color={color} gradientMap={TOON_RAMP} /></mesh>
      ))}
      <mesh position={[0, 1.12, 0.69]} rotation={[-0.42, 0, 0]}><planeGeometry args={[1.44, 0.74]} /><meshPhysicalMaterial color="#D6EEFF" transparent opacity={0.18} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} /></mesh>

      {[-0.38, 0.38].map((sx, i) => (
        <group key={i} position={[sx, 0.38, -0.05]}>
          <mesh position={[0, 0.08, 0.14]} receiveShadow><boxGeometry args={[0.52, 0.15, 0.50]} /><meshToonMaterial map={leatherTex} gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 0.45, -0.10]} rotation={[-0.14, 0, 0]} receiveShadow><boxGeometry args={[0.50, 0.64, 0.13]} /><meshToonMaterial map={leatherTex} gradientMap={TOON_RAMP} /></mesh>
        </group>
      ))}

      <mesh position={[0, 0.74, 0.66]} receiveShadow><boxGeometry args={[1.48, 0.30, 0.38]} /><meshToonMaterial color="#23252C" gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[-0.28, 0.82, 0.46]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.74, 0.22]} /><meshBasicMaterial map={dashTex} /></mesh>

      <group position={[-0.38, 0.88, 0.46]} rotation={[0.42, 0, 0]}>
        <mesh><torusGeometry args={[0.175, 0.028, 12, 26]} /><meshToonMaterial color="#181A20" gradientMap={TOON_RAMP} /></mesh>
        <mesh><boxGeometry args={[0.32, 0.036, 0.024]} /><meshToonMaterial color="#181A20" gradientMap={TOON_RAMP} /></mesh>
      </group>

      <Wheel3D pos={[-0.86, 0.33, 1.28]} rotX={wheelRot} />
      <Wheel3D pos={[0.86, 0.33, 1.28]} rotX={wheelRot} />
      <Wheel3D pos={[-0.86, 0.33, -1.28]} rotX={wheelRot} />
      <Wheel3D pos={[0.86, 0.33, -1.28]} rotX={wheelRot} />
    </group>
  );
};
