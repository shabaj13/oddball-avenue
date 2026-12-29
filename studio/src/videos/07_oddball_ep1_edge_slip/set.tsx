import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car, Meter, ThingsView} from '../../engine/kits/downtown/street';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: 'oddball_ep1/voice.wav',
  bed: 'oddball_ep1/bed.wav',
};

function makeDinerSignTex() {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#1b263b';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#ffbe0b';
  g.lineWidth = 10;
  g.strokeRect(8, 8, 496, 112);
  g.fillStyle = '#00f5d4';
  g.font = '900 44px "Archivo Black", Impact, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('ODD CORNER DINER', 256, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const useSetData = () => {
  return useMemo(() => ({
    brick: new THREE.MeshToonMaterial({color: '#a8443a'}),
    concrete: new THREE.MeshToonMaterial({color: '#4c4f59'}),
    shutter: new THREE.MeshToonMaterial({color: '#6c757d'}),
    shutterStripe: new THREE.MeshBasicMaterial({color: '#f2b705'}),
    dinerWall: new THREE.MeshToonMaterial({color: '#c85a3a'}),
    dinerSign: new THREE.MeshBasicMaterial({map: makeDinerSignTex()}),
    dinerGlass: new THREE.MeshBasicMaterial({color: '#8ecae6', transparent: true, opacity: 0.45}),
    awningRed: new THREE.MeshToonMaterial({color: '#d62828'}),
    awningCream: new THREE.MeshToonMaterial({color: '#f8f0dc'}),
    yellowLine: new THREE.MeshBasicMaterial({color: '#ffd60a'}),
    vanBody: new THREE.MeshToonMaterial({color: '#1b1d24'}),
    vanTrim: new THREE.MeshToonMaterial({color: '#343a46'}),
    vanLamp: new THREE.MeshBasicMaterial({color: '#fff6cc'}),
    vanWindshield: new THREE.MeshBasicMaterial({color: '#495057'}),
    crimson: new THREE.MeshBasicMaterial({color: '#d61f26'}),
    cyan: new THREE.MeshBasicMaterial({color: '#00f5d4'}),
    coffeeCup: new THREE.MeshToonMaterial({color: '#9c6644'}),
    coffeeLid: new THREE.MeshBasicMaterial({color: '#ffffff'}),
    coffeeStraw: new THREE.MeshBasicMaterial({color: '#1fa84f'}),
    sticky: new THREE.MeshBasicMaterial({color: '#ffd60a'}),
    canRed: new THREE.MeshToonMaterial({color: '#e62e2d'}),
  }), []);
};

type Mats = ReturnType<typeof useSetData>;
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

