import React from 'react';
import * as THREE from 'three';
import type {Viseme} from '../oddball_v2/MouthViseme';

/**
 * Reusable 3D expressive cartoon mouth + lips + upper teeth + rounded coral tongue.
 * Uses depth & rounded geometry so vowels look sculptural in 3D (never a flat white teeth bar!).
 */
export const Mouth3D: React.FC<{
  position: [number, number, number];
  viseme: Viseme;
  deadpan?: boolean;
  frown?: boolean;
  scale?: number;
}> = ({position, viseme, deadpan = false, frown = false, scale = 1}) => {
  let sx = 1.0;
  let sy = 0.25;
  let open = false;

  switch (viseme) {
    case 'closed':
      open = false;
      break;
    case 'small':
      open = true;
      sx = 0.72;
      sy = 0.52;
      break;
    case 'round':
      open = true;
      sx = 0.65;
      sy = 0.92;
      break;
    case 'teeth':
      open = true;
      sx = 1.05;
      sy = 0.68;
      break;
    case 'open':
      open = true;
      sx = 1.0;
      sy = 0.95;
      break;
    case 'wide':
      open = true;
      sx = 1.22;
      sy = 1.15;
      break;
  }

  if (!open) {
    // Closed expressive 3D mouth line (deadpan flat/slight smirk vs angry frown)
    const tiltZ = deadpan ? 0.06 : frown ? 0 : 0.08;
    const curveZ = frown ? -0.015 : 0.01;
    return (
      <group position={position} scale={scale} rotation={[0, 0, tiltZ]}>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0, curveZ, 0]}>
          <capsuleGeometry args={[0.014, 0.14, 6, 12]} />
          <meshStandardMaterial color="#181818" roughness={0.6} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={position} scale={[scale * sx, scale * sy, scale]}>
      {/* Dark sculpted mouth cavity */}
      <mesh scale={[1.0, 0.72, 0.45]}>
        <sphereGeometry args={[0.095, 20, 16]} />
        <meshStandardMaterial color="#191215" roughness={0.85} />
      </mesh>
      {/* Subtle dark lip rim */}
      <mesh rotation={[0, 0, 0]} scale={[1.0, 0.72, 0.55]}>
        <torusGeometry args={[0.092, 0.014, 10, 24]} />
        <meshStandardMaterial color="#1C191A" roughness={0.65} />
      </mesh>
      {/* Rounded upper teeth shelf tucked neatly inside upper lip */}
      <mesh position={[0, 0.022, 0.008]} scale={[0.66, 0.17, 0.28]}>
        <sphereGeometry args={[0.080, 16, 12]} />
        <meshStandardMaterial color="#FFFDF9" roughness={0.35} />
      </mesh>
      {/* Sculpted coral tongue */}
      <mesh position={[0, -0.034, 0.022]} scale={[0.65, 0.30, 0.42]}>
        <sphereGeometry args={[0.075, 16, 12]} />
        <meshStandardMaterial color="#E06C75" roughness={0.5} />
      </mesh>
    </group>
  );
};
