import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Car, Meter, ThingsView} from '../../engine/kits/downtown/street';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: 'oddball_ep1_v2/voice.wav',
  bed: 'oddball_ep1_v2/bed.wav',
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
  g.font = '900 34px "Archivo Black", Impact, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('ODD CORNER DINER', 256, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeGripMittenTex(right: boolean) {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d')!;
  if (right) {
    g.translate(256, 0);
    g.scale(-1, 1);
  }
  g.lineJoin = 'round';
  g.lineCap = 'round';
  // Main white cartoon mitten palm wrapping edge
  g.fillStyle = '#ffffff';
  g.strokeStyle = '#111111';
  g.lineWidth = 10;
  g.beginPath();
  g.ellipse(86, 128, 56, 68, 0.08, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // Soft inner shadow crescent
  g.fillStyle = '#dce3eb';
  g.beginPath();
  g.ellipse(66, 134, 24, 44, 0.08, 0, Math.PI * 2);
  g.fill();
  // 4 rounded fingers curling over the front border of the receipt
  const fy = [78, 108, 138, 168];
  for (const y of fy) {
    g.fillStyle = '#ffffff';
    g.strokeStyle = '#111111';
    g.lineWidth = 9;
    g.beginPath();
    g.roundRect(102, y - 14, 72, 28, 14);
    g.fill();
    g.stroke();
  }
  // Thumb tucked on upper rim
  g.fillStyle = '#ffffff';
  g.strokeStyle = '#111111';
  g.lineWidth = 9;
  g.beginPath();
  g.ellipse(116, 62, 26, 16, -0.35, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeReceiptTex() {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 360;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#f8fbff';
  g.fillRect(0, 0, 360, 512);
  g.strokeStyle = '#00f5d4';
  g.lineWidth = 18;
  g.strokeRect(9, 9, 342, 494);
  g.fillStyle = '#111111';
  g.textAlign = 'center';
  g.font = '900 28px "Archivo Black", Impact, sans-serif';
  g.fillText('ODD CORNER CAFE', 180, 62);
  g.fillStyle = '#5c677d';
  g.font = '700 22px monospace';
  g.fillText('1x ICED LATTE   $4.50', 180, 125);
  g.fillText('TIP: PENDING...', 180, 165);
  g.fillStyle = '#d61f26';
  g.fillRect(30, 225, 300, 118);
  g.fillStyle = '#ffffff';
  g.font = '900 30px "Archivo Black", Impact, sans-serif';
  g.fillText('ZERO-POINT', 180, 266);
  g.fillText('ASSET #04', 180, 310);
  g.fillStyle = '#00a896';
  g.font = '900 26px "Archivo Black", Impact, sans-serif';
  g.fillText('TRACKING ACTIVE', 180, 410);
  g.strokeStyle = '#111111';
  g.lineWidth = 6;
  g.strokeRect(3, 3, 354, 506);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const useSetData = () => {
  return useMemo(() => ({
    brick: new THREE.MeshToonMaterial({color: '#a8443a'}),
    concrete: new THREE.MeshToonMaterial({color: '#4c4f59'}),
    shutter: new THREE.MeshToonMaterial({color: '#6c757d'}),
    shutterRib: new THREE.MeshToonMaterial({color: '#495057'}),
    shutterStripe: new THREE.MeshBasicMaterial({color: '#f2b705'}),
    dinerWall: new THREE.MeshToonMaterial({color: '#c85a3a'}),
    dinerSign: new THREE.MeshBasicMaterial({map: makeDinerSignTex()}),
    dinerGlass: new THREE.MeshBasicMaterial({color: '#8ecae6', transparent: true, opacity: 0.82}),
    dinerFrame: new THREE.MeshToonMaterial({color: '#2b2d42'}),
    awningRed: new THREE.MeshToonMaterial({color: '#d62828'}),
    awningCream: new THREE.MeshToonMaterial({color: '#f8f0dc'}),
    yellowLine: new THREE.MeshBasicMaterial({color: '#ffd60a'}),
    vanBody: new THREE.MeshToonMaterial({color: '#1b1d24'}),
    vanArmor: new THREE.MeshToonMaterial({color: '#2b2f3a'}),
    vanTrim: new THREE.MeshToonMaterial({color: '#495057'}),
    vanLamp: new THREE.MeshBasicMaterial({color: '#fff6cc'}),
    amber: new THREE.MeshBasicMaterial({color: '#ffbe0b'}),
    vanWindshield: new THREE.MeshBasicMaterial({color: '#495057'}),
    driverSil: new THREE.MeshToonMaterial({color: '#111111'}),
    crimson: new THREE.MeshBasicMaterial({color: '#d61f26'}),
    cyan: new THREE.MeshBasicMaterial({color: '#00f5d4'}),
    white: new THREE.MeshBasicMaterial({color: '#ffffff'}),
    ink: new THREE.MeshBasicMaterial({color: '#111111'}),
    receiptFace: new THREE.MeshBasicMaterial({map: makeReceiptTex()}),
    heroMittenL: new THREE.MeshBasicMaterial({map: makeGripMittenTex(false), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide}),
    heroMittenR: new THREE.MeshBasicMaterial({map: makeGripMittenTex(true), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide}),
    sticky: new THREE.MeshBasicMaterial({color: '#ffd60a'}),
    mayaApron: new THREE.MeshToonMaterial({color: '#2a6f97'}),
    mayaHead: new THREE.MeshToonMaterial({color: '#f1c27d'}),
  }), []);
};

type Mats = ReturnType<typeof useSetData>;
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

// Service Alley (-4.1..+0.2) + Odd Corner Diner (+0.2..+4.1) with high-contrast #8ECAE6 glass window behind Bobby
const CentralBlock: React.FC<{d: Mats; shutterY: number}> = ({d, shutterY}) => (
  <group>
    <mesh material={d.concrete} rotation={[-Math.PI / 2, 0, 0]} position={[-1.95, 0.012, 3.8]}>
      <planeGeometry args={[4.4, 7.6]} />
    </mesh>
    <mesh material={d.brick} position={[-4.0, 3.0, 3.2]} castShadow receiveShadow>
      <boxGeometry args={[0.35, 6.0, 5.4]} />
    </mesh>
    <mesh material={d.brick} position={[0.15, 3.0, 3.2]} castShadow receiveShadow>
      <boxGeometry args={[0.35, 6.0, 5.4]} />
    </mesh>
    <mesh material={d.brick} position={[-1.95, 3.0, 0.5]} receiveShadow>
      <boxGeometry args={[4.4, 6.0, 0.4]} />
    </mesh>
    {/* Corrugated 3D Steel Security Shutter */}
    <group position={[-1.95, shutterY, 4.6]}>
      <mesh material={d.shutter} castShadow>
        <boxGeometry args={[4.05, 3.6, 0.16]} />
      </mesh>
      {[-1.2, -0.6, 0, 0.6, 1.2].map((y, i) => (
        <mesh key={i} material={d.shutterRib} position={[0, y, 0.085]}>
          <boxGeometry args={[4.02, 0.08, 0.03]} />
        </mesh>
      ))}
      <mesh material={d.shutterStripe} position={[0, -1.7, 0.095]}>
        <boxGeometry args={[4.05, 0.16, 0.03]} />
      </mesh>
    </group>

    {/* Odd Corner Diner Storefront (+0.2..+4.1) */}
    <group position={[2.15, 0, 2.2]}>
      <mesh material={d.dinerWall} position={[0, 3.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.9, 6.8, 3.9]} />
      </mesh>
      {/* Wide sky-blue diner window frame ensuring Bobby's red hoodie pops cleanly */}
      <mesh material={d.dinerFrame} position={[0, 1.25, 1.96]}>
        <boxGeometry args={[3.65, 2.2, 0.06]} />
      </mesh>
      <mesh material={d.dinerGlass} position={[0, 1.25, 2.0]}>
        <planeGeometry args={[3.45, 2.0]} />
      </mesh>
      {/* Maya 3D background silhouette inside diner */}
      <group position={[0.9, 0.95, 1.78]}>
        <mesh material={d.mayaApron} position={[0, -0.15, 0]}>
          <cylinderGeometry args={[0.16, 0.2, 0.55, 12]} />
        </mesh>
        <mesh material={d.mayaHead} position={[0, 0.26, 0]}>
          <sphereGeometry args={[0.14, 12, 12]} />
        </mesh>
      </group>
      <mesh material={d.dinerSign} position={[0, 3.25, 2.0]}>
        <planeGeometry args={[3.5, 0.8]} />
      </mesh>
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

    {/* Double yellow Oddball Ave parking bays */}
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

// Detailed 3D Armored Van (riveted armor panels, grille bars, amber fog lamps, side mirrors, hubcaps, 3D driver silhouette)
const ArmoredVan: React.FC<{d: Mats; van: {p: [number, number, number]; ry: number; wheelSpin: number}}> = ({d, van}) => (
  <group position={van.p} rotation={[0, van.ry, 0]}>
    <mesh material={d.vanBody} position={[0, 1.2, -0.35]} castShadow receiveShadow>
      <boxGeometry args={[1.98, 1.72, 3.3]} />
    </mesh>
    {/* Armor side plates & rivets detail */}
    {[-1.0, 1.0].map((x, i) => (
      <mesh key={i} material={d.vanArmor} position={[x, 1.18, -0.35]}>
        <boxGeometry args={[0.04, 1.35, 2.85]} />
      </mesh>
    ))}
    <mesh material={d.vanBody} position={[0, 0.98, 1.75]} castShadow receiveShadow>
      <boxGeometry args={[1.9, 1.28, 1.18]} />
    </mesh>
    {/* Side wing mirrors */}
    {[-1.04, 1.04].map((x, i) => (
      <mesh key={i} material={d.vanTrim} position={[x, 1.22, 1.98]} castShadow>
        <boxGeometry args={[0.14, 0.24, 0.1]} />
      </mesh>
    ))}
    {/* Cab windshield + 3D Driver silhouette */}
    <mesh material={d.vanWindshield} position={[0, 1.26, 2.35]}>
      <planeGeometry args={[1.64, 0.56]} />
    </mesh>
    <mesh material={d.driverSil} position={[-0.35, 1.22, 2.26]}>
      <sphereGeometry args={[0.16, 12, 12]} />
    </mesh>
    {/* Heavy slatted grille + dual headlights + fog lights + ram bumper */}
    <mesh material={d.vanArmor} position={[0, 0.74, 2.35]}>
      <boxGeometry args={[0.84, 0.36, 0.06]} />
    </mesh>
    {[-0.24, 0, 0.24].map((x, i) => (
      <mesh key={i} material={d.vanTrim} position={[x, 0.74, 2.39]}>
        <boxGeometry args={[0.06, 0.3, 0.03]} />
      </mesh>
    ))}
    {[-0.68, 0.68].map((x, i) => (
      <group key={i}>
        <mesh material={d.vanLamp} position={[x, 0.76, 2.35]}>
          <boxGeometry args={[0.3, 0.18, 0.05]} />
        </mesh>
        <mesh material={d.amber} position={[x, 0.48, 2.48]}>
          <boxGeometry args={[0.18, 0.1, 0.05]} />
        </mesh>
      </group>
    ))}
    <mesh material={d.vanTrim} position={[0, 0.42, 2.42]} castShadow>
      <boxGeometry args={[2.06, 0.28, 0.24]} />
    </mesh>
    <mesh material={d.crimson} position={[0, 2.12, 1.35]}>
      <boxGeometry args={[0.96, 0.12, 0.24]} />
    </mesh>
    {[-1.02, 1.02].map((x, i) => (
      <mesh key={i} material={d.crimson} position={[x, 1.24, -0.35]}>
        <boxGeometry args={[0.03, 0.16, 2.55]} />
      </mesh>
    ))}
    {[-0.96, 0.96].map((x) =>
      [-1.3, 1.55].map((z, j) => (
        <group key={`${x}_${j}`} position={[x, 0.36, z]} rotation={[van.wheelSpin, 0, Math.PI / 2]}>
          <mesh material={d.vanTrim} castShadow>
            <cylinderGeometry args={[0.36, 0.36, 0.24, 16]} />
          </mesh>
          <mesh material={d.vanArmor}>
            <cylinderGeometry args={[0.18, 0.18, 0.26, 12]} />
          </mesh>
        </group>
      )),
    )}
  </group>
);

// Shot 9A Full-Size Receipt Insert gripped firmly on both sides by crisp white cartoon mitten hands
const HeroReceiptInsert: React.FC<{d: Mats; p: [number, number, number]; f: number}> = ({d, p, f}) => {
  const pulse = 1 + Math.sin(f * 0.4) * 0.03;
  return (
    <group position={p} scale={pulse}>
      <mesh material={d.receiptFace}>
        <planeGeometry args={[0.72, 1.02]} />
      </mesh>
      <pointLight position={[0, 0, 0.5]} intensity={3.2} distance={4.0} color="#00f5d4" />
      <mesh material={d.heroMittenL} position={[-0.41, -0.06, 0.024]}>
        <planeGeometry args={[0.36, 0.36]} />
      </mesh>
      <mesh material={d.heroMittenR} position={[0.41, -0.06, 0.024]}>
        <planeGeometry args={[0.36, 0.36]} />
      </mesh>
    </group>
  );
};

const ZeroDrone: React.FC<{d: Mats; p: [number, number, number]; f: number}> = ({d, p, f}) => (
  <group position={[p[0], p[1] + Math.sin(f * 0.25) * 0.05, p[2]]} rotation={[0.14, -0.18, 0]}>
    {/* Sleek stealth chassis + bevel plates */}
    <mesh material={d.vanBody} castShadow>
      <boxGeometry args={[0.48, 0.16, 0.32]} />
    </mesh>
    <mesh material={d.vanArmor} position={[0, 0.09, -0.02]}>
      <boxGeometry args={[0.34, 0.06, 0.22]} />
    </mesh>
    {/* Top antenna */}
    <mesh material={d.vanTrim} position={[0.12, 0.18, -0.06]}>
      <cylinderGeometry args={[0.012, 0.016, 0.18, 8]} />
    </mesh>
    <mesh material={d.crimson} position={[0.12, 0.28, -0.06]}>
      <sphereGeometry args={[0.025, 10, 10]} />
    </mesh>
    {/* 4 angled rotor arms + spinning crimson-ringed rotor blades */}
    {[-0.3, 0.3].map((rx, i) =>
      [-0.14, 0.14].map((rz, j) => (
        <group key={`${i}_${j}`} position={[rx, 0.06, rz]}>
          <mesh material={d.vanTrim} position={[-rx * 0.35, -0.02, 0]} rotation={[0, 0, rx > 0 ? -0.25 : 0.25]}>
            <boxGeometry args={[0.22, 0.035, 0.045]} />
          </mesh>
          <mesh material={d.vanArmor}>
            <cylinderGeometry args={[0.055, 0.055, 0.04, 10]} />
          </mesh>
          <mesh material={d.crimson} position={[0, 0.03, 0]} rotation={[0, f * 0.9 + i + j, 0]}>
            <boxGeometry args={[0.24, 0.012, 0.032]} />
          </mesh>
        </group>
      )),
    )}
    {/* Twin crimson tracking lenses + cyan scanner underglow */}
    {[-0.1, 0.1].map((x, i) => (
      <mesh key={i} material={d.crimson} position={[x, -0.01, 0.17]}>
        <sphereGeometry args={[0.052, 12, 12]} />
      </mesh>
    ))}
    <mesh material={d.cyan} position={[0, -0.09, 0.05]}>
      <cylinderGeometry args={[0.04, 0.06, 0.03, 12]} />
    </mesh>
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
    {st.sticky && (
      <mesh material={d.sticky} position={st.sticky} rotation={[0, 0.15, 0.12]}>
        <boxGeometry args={[0.13, 0.13, 0.01]} />
      </mesh>
    )}
    {st.cyanWash && <pointLight position={st.cyanWash} intensity={3.0} distance={4.2} color="#00f5d4" />}
    {st.heroReceipt && <HeroReceiptInsert d={d} p={st.heroReceipt} f={f} />}
    {st.drone && <ZeroDrone d={d} p={st.drone} f={f} />}
  </>
);

export const SetAfter: React.FC<P> = () => null;
