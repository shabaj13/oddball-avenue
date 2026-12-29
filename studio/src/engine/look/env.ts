import React, {useEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';

export type EnvPreset = 'day' | 'golden' | 'indoor' | 'night';

/**
 * Procedural equirectangular HDR-like environment texture compiled via PMREMGenerator.
 * Gives every MeshStandardMaterial / MeshPhysicalMaterial (car paint, chrome, wet stone, glass, terrazzo)
 * natural sky, horizon, sun-lobe, and warm ground-bounce reflections with zero external HDR asset downloads.
 */
function makeEnvTex(preset: EnvPreset): THREE.DataTexture | null {
  if (typeof document === 'undefined') return null;
  const W = 256;
  const H = 128;
  const data = new Float32Array(W * H * 4);

  const palettes: Record<
    EnvPreset,
    {
      zenith: [number, number, number];
      horizon: [number, number, number];
      ground: [number, number, number];
      sunCol: [number, number, number];
      sunDir: [number, number, number];
      sunPow: number;
      fillCol: [number, number, number];
    }
  > = {
    day: {
      zenith: [0.32, 0.58, 1.05],
      horizon: [1.15, 1.18, 1.24],
      ground: [0.30, 0.25, 0.21],
      sunCol: [4.8, 4.3, 3.5],
      sunDir: [0.46, 0.58, 0.67],
      sunPow: 48,
      fillCol: [0.75, 0.92, 1.25],
    },
    golden: {
      zenith: [0.24, 0.34, 0.78],
      horizon: [1.45, 0.88, 0.56],
      ground: [0.34, 0.22, 0.16],
      sunCol: [5.8, 3.6, 1.8],
      sunDir: [0.74, 0.32, 0.59],
      sunPow: 38,
      fillCol: [0.65, 0.68, 1.15],
    },
    indoor: {
      zenith: [0.95, 0.98, 1.08],
      horizon: [0.75, 0.78, 0.85],
      ground: [0.32, 0.30, 0.28],
      sunCol: [3.4, 3.5, 3.7],
      sunDir: [0.0, 0.94, 0.34],
      sunPow: 20,
      fillCol: [0.90, 0.82, 0.72],
    },
    night: {
      zenith: [0.05, 0.09, 0.24],
      horizon: [0.16, 0.24, 0.48],
      ground: [0.06, 0.07, 0.11],
      sunCol: [2.2, 2.5, 3.4],
      sunDir: [-0.4, 0.6, 0.69],
      sunPow: 32,
      fillCol: [1.1, 0.65, 0.32],
    },
  };

  const p = palettes[preset] ?? palettes.day;
  const sLen = Math.hypot(p.sunDir[0], p.sunDir[1], p.sunDir[2]) || 1;
  const sx = p.sunDir[0] / sLen;
  const sy = p.sunDir[1] / sLen;
  const sz = p.sunDir[2] / sLen;

  for (let y = 0; y < H; y++) {
    const v = 1 - (y + 0.5) / H; // 1 = top (+Y), 0 = bottom (-Y)
    const theta = (1 - v) * Math.PI;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W;
      const phi = u * Math.PI * 2;
      const dx = -sinT * Math.sin(phi);
      const dy = cosT;
      const dz = -sinT * Math.cos(phi);

      let r = 0;
      let g = 0;
      let b = 0;

      if (dy >= 0) {
        const k = Math.pow(dy, 0.58);
        r = p.horizon[0] * (1 - k) + p.zenith[0] * k;
        g = p.horizon[1] * (1 - k) + p.zenith[1] * k;
        b = p.horizon[2] * (1 - k) + p.zenith[2] * k;
      } else {
        const k = Math.min(1, Math.pow(-dy, 0.45));
        r = p.horizon[0] * (1 - k) + p.ground[0] * k;
        g = p.horizon[1] * (1 - k) + p.ground[1] * k;
        b = p.horizon[2] * (1 - k) + p.ground[2] * k;
      }

      // Soft studio strip highlight on opposite side for crisp rim glints
      const fillDot = Math.max(0, dx * -sx + dy * 0.4 + dz * -sz);
      const fill = Math.pow(fillDot, 5) * 0.45;
      r += p.fillCol[0] * fill;
      g += p.fillCol[1] * fill;
      b += p.fillCol[2] * fill;

      // Primary sun / softbox specular lobe
      const sDot = Math.max(0, dx * sx + dy * sy + dz * sz);
      const lobe = Math.pow(sDot, p.sunPow) + Math.pow(sDot, 8) * 0.14;
      r += p.sunCol[0] * lobe;
      g += p.sunCol[1] * lobe;
      b += p.sunCol[2] * lobe;

      const idx = (y * W + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 1.0;
    }
  }

  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.FloatType);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export const EnvIBL: React.FC<{preset?: EnvPreset; intensity?: number}> = ({
  preset = 'day',
  intensity = 0.85,
}) => {
  const {gl, scene} = useThree();

  useEffect(() => {
    const equirect = makeEnvTex(preset);
    if (!equirect) return;
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromEquirectangular(equirect);
    const prevEnv = scene.environment;
    const prevIntensity = (scene as any).environmentIntensity;
    scene.environment = envRT.texture;
    (scene as any).environmentIntensity = intensity;

    return () => {
      scene.environment = prevEnv;
      if (prevIntensity !== undefined) (scene as any).environmentIntensity = prevIntensity;
      envRT.dispose();
      equirect.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, preset, intensity]);

  return null;
};
