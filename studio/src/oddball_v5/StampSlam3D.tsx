import React, {useMemo} from 'react';
import * as THREE from 'three';
import {interpolate, spring} from 'remotion';

function makeStampTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const g = c.getContext('2d')!;
  g.fillStyle = '#D61F26';
  g.fillRect(0, 0, 512, 192);
  g.strokeStyle = '#FFFDF5';
  g.lineWidth = 14;
  g.strokeRect(14, 14, 484, 164);
  g.fillStyle = '#FFFDF5';
  g.font = '900 76px "Arial Black", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('APPROVED', 256, 98);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * 3D "APPROVED" Stamp Slam + Dust/Ink Particle Burst at 4.68s (frame 140),
 * followed by a clean 0.82s hold until 5.50s (frame 165).
 */
export const StampSlam3D: React.FC<{
  frame: number;
  fps: number;
  anchorPos: [number, number, number];
}> = ({frame, fps, anchorPos}) => {
  const stampTex = useMemo(() => makeStampTexture(), []);
  const startF = 140; // 4.67s
  if (frame < startF) return null;

  const age = frame - startF;
  const slam = spring({
    frame: age,
    fps,
    config: {damping: 10, stiffness: 360, mass: 0.65},
  });

  // Flies straight in cleanly onto upper-right chest corner!
  const zOffset = interpolate(slam, [0, 1], [1.9, 0.62]);
  const scale = interpolate(slam, [0, 0.75, 1], [1.55, 0.94, 1.0]);
  const impactFlash = age >= 2 && age <= 5 ? 0.95 : 0.15;

  // 14 subtle crisp 3D dust / spark puffs (small & stylized, not giant white orbs!)
  const burstAge = Math.max(0, age - 2);
  const burstProgress = Math.min(1, burstAge / 12);
  const particles = Array.from({length: 14}, (_, i) => {
    const ang = (i / 14) * Math.PI * 2;
    const dist = 0.22 + burstProgress * (0.36 + (i % 3) * 0.10);
    const py = Math.sin(ang) * dist * 0.55;
    const px = Math.cos(ang) * dist;
    const pr = Math.max(0.001, (1 - burstProgress) * 0.022);
    const col = i % 2 === 0 ? '#FFE27A' : '#FFFFFF';
    return {px, py, pr, col};
  });

  return (
    <group position={anchorPos}>
      {/* 3D APPROVED Stamp Plaque (centered cleanly on Jack's torso safe zone) */}
      <group position={[-0.02, -0.02, zOffset]} rotation={[0.04, -0.04, -0.14]} scale={scale}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.21, 0.05]} />
          <meshStandardMaterial
            map={stampTex}
            emissive="#FF443A"
            emissiveIntensity={impactFlash}
            roughness={0.4}
          />
        </mesh>
      </group>

      {/* Dust / Gold Spark Burst on Slam Impact */}
      {age >= 2 && burstProgress < 1 && (
        <group position={[-0.02, -0.02, 0.58]}>
          {particles.map((p, idx) => (
            <mesh key={idx} position={[p.px, p.py, 0]}>
              <sphereGeometry args={[p.pr, 8, 8]} />
              <meshStandardMaterial
                color={p.col}
                emissive={p.col}
                emissiveIntensity={0.9}
                transparent
                opacity={1 - burstProgress}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