// Service Alley (-4.1..+0.2) + Odd Corner Diner (+0.2..+4.1) filling Town's central gap
const CentralBlock: React.FC<{d: Mats; shutterY: number}> = ({d, shutterY}) => (
  <group>
    {/* Alley floor */}
    <mesh material={d.concrete} rotation={[-Math.PI / 2, 0, 0]} position={[-1.95, 0.012, 3.8]}>
      <planeGeometry args={[4.4, 7.6]} />
    </mesh>
    {/* Left & right brick alley side walls */}
    <mesh material={d.brick} position={[-4.0, 3.0, 3.2]} castShadow receiveShadow>
      <boxGeometry args={[0.35, 6.0, 5.4]} />
    </mesh>
    <mesh material={d.brick} position={[0.15, 3.0, 3.2]} castShadow receiveShadow>
      <boxGeometry args={[0.35, 6.0, 5.4]} />
    </mesh>
    {/* Alley back wall */}
    <mesh material={d.brick} position={[-1.95, 3.0, 0.5]} receiveShadow>
      <boxGeometry args={[4.4, 6.0, 0.4]} />
    </mesh>
    {/* Dropping 3D steel security shutter across alley throat (z = 4.6) */}
    <group position={[-1.95, shutterY, 4.6]}>
      <mesh material={d.shutter} castShadow>
        <boxGeometry args={[4.05, 3.6, 0.16]} />
      </mesh>
      <mesh material={d.shutterStripe} position={[0, -1.7, 0.09]}>
        <boxGeometry args={[4.05, 0.16, 0.02]} />
      </mesh>
    </group>

    {/* Odd Corner Diner Storefront (x = 0.2..4.1, z = 4.12) */}
    <group position={[2.15, 0, 2.2]}>
      <mesh material={d.dinerWall} position={[0, 3.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.9, 6.8, 3.9]} />
      </mesh>
      <mesh material={d.dinerGlass} position={[0, 1.35, 1.98]}>
        <planeGeometry args={[3.1, 1.8]} />
      </mesh>
      <mesh material={d.dinerSign} position={[0, 3.25, 1.98]}>
        <planeGeometry args={[3.4, 0.78]} />
      </mesh>
      {/* Striped awning */}
      {[-1.4, -0.7, 0, 0.7, 1.4].map((x, i) => (
        <mesh
          key={i}
          material={i % 2 === 0 ? d.awningRed : d.awningCream}
          position={[x, 2.52, 2.45]}
          rotation={[0.32, 0, 0]}
          castShadow
        >
          <boxGeometry args={[0.7, 0.12, 1.1]} />
        </mesh>
      ))}
    </group>

    {/* Yellow double parking bays out in front of the Diner (x = 0.8..4.8, z = 8.4..10.6) */}
    {[0.8, 2.8, 4.8].map((x, i) => (
      <mesh key={i} material={d.yellowLine} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.016, 9.5]}>
        <planeGeometry args={[0.15, 2.25]} />
      </mesh>
    ))}
    <mesh material={d.yellowLine} rotation={[-Math.PI / 2, 0, 0]} position={[2.8, 0.016, 10.6]}>
      <planeGeometry args={[4.15, 0.14]} />
    </mesh>
  </group>
);

// Heavy 3D Black Zero-Point Armored Van
const ArmoredVan: React.FC<{d: Mats; van: {p: [number, number, number]; ry: number; wheelSpin: number}}> = ({d, van}) => (
  <group position={van.p} rotation={[0, van.ry, 0]}>
    {/* Cargo armor body */}
    <mesh material={d.vanBody} position={[0, 1.18, -0.35]} castShadow receiveShadow>
      <boxGeometry args={[1.95, 1.68, 3.25]} />
    </mesh>
    {/* Cab */}
    <mesh material={d.vanBody} position={[0, 0.96, 1.75]} castShadow receiveShadow>
      <boxGeometry args={[1.88, 1.24, 1.15]} />
    </mesh>
    {/* Windshield */}
    <mesh material={d.vanWindshield} position={[0, 1.22, 2.34]}>
      <planeGeometry args={[1.62, 0.56]} />
    </mesh>
    {/* Heavy front steel ramming bumper */}
    <mesh material={d.vanTrim} position={[0, 0.42, 2.38]} castShadow>
      <boxGeometry args={[2.02, 0.28, 0.24]} />
    </mesh>
    {/* Glowing headlights + roof crimson lightbar */}
    {[-0.66, 0.66].map((x, i) => (
      <mesh key={i} material={d.vanLamp} position={[x, 0.72, 2.34]}>
        <boxGeometry args={[0.3, 0.18, 0.05]} />
      </mesh>
    ))}
    <mesh material={d.crimson} position={[0, 2.08, 1.35]}>
      <boxGeometry args={[0.92, 0.12, 0.24]} />
    </mesh>
    {/* Side crimson Z accent stripe */}
    {[-0.99, 0.99].map((x, i) => (
      <mesh key={i} material={d.crimson} position={[x, 1.22, -0.35]}>
        <boxGeometry args={[0.03, 0.16, 2.5]} />
      </mesh>
    ))}
    {/* Wheels */}
    {[-0.94, 0.94].map((x) =>
      [-1.3, 1.55].map((z, j) => (
        <mesh
          key={`${x}_${j}`}
          material={d.vanTrim}
          position={[x, 0.36, z]}
          rotation={[van.wheelSpin, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.36, 0.36, 0.24, 16]} />
        </mesh>
      )),
    )}
  </group>
);

