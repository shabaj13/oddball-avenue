import React from 'react';
import * as THREE from 'three';
import {TOON_RAMP} from './PaintedTextures';

const INK = '#121117';
const IRON = '#7E6551';
const IRON_DARK = '#5C4838';

const _up = new THREE.Vector3(0, 1, 0);

const Beam: React.FC<{a: [number, number, number]; b: [number, number, number]; r?: number; col?: string}> = ({a, b, r = 0.16, col = IRON}) => {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = Math.max(0.05, dir.length());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize());
  return (
    <group position={mid} quaternion={q}>
      <mesh castShadow receiveShadow><boxGeometry args={[r * 2, len, r * 2]} /><meshToonMaterial color={col} gradientMap={TOON_RAMP} /></mesh>
      <mesh scale={[1.14, 1.01, 1.14]}><boxGeometry args={[r * 2, len, r * 2]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
    </group>
  );
};

export const EiffelTower3D: React.FC<{
  position: [number, number, number];
  forSaleTex: THREE.Texture;
  soldTex: THREE.Texture;
  showSold1: boolean;
  showSold2: boolean;
}> = ({position, forSaleTex, soldTex, showSold1, showSold2}) => {
  const baseCorners: [number, number, number][] = [
    [-3.1, 0.35, -3.1], [3.1, 0.35, -3.1], [3.1, 0.35, 3.1], [-3.1, 0.35, 3.1],
  ];
  const midCorners: [number, number, number][] = [
    [-2.4, 2.75, -2.4], [2.4, 2.75, -2.4], [2.4, 2.75, 2.4], [-2.4, 2.75, 2.4],
  ];
  const d1Corners: [number, number, number][] = [
    [-1.75, 4.9, -1.75], [1.75, 4.9, -1.75], [1.75, 4.9, 1.75], [-1.75, 4.9, 1.75],
  ];
  const d2Corners: [number, number, number][] = [
    [-0.95, 9.6, -0.95], [0.95, 9.6, -0.95], [0.95, 9.6, 0.95], [-0.95, 9.6, 0.95],
  ];
  const mid2Corners: [number, number, number][] = [
    [-1.35, 7.25, -1.35], [1.35, 7.25, -1.35], [1.35, 7.25, 1.35], [-1.35, 7.25, 1.35],
  ];

  return (
    <group position={position}>
      {baseCorners.map((bc, i) => (
        <group key={'leg' + i}>
          <mesh position={[bc[0], 0.38, bc[2]]} castShadow receiveShadow>
            <boxGeometry args={[1.25, 0.76, 1.25]} /><meshToonMaterial color="#CFC6B4" gradientMap={TOON_RAMP} />
          </mesh>
          <mesh position={[bc[0], 0.38, bc[2]]} scale={[1.05, 1.05, 1.05]}><boxGeometry args={[1.25, 0.76, 1.25]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
          <Beam a={bc} b={d1Corners[i]} r={0.25} col={IRON} />
          <Beam a={d1Corners[i]} b={d2Corners[i]} r={0.18} col={IRON_DARK} />
          <Beam a={d2Corners[i]} b={[0, 18.2, 0]} r={0.13} col={IRON} />
        </group>
      ))}

      {/* X-lattice bracing on lower & mid tiers on all 4 faces */}
      {[0, 1, 2, 3].map((i) => {
        const j = (i + 1) % 4;
        return (
          <group key={'lattice' + i}>
            <Beam a={d1Corners[i]} b={d1Corners[j]} r={0.15} col={IRON_DARK} />
            <Beam a={midCorners[i]} b={midCorners[j]} r={0.11} col={IRON} />
            <Beam a={baseCorners[i]} b={midCorners[j]} r={0.075} col={IRON_DARK} />
            <Beam a={baseCorners[j]} b={midCorners[i]} r={0.075} col={IRON_DARK} />
            <Beam a={mid2Corners[i]} b={mid2Corners[j]} r={0.10} col={IRON} />
            <Beam a={d1Corners[i]} b={mid2Corners[j]} r={0.065} col={IRON_DARK} />
            <Beam a={d1Corners[j]} b={mid2Corners[i]} r={0.065} col={IRON_DARK} />
          </group>
        );
      })}

      {/* 1st Observation Deck + Railing */}
      <mesh position={[0, 4.9, 0]} castShadow receiveShadow><boxGeometry args={[4.2, 0.52, 4.2]} /><meshToonMaterial color={IRON_DARK} gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[0, 4.9, 0]} scale={[1.03, 1.08, 1.03]}><boxGeometry args={[4.2, 0.52, 4.2]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      <mesh position={[0, 5.32, 0]}><boxGeometry args={[4.35, 0.14, 4.35]} /><meshToonMaterial color={IRON} gradientMap={TOON_RAMP} /></mesh>

      {/* 2nd Observation Deck */}
      <mesh position={[0, 9.6, 0]} castShadow receiveShadow><boxGeometry args={[2.35, 0.42, 2.35]} /><meshToonMaterial color={IRON} gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[0, 9.6, 0]} scale={[1.04, 1.08, 1.04]}><boxGeometry args={[2.35, 0.42, 2.35]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>

      {/* Upper Spire Cap + French Tricolor Flag */}
      <mesh position={[0, 18.2, 0]}><cylinderGeometry args={[0.26, 0.34, 0.45, 12]} /><meshToonMaterial color={IRON_DARK} gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[0, 19.3, 0]}><cylinderGeometry args={[0.04, 0.08, 1.9, 10]} /><meshToonMaterial color="#D5DCE6" gradientMap={TOON_RAMP} /></mesh>
      <group position={[0.45, 19.8, 0]}>
        <mesh position={[-0.24, 0, 0]}><boxGeometry args={[0.26, 0.46, 0.04]} /><meshToonMaterial color="#0055A4" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0, 0]}><boxGeometry args={[0.26, 0.46, 0.04]} /><meshToonMaterial color="#FFFFFF" gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0.24, 0, 0]}><boxGeometry args={[0.26, 0.46, 0.04]} /><meshToonMaterial color="#EF4135" gradientMap={TOON_RAMP} /></mesh>
      </group>

      {/* Giant FOR SALE / SOLD! price placard on South-West Tower Leg (Richie's scam) */}
      <group position={[-2.35, 2.05, 3.35]} rotation={[0, -0.25, 0.04]}>
        <mesh castShadow><boxGeometry args={[1.55, 0.82, 0.08]} /><meshBasicMaterial color={INK} /></mesh>
        <mesh position={[0, 0, 0.045]}><planeGeometry args={[1.48, 0.76]} /><meshBasicMaterial map={showSold1 ? soldTex : forSaleTex} /></mesh>
      </group>

      {/* Second SOLD! price placard on East Tower Leg (Bobby's scam) */}
      {showSold2 && (
        <group position={[2.35, 2.05, 3.35]} rotation={[0, 0.25, -0.04]}>
          <mesh castShadow><boxGeometry args={[1.55, 0.82, 0.08]} /><meshBasicMaterial color={INK} /></mesh>
          <mesh position={[0, 0, 0.045]}><planeGeometry args={[1.48, 0.76]} /><meshBasicMaterial map={soldTex} /></mesh>
        </group>
      )}
    </group>
  );
};
