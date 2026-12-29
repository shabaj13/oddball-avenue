import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car, Meter, ThingsView} from '../../engine/kits/downtown/street';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: 'oddball_3d_test/voice.wav',
  bed: 'oddball_3d_test/bed.wav',
};

export const useSetData = () => {
  return useMemo(() => ({
    line: new THREE.MeshBasicMaterial({color: '#ffd60a'}),
    stall: new THREE.MeshBasicMaterial({color: '#ffd60a', transparent: true, opacity: 0.11, depthWrite: false}),
    toasterBody: new THREE.MeshToonMaterial({color: '#c9d4e3'}),
    toasterDark: new THREE.MeshToonMaterial({color: '#1e2430'}),
    toasterGlow: new THREE.MeshBasicMaterial({color: '#00f5d4'}),
    sparkWarm: new THREE.MeshBasicMaterial({color: '#ffbe0b'}),
  }), []);
};

type Mats = ReturnType<typeof useSetData>;
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

// Two thick bright yellow street parking bays straddled by Richie's crooked purple car (x = 0.7..4.9, center 2.8)
const ParkingStalls: React.FC<{d: Mats}> = ({d}) => (
  <group position={[0, 0.016, 0]}>
    <mesh material={d.stall} rotation={[-Math.PI / 2, 0, 0]} position={[1.75, 0, 9.5]}>
      <planeGeometry args={[2.0, 2.2]} />
    </mesh>
    <mesh material={d.stall} rotation={[-Math.PI / 2, 0, 0]} position={[3.85, 0, 9.5]}>
      <planeGeometry args={[2.0, 2.2]} />
    </mesh>
    {[0.7, 2.8, 4.9].map((x, i) => (
      <mesh key={i} material={d.line} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.002, 9.5]}>
        <planeGeometry args={[0.16, 2.3]} />
      </mesh>
    ))}
    <mesh material={d.line} rotation={[-Math.PI / 2, 0, 0]} position={[2.8, 0.002, 10.65]}>
      <planeGeometry args={[4.36, 0.14]} />
    </mesh>
  </group>
);

const GlowingToaster: React.FC<{d: Mats; f: number; pos: [number, number, number]; power: number}> = ({d, f, pos, power}) => {
  if (power <= 0.01) return null;
  const pulse = 0.78 * (1 + Math.sin(f * 0.45) * 0.14 * Math.min(1.2, power));
  return (
    <group position={pos} rotation={[0.14, -0.4, 0.08 * Math.sin(f * 0.3)]} scale={pulse}>
      <mesh material={d.toasterBody} castShadow>
        <boxGeometry args={[0.38, 0.28, 0.24]} />
      </mesh>
      <mesh material={d.toasterDark} position={[0, -0.14, 0]}>
        <boxGeometry args={[0.41, 0.04, 0.27]} />
      </mesh>
      {[-0.07, 0.07].map((x, i) => (
        <mesh key={i} material={d.toasterGlow} position={[x, 0.135, 0]}>
          <boxGeometry args={[0.04, 0.03, 0.17]} />
        </mesh>
      ))}
      <mesh material={d.toasterGlow} position={[0, 0, 0.125]}>
        <boxGeometry args={[0.18, 0.09, 0.02]} />
      </mesh>
      <pointLight position={[0, 0.18, 0.25]} intensity={2.6 * power} distance={4.2} color="#00f5d4" />
      {Array.from({length: 6}, (_, i) => {
        const a = f * 0.16 + i * 1.05;
        const r = 0.28 + 0.07 * Math.sin(f * 0.25 + i);
        return (
          <mesh
            key={i}
            material={i % 2 === 0 ? d.toasterGlow : d.sparkWarm}
            position={[Math.cos(a) * r, 0.18 + Math.sin(f * 0.22 + i) * 0.12, Math.sin(a) * r]}
            rotation={[f * 0.1, f * 0.15, i]}
            scale={0.045 * Math.min(1.2, power)}
          >
            <boxGeometry args={[1, 1, 1]} />
          </mesh>
        );
      })}
    </group>
  );
};

export const SetBefore: React.FC<P> = ({d, f, st, cam, tod}) => (
  <>
    <Town tod={tod} />
    <ParkingStalls d={d} />
    <StreetClock hours={st.clock} />
    {st.cars.map((c, i) => <Car key={i} c={c} />)}
    {st.meters.map((m, i) => <Meter key={i} c={m} />)}
    <ThingsView t={st.things} f={f} cam={cam} />
    {st.toaster && <GlowingToaster d={d} f={f} pos={st.toaster.p} power={st.toaster.power} />}
  </>
);

export const SetAfter: React.FC<P> = () => null;