const CoffeeCup: React.FC<{d: Mats; p: [number, number, number]}> = ({d, p}) => (
  <group position={p} rotation={[0.08, 0.2, -0.05]}>
    <mesh material={d.coffeeCup} castShadow>
      <cylinderGeometry args={[0.065, 0.048, 0.17, 14]} />
    </mesh>
    <mesh material={d.coffeeLid} position={[0, 0.092, 0]}>
      <cylinderGeometry args={[0.07, 0.07, 0.025, 14]} />
    </mesh>
    <mesh material={d.coffeeStraw} position={[0.015, 0.14, 0]} rotation={[0, 0, -0.22]}>
      <cylinderGeometry args={[0.008, 0.008, 0.11, 8]} />
    </mesh>
  </group>
);

const GlowingReceipt: React.FC<{d: Mats; p: [number, number, number]; power: number; f: number}> = ({d, p, power, f}) => {
  if (power <= 0.01) return null;
  const pulse = 1 + Math.sin(f * 0.45) * 0.12;
  return (
    <group position={p} rotation={[-0.25, -0.25, 0.08]} scale={pulse}>
      <mesh material={d.coffeeLid}>
        <boxGeometry args={[0.17, 0.24, 0.012]} />
      </mesh>
      <mesh material={d.cyan} position={[0, 0, 0.008]}>
        <boxGeometry args={[0.15, 0.22, 0.005]} />
      </mesh>
      <mesh material={d.crimson} position={[0, -0.02, 0.014]}>
        <boxGeometry args={[0.11, 0.045, 0.005]} />
      </mesh>
      <pointLight position={[0, 0.08, 0.25]} intensity={2.8 * power} distance={3.8} color="#00f5d4" />
    </group>
  );
};

const ZeroDrone: React.FC<{d: Mats; p: [number, number, number]; f: number}> = ({d, p, f}) => (
  <group position={[p[0], p[1] + Math.sin(f * 0.25) * 0.06, p[2]]} rotation={[0.12, -0.35, 0]}>
    <mesh material={d.vanBody} castShadow>
      <boxGeometry args={[0.38, 0.18, 0.28]} />
    </mesh>
    {[-0.08, 0.08].map((x, i) => (
      <mesh key={i} material={d.crimson} position={[x, 0, 0.15]}>
        <sphereGeometry args={[0.042, 10, 10]} />
      </mesh>
    ))}
  </group>
);

export const SetBefore: React.FC<P> = ({d, f, st, cam, tod}) => (
  <>
    <Town tod={tod} />
    <CentralBlock d={d} shutterY={st.shutterY} />
    <StreetClock hours={st.clock} />
    {st.cars.map((c, i) => <Car key={i} c={c} />)}
    {st.meters.map((m, i) => <Meter key={i} c={m} />)}
    <ThingsView t={st.things} f={f} cam={cam} />
    {st.van && <ArmoredVan d={d} van={st.van} />}
    {st.coffee && <CoffeeCup d={d} p={st.coffee} />}
    {st.sticky && (
      <mesh material={d.sticky} position={st.sticky} rotation={[0, 0.15, 0.12]}>
        <boxGeometry args={[0.13, 0.13, 0.01]} />
      </mesh>
    )}
    {st.can && (
      <mesh material={d.canRed} position={st.can} rotation={[0.3, 0, 0.4]}>
        <cylinderGeometry args={[0.045, 0.045, 0.13, 12]} />
      </mesh>
    )}
    {st.receipt && <GlowingReceipt d={d} p={st.receipt.p} power={st.receipt.power} f={f} />}
    {st.drone && <ZeroDrone d={d} p={st.drone} f={f} />}
  </>
);

export const SetAfter: React.FC<P> = () => null;
