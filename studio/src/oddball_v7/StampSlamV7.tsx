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
 * V7 Hard-Hitting 3D Beveled Rubber Stamp Slam:
 * - Multi-material 3D extruded stamp block (dark metal rim/sides + bright crimson APPROVED face)
 * - Fast 9-frame scale-overshoot slam (2.6x -> 0.86x -> 1.06x -> 1.0x)
 * - Perspective tilt matching Jack's close-up camera + expanding dust/spark burst
 */
export const StampSlamV7: React.FC<{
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
    config: {damping: 8, stiffness: 420, mass: 0.55},
  });

  const zOffset = interpolate(slam, [0, 1], [3.0, 0.58]);
  // Strong dramatic overshoot slam!
  const scale = age < 3 ? interpolate(age, [0, 3], [2.4, 0.88]) : interpolate(slam, [0, 1], [1.45, 1.0]);
  const impactFlash = age >= 2 && age <= 5 ? 1.1 : 0.15;

  const burstAge = Math.max(0, age - 2);
  const burstProgress = Math.min(1, burstAge / 13);
  const particles = Array.from({length: 16}, (_, i) => {
    const ang = (i / 16) * Math.PI * 2;
    const dist = 0.24 + burstProgress * (0.42 + (i % 3) * 0.12);
    const py = Math.sin(ang) * dist * 0.55;
    const px = Math.cos(ang) * dist;
    const pr = Math.max(0.001, (1 - burstProgress) * 0.025);
    const col = i % 2 === 0 ? '#FFE27A' : '#FFFFFF';
    return {px, py, pr, col};
  });

  return (
    <group position={anchorPos}>
      {/* True 3D Beveled Rubber Stamp Block tilted in perspective */}
      <group position={[-0.02, -0.02, zOffset]} rotation={[-0.10, 0.16, -0.15]} scale={scale}>
        {/* Dark metal backing block for visible 3D thickness */}
        <mesh position={[0, 0, -0.03]} castShadow>
          <boxGeometry args={[0.62, 0.25, 0.07]} />
          <meshStandardMaterial color="#2A2F38" metalness={0.75} roughness={0.28} />
        </mesh>
        {/* Front crimson APPROVED ink plate */}
        <mesh position={[0, 0, 0.015]} castShadow>
          <boxGeometry args={[0.57, 0.21, 0.02]} />
          <meshStandardMaterial
            map={stampTex}
            emissive="#FF443A"
            emissiveIntensity={impactFlash}
            roughness={0.35}
          />
        </mesh>
      </group>

      {age >= 2 && burstProgress < 1 && (
        <group position={[-0.02, -0.02, 0.56]}>
          {particles.map((p, idx) => (
            <mesh key={idx} position={[p.px, p.py, 0]}>
              <sphereGeometry args={[p.pr, 8, 8]} />
              <meshStandardMaterial
                color={p.col}
                emissive={p.col}
                emissiveIntensity={0.95}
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
