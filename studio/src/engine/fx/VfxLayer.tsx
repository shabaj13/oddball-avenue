import React, {useMemo} from 'react';
import * as THREE from 'three';

function makeSoftCircleTex(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,255,255,0.45)'): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, inner);
  r.addColorStop(0.42, mid);
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeBeamTex(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const g = c.getContext('2d')!;
  const v = g.createLinearGradient(0, 0, 0, 256);
  v.addColorStop(0, 'rgba(255,255,255,0.85)');
  v.addColorStop(0.65, 'rgba(255,255,255,0.22)');
  v.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = v;
  g.fillRect(0, 0, 128, 256);
  g.globalCompositeOperation = 'destination-in';
  const h = g.createLinearGradient(0, 0, 128, 0);
  h.addColorStop(0, 'rgba(0,0,0,0)');
  h.addColorStop(0.5, 'rgba(0,0,0,1)');
  h.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = h;
  g.fillRect(0, 0, 128, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function seeded(n: number) {
  let s = (n * 9301 + 49297) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Deterministic drifting golden sunlight dust motes for atmospheric depth. */
export const DustMotes: React.FC<{
  center: [number, number, number];
  spread?: [number, number, number];
  count?: number;
  t: number;
  color?: string;
  size?: number;
}> = ({center, spread = [4.5, 2.4, 3.2], count = 28, t, color = '#FFF5D6', size = 0.045}) => {
  const tex = useMemo(() => makeSoftCircleTex(), []);
  const items = useMemo(() => {
    const r = seeded(Math.round(center[0] * 13 + 7));
    return Array.from({length: count}, (_, i) => ({
      bx: (r() - 0.5) * spread[0],
      by: r() * spread[1],
      bz: (r() - 0.5) * spread[2],
      sp: 0.35 + r() * 0.55,
      ph: r() * Math.PI * 2,
      sc: 0.55 + r() * 0.9,
      key: i,
    }));
  }, [center[0], count, spread[0], spread[1], spread[2]]);

  return (
    <group position={center}>
      {items.map((m) => {
        const px = m.bx + Math.sin(t * m.sp + m.ph) * 0.18;
        const py = ((m.by + t * 0.12 * m.sp) % spread[1]) + 0.15;
        const pz = m.bz + Math.cos(t * m.sp * 0.8 + m.ph) * 0.14;
        const pulse = 0.45 + 0.45 * Math.sin(t * 2.2 + m.ph);
        return (
          <sprite key={m.key} position={[px, py, pz]} scale={[size * m.sc, size * m.sc, 1]}>
            <spriteMaterial
              map={tex}
              color={color}
              transparent
              opacity={0.45 * pulse}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        );
      })}
    </group>
  );
};

/** Curling deterministic hot steam wisps rising smoothly from coffee mugs / vents. */
export const SteamWisps: React.FC<{
  origin: [number, number, number];
  t: number;
  count?: number;
  height?: number;
  scale?: number;
}> = ({origin, t, count = 9, height = 0.72, scale = 0.14}) => {
  const tex = useMemo(() => makeSoftCircleTex('rgba(255,255,255,0.65)', 'rgba(245,250,255,0.22)'), []);
  return (
    <group position={origin}>
      {Array.from({length: count}, (_, i) => {
        const life = ((t * 0.75 + i / count) % 1);
        const y = life * height;
        const x = Math.sin(life * 5.2 + i * 1.3) * 0.055 * life;
        const z = Math.cos(life * 4.4 + i * 1.9) * 0.045 * life;
        const sz = scale * (0.45 + life * 1.35);
        const op = Math.sin(life * Math.PI) * 0.42;
        return (
          <sprite key={i} position={[x, y, z]} scale={[sz, sz * 1.15, 1]}>
            <spriteMaterial map={tex} color="#FFFFFF" transparent opacity={op} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/** Billowing deterministic smoke/dust puff burst (for tire skids, stomps, landings). */
export const SmokePuffBurst: React.FC<{
  origin: [number, number, number];
  tStart: number;
  t: number;
  dur?: number;
  dir?: [number, number, number];
  color?: string;
  count?: number;
}> = ({origin, tStart, t, dur = 0.95, dir = [-1, 0.25, 0], color = '#E6E2DC', count = 12}) => {
  const dt = t - tStart;
  if (dt < 0 || dt > dur) return null;
  const u = dt / dur;
  const tex = useMemo(() => makeSoftCircleTex('rgba(255,255,255,0.92)', 'rgba(240,236,228,0.42)'), []);
  const puffs = useMemo(() => {
    const r = seeded(Math.round(tStart * 100));
    return Array.from({length: count}, (_, i) => ({
      vx: dir[0] * (0.4 + r() * 1.1) + (r() - 0.5) * 0.65,
      vy: Math.max(0.08, dir[1] + r() * 0.65),
      vz: dir[2] + (r() - 0.5) * 0.55,
      s0: 0.14 + r() * 0.18,
      key: i,
    }));
  }, [count, dir[0], dir[1], dir[2], tStart]);

  return (
    <group position={origin}>
      {puffs.map((p) => {
        const ease = 1 - Math.pow(1 - u, 2.2);
        const px = p.vx * ease;
        const py = p.vy * ease + 0.06;
        const pz = p.vz * ease;
        const sc = p.s0 * (0.65 + ease * 2.2);
        const op = Math.max(0, (1 - u) * 0.68);
        return (
          <sprite key={p.key} position={[px, py, pz]} scale={[sc, sc, 1]}>
            <spriteMaterial map={tex} color={color} transparent opacity={op} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/** 3D Comic Impact Starburst + Expanding Shockwave Ring for beats/honks/slams. */
export const ImpactPopBurst: React.FC<{
  origin: [number, number, number];
  tStart: number;
  t: number;
  color?: string;
  scale?: number;
}> = ({origin, tStart, t, color = '#FFD60A', scale = 1.0}) => {
  const dt = t - tStart;
  if (dt < 0 || dt > 0.42) return null;
  const u = dt / 0.42;
  const ringS = (0.2 + Math.pow(u, 0.55) * 1.15) * scale;
  const op = Math.max(0, 1 - u);

  return (
    <group position={origin}>
      <mesh rotation={[0, 0, u * 1.2]}>
        <ringGeometry args={[ringS * 0.72, ringS * 0.86, 28]} />
        <meshBasicMaterial color={color} transparent opacity={op * 0.92} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {Array.from({length: 8}, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const rad = ringS * 0.95;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * rad, Math.sin(a) * rad, 0]}
            rotation={[0, 0, a - Math.PI * 0.5]}
          >
            <coneGeometry args={[0.045 * scale, 0.24 * scale * (1 - u * 0.5), 4]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={op} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Volumetric-style diagonal sunlit god-ray shafts. */
export const SunShafts: React.FC<{
  beams: {pos: [number, number, number]; rot?: [number, number, number]; scale?: [number, number]; color?: string; opacity?: number}[];
}> = ({beams}) => {
  const tex = useMemo(() => makeBeamTex(), []);
  return (
    <group>
      {beams.map((b, i) => (
        <mesh
          key={i}
          position={b.pos}
          rotation={b.rot ?? [0, 0.25, 0.28]}
          scale={[b.scale?.[0] ?? 1.4, b.scale?.[1] ?? 5.8, 1]}
          renderOrder={3}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={tex}
            color={b.color ?? '#FFE6AE'}
            transparent
            opacity={b.opacity ?? 0.14}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
};

function makeCartoonCloudTex(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, 256, 256);
  // Soft multi-lobe cloud silhouette with uniform bright base so spriteMaterial.color
  // handles all hot→cool tinting cleanly (no dark inner centers or hard concentric rings).
  const lobes: [number, number, number, number, number, number, number][] = [
    [128, 128, 86, 255, 255, 255, 0.72],
    [90, 126, 68, 250, 251, 254, 0.58],
    [166, 124, 66, 252, 252, 255, 0.58],
    [110, 92, 64, 255, 255, 255, 0.64],
    [152, 96, 60, 255, 255, 255, 0.60],
    [104, 158, 56, 240, 242, 248, 0.48],
    [150, 156, 56, 242, 244, 249, 0.48],
  ];
  for (const [x, y, r, cr, cg, cb, a] of lobes) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0.0, `rgba(${cr},${cg},${cb},${a})`);
    gr.addColorStop(0.40, `rgba(${cr},${cg},${cb},${(a * 0.68).toFixed(3)})`);
    gr.addColorStop(0.72, `rgba(${cr},${cg},${cb},${(a * 0.22).toFixed(3)})`);
    gr.addColorStop(1.0, `rgba(${cr},${cg},${cb},0)`);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Reusable Multi-Puff Turbulent Cartoon Smoke Plume:
 * Replaces giant smooth balloon spheres with layered small-to-large curling clouds,
 * gradual expansion, semi-transparent edges, warm->cool color shift & natural dissipation.
 */
export const CartoonSmokePlume: React.FC<{
  origin: [number, number, number];
  t: number;
  count?: number;
  height?: number;
  spread?: number;
  baseScale?: number;
  speed?: number;
  tintHot?: string;
  tintCool?: string;
  /** Optional burst start time (omit for continuous loop smoke) */
  tStart?: number;
  burstDur?: number;
  burstStagger?: number;
  opacity?: number;
}> = ({
  origin,
  t,
  count = 16,
  height = 1.05,
  spread = 0.24,
  baseScale = 0.22,
  speed = 0.65,
  tintHot = '#E5DFD5',
  tintCool = '#7B8194',
  tStart,
  burstDur = 2.6,
  burstStagger = 0.42,
  opacity = 0.85,
}) => {
  const tex = useMemo(() => makeCartoonCloudTex(), []);
  const puffs = useMemo(() => {
    const r = seeded(Math.round(origin[0] * 31 + origin[2] * 17 + count));
    return Array.from({length: count}, (_, i) => ({
      phase: i / count,
      ox: (r() - 0.5) * spread * 0.55,
      oz: (r() - 0.5) * spread * 0.45,
      driftX: (r() - 0.5) * spread * 1.9,
      driftZ: (r() - 0.5) * spread * 1.2,
      swirlFreq: 2.2 + r() * 2.4,
      swirlAmp: 0.04 + r() * 0.08,
      scaleVar: 0.62 + r() * 0.85,
      rot0: r() * Math.PI * 2,
      rotSp: (r() - 0.5) * 1.2,
      key: i,
    }));
  }, [origin[0], origin[2], count, spread]);

  const cHot = useMemo(() => new THREE.Color(tintHot), [tintHot]);
  const cCool = useMemo(() => new THREE.Color(tintCool), [tintCool]);

  if (tStart !== undefined) {
    const dt = t - tStart;
    if (dt < 0 || dt > burstDur) return null;
  }

  return (
    <group position={origin}>
      {puffs.map((p) => {
        let life: number;
        if (tStart !== undefined) {
          const dt = t - tStart - p.phase * burstStagger;
          if (dt < 0) return null;
          life = dt / Math.max(0.4, burstDur - p.phase * (burstStagger * 0.8));
          if (life >= 1) return null;
        } else {
          life = (t * speed + p.phase) % 1;
        }
        const easeY = 1 - Math.pow(1 - life, 1.45);
        const y = easeY * height;
        const x = p.ox + p.driftX * easeY + Math.sin(life * p.swirlFreq * Math.PI + p.rot0) * p.swirlAmp;
        const z = p.oz + p.driftZ * easeY + Math.cos(life * p.swirlFreq * Math.PI * 0.8) * p.swirlAmp * 0.6;
        const sc = baseScale * p.scaleVar * (0.28 + Math.pow(life, 0.72) * 1.85);
        const fadeIn = Math.min(1, life * 6.5);
        const fadeOut = Math.pow(Math.max(0, 1 - life), 1.35);
        const op = fadeIn * fadeOut * opacity;
        const col = cHot.clone().lerp(cCool, Math.min(1, life * 1.25));
        return (
          <sprite key={p.key} position={[x, y, z]} scale={[sc, sc * 0.92, 1]}>
            <spriteMaterial
              map={tex}
              color={col}
              transparent
              opacity={op}
              rotation={p.rot0 + life * p.rotSp}
              depthWrite={false}
            />
          </sprite>
        );
      })}
    </group>
  );
};

/** Radial golden/orange spark streaks flying outward with cartoon gravity arc. */
export const SparkBurst: React.FC<{
  origin: [number, number, number];
  tStart: number;
  t: number;
  dur?: number;
  count?: number;
  speed?: number;
  color?: string;
}> = ({origin, tStart, t, dur = 0.68, count = 14, speed = 2.6, color = '#FFD166'}) => {
  const dt = t - tStart;
  if (dt < 0 || dt > dur) return null;
  const u = dt / dur;
  const items = useMemo(() => {
    const r = seeded(Math.round(tStart * 173 + count));
    return Array.from({length: count}, (_, i) => {
      const ang = (i / count) * Math.PI * 2 + (r() - 0.5) * 0.45;
      const spd = speed * (0.55 + r() * 0.85);
      return {
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.8 + 1.4,
        vz: (r() - 0.5) * spd * 0.7,
        sz: 0.045 + r() * 0.045,
        key: i,
      };
    });
  }, [tStart, count, speed]);

  return (
    <group position={origin}>
      {items.map((s) => {
        const op = Math.max(0, 1 - u * 1.15);
        if (op <= 0.01) return null;
        const px = s.vx * dt;
        const py = s.vy * dt - 4.4 * dt * dt;
        const pz = s.vz * dt;
        const sc = s.sz * (1 - u * 0.65);
        return (
          <mesh key={s.key} position={[px, py, pz]} rotation={[dt * 8, dt * 6, s.key]}>
            <octahedronGeometry args={[sc, 0]} />
            <meshBasicMaterial color={s.key % 3 === 0 ? '#FFFFFF' : color} transparent opacity={op} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Soft additive electronic alert / button-press glow pulse. */
export const ScreenAlertPulse: React.FC<{
  pos: [number, number, number];
  t: number;
  active: boolean;
  color?: string;
  size?: [number, number];
  rate?: number;
}> = ({pos, t, active, color = '#FF3B4D', size = [0.68, 0.42], rate = 12}) => {
  const tex = useMemo(() => makeSoftCircleTex('rgba(255,255,255,0.9)', 'rgba(255,255,255,0.35)'), []);
  if (!active) return null;
  const pulse = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * rate));
  return (
    <mesh position={pos} scale={[size[0], size[1], 1]} renderOrder={4}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={tex}
        color={color}
        transparent
        opacity={pulse}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
};
