import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: 'oddball_ink_gauntlet/voice.wav',
  bed: 'oddball_ink_gauntlet/bed.wav',
};

function makeScoreTex(mode: 'gauntlet' | 'open' | 'locked') {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 192;
  const g = c.getContext('2d')!;
  g.fillStyle = '#0b0e14';
  g.fillRect(0, 0, 640, 192);
  g.strokeStyle = mode === 'open' ? '#06d6a0' : '#ff2a3c';
  g.lineWidth = 12;
  g.strokeRect(8, 8, 624, 176);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (mode === 'gauntlet') {
    g.fillStyle = '#ffbe0b';
    g.font = '900 30px "Archivo Black", Impact, sans-serif';
    g.fillText('DOUBLE OR NOTHING: 45s', 320, 56);
    g.fillStyle = '#06d6a0';
    g.font = '900 60px "Archivo Black", Impact, sans-serif';
    g.fillText('$2,000,000', 320, 128);
  } else if (mode === 'open') {
    g.fillStyle = '#ffffff';
    g.font = '900 30px "Archivo Black", Impact, sans-serif';
    g.fillText('LASERS DISABLED!', 320, 56);
    g.fillStyle = '#06d6a0';
    g.font = '900 46px "Archivo Black", Impact, sans-serif';
    g.fillText('FREIGHT LIFT OPEN ->', 320, 128);
  } else {
    g.fillStyle = '#00f5d4';
    g.font = '900 28px "Archivo Black", Impact, sans-serif';
    g.fillText('ZERO-POINT CONTAINMENT', 320, 56);
    g.fillStyle = '#ff2a3c';
    g.font = '900 44px "Archivo Black", Impact, sans-serif';
    g.fillText('SPECIMEN #04: LOCKED', 320, 128);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeLiftSignTex() {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 400;
  c.height = 120;
  const g = c.getContext('2d')!;
  g.fillStyle = '#141720';
  g.fillRect(0, 0, 400, 120);
  g.strokeStyle = '#06d6a0';
  g.lineWidth = 10;
  g.strokeRect(5, 5, 390, 110);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#06d6a0';
  g.font = '900 38px "Archivo Black", Impact, sans-serif';
  g.fillText('FREIGHT LIFT', 200, 62);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeJarLabelTex(num: string, name: string, warn: boolean) {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 360;
  c.height = 200;
  const g = c.getContext('2d')!;
  g.fillStyle = '#151923';
  g.fillRect(0, 0, 360, 200);
  g.strokeStyle = warn ? '#ff2a3c' : '#00f5d4';
  g.lineWidth = 12;
  g.strokeRect(6, 6, 348, 188);
  g.textAlign = 'center';
  g.fillStyle = warn ? '#ff2a3c' : '#00f5d4';
  g.font = '900 34px "Archivo Black", Impact, sans-serif';
  g.fillText(`SPECIMEN ${num}`, 180, 56);
  g.fillStyle = '#ffffff';
  g.font = '900 38px "Archivo Black", Impact, sans-serif';
  g.fillText(name, 180, 118);
  g.fillStyle = '#ffd60a';
  g.font = '700 22px monospace';
  g.fillText(warn ? 'QUARTZ LOCKED' : 'CRACKED — ESCAPED!', 180, 166);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeShadowHeroTex() {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const g = c.getContext('2d')!;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  // Swirling dark ink body + outstretched pointing arm
  g.fillStyle = '#0e1015';
  g.strokeStyle = '#00f5d4';
  g.lineWidth = 8;
  g.beginPath();
  g.arc(128, 115, 62, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // Torso taper into dark ink puddle
  g.beginPath();
  g.moveTo(86, 170);
  g.lineTo(170, 170);
  g.lineTo(156, 330);
  g.lineTo(100, 330);
  g.closePath();
  g.fill();
  g.stroke();
  // Glowing cyan cartoon eyes!
  for (const ex of [106, 150]) {
    g.fillStyle = '#00f5d4';
    g.beginPath();
    g.ellipse(ex, 112, 11, 15, 0, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const useSetData = () => {
  return useMemo(() => ({
    floor: new THREE.MeshToonMaterial({color: '#1e232e'}),
    conveyor: new THREE.MeshToonMaterial({color: '#2c3342'}),
    wall: new THREE.MeshToonMaterial({color: '#292f3e'}),
    wallTrim: new THREE.MeshToonMaterial({color: '#151922'}),
    chrome: new THREE.MeshToonMaterial({color: '#adb5bd'}),
    hazardYellow: new THREE.MeshBasicMaterial({color: '#ffbe0b'}),
    hazardBlack: new THREE.MeshBasicMaterial({color: '#101218'}),
    neonCyan: new THREE.MeshBasicMaterial({color: '#00f5d4'}),
    crimson: new THREE.MeshBasicMaterial({color: '#ff2a3c'}),
    emerald: new THREE.MeshBasicMaterial({color: '#06d6a0'}),
    molten: new THREE.MeshBasicMaterial({color: '#ff5400'}),
    cashGreen: new THREE.MeshBasicMaterial({color: '#2dc653'}),
    glass: new THREE.MeshBasicMaterial({color: '#8ecae6', transparent: true, opacity: 0.34, side: THREE.DoubleSide}),
    darkInk: new THREE.MeshBasicMaterial({color: '#0e1015'}),
    shadowHero: new THREE.MeshBasicMaterial({map: makeShadowHeroTex(), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide}),
    scoreGauntlet: new THREE.MeshBasicMaterial({map: makeScoreTex('gauntlet')}),
    scoreOpen: new THREE.MeshBasicMaterial({map: makeScoreTex('open')}),
    scoreLocked: new THREE.MeshBasicMaterial({map: makeScoreTex('locked')}),
    liftSign: new THREE.MeshBasicMaterial({map: makeLiftSignTex()}),
    jar01Tex: new THREE.MeshBasicMaterial({map: makeJarLabelTex('#01', 'MISSING HERO', false)}),
    jar04Tex: new THREE.MeshBasicMaterial({map: makeJarLabelTex('#04', 'JACK MILLER', true)}),
  }), []);
};

type Mats = ReturnType<typeof useSetData>;
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f, st}) => {
  const scoreMat = st.scoreMode === 'open' ? d.scoreOpen : st.scoreMode === 'locked' ? d.scoreLocked : d.scoreGauntlet;
  const ringMat = st.alarmRed ? d.crimson : st.scoreMode === 'open' ? d.emerald : d.neonCyan;

  return (
    <>
      <pointLight position={[0, 3.8, 7.2]} intensity={14} distance={16} color={st.alarmRed ? '#ff7080' : '#d8f3ff'} />
      <pointLight position={[0, 3.4, 4.4]} intensity={10} distance={10} color="#ffffff" />

      {/* Compact Conveyor Pit Floor */}
      <mesh material={d.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 6.8]} receiveShadow>
        <planeGeometry args={[28, 28]} />
      </mesh>
      <mesh material={d.conveyor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 6.5]} receiveShadow>
        <planeGeometry args={[5.8, 4.8]} />
      </mesh>
      {/* Rolling conveyor tread ribs */}
      {[-1.8, -0.9, 0, 0.9, 1.8].map((cx, i) => (
        <mesh key={i} material={ringMat} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.008, 6.5]}>
          <planeGeometry args={[0.08, 3.8]} />
        </mesh>
      ))}

      {/* Reinforced Back & Side Vault Walls */}
      <mesh material={d.wall} position={[0, 2.8, 3.0]} receiveShadow>
        <boxGeometry args={[9.2, 5.6, 0.45]} />
      </mesh>
      <mesh material={d.wall} position={[-3.6, 2.8, 6.4]} receiveShadow>
        <boxGeometry args={[0.45, 5.6, 7.6]} />
      </mesh>
      <mesh material={d.wall} position={[3.6, 2.8, 6.4]} receiveShadow>
        <boxGeometry args={[0.45, 5.6, 7.6]} />
      </mesh>

      {/* Warning Hazard Trim along Base */}
      {[-2.4, -1.2, 0, 1.2, 2.4].map((x, i) => (
        <mesh key={i} material={i % 2 === 0 ? d.hazardYellow : d.hazardBlack} position={[x, 0.2, 3.26]}>
          <boxGeometry args={[1.18, 0.32, 0.06]} />
        </mesh>
      ))}

      {/* Upper Observation Catwalk Balcony with low waist glass rail */}
      <group position={[0, 2.08, 3.95]}>
        <mesh material={d.wallTrim}>
          <boxGeometry args={[6.8, 0.18, 1.55]} />
        </mesh>
        <mesh material={d.glass} position={[0, 0.26, 0.74]}>
          <boxGeometry args={[6.6, 0.34, 0.05]} />
        </mesh>
        <mesh material={d.chrome} position={[0, 0.44, 0.74]}>
          <boxGeometry args={[6.6, 0.06, 0.08]} />
        </mesh>
      </group>

      {/* Giant Scoreboard lifted cleanly above Mr. Zero hair */}
      <mesh material={scoreMat} position={[0, 4.38, 3.3]}>
        <planeGeometry args={[3.35, 1.02]} />
      </mesh>

      {/* Giant 3D Crimson Ink-Extractor Vacuum Turbine mounted upright on Left Wall facing crew */}
      <group position={[-2.15, 1.15, 6.35]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh material={d.wallTrim}>
          <cylinderGeometry args={[0.85, 0.85, 0.4, 24]} />
        </mesh>
        <mesh material={st.turbineJam ? d.molten : d.crimson} position={[0, 0.22, 0]} rotation={[0, f * 0.45, 0]}>
          <boxGeometry args={[1.35, 0.08, 0.22]} />
        </mesh>
        <mesh material={st.turbineJam ? d.molten : d.crimson} position={[0, 0.22, 0]} rotation={[0, f * 0.45 + Math.PI / 2, 0]}>
          <boxGeometry args={[1.35, 0.08, 0.22]} />
        </mesh>
        {/* Flying green cash debris getting shredded in shot3! */}
        {st.cashShredded && (
          <group position={[0.1, 0.45, 0]} rotation={[0.4, f * 0.5, 0.3]}>
            <mesh material={d.cashGreen} position={[-0.25, 0.1, 0]}>
              <boxGeometry args={[0.28, 0.16, 0.06]} />
            </mesh>
            <mesh material={d.molten} position={[0.2, -0.05, 0.1]}>
              <boxGeometry args={[0.18, 0.18, 0.18]} />
            </mesh>
          </group>
        )}
        <pointLight position={[0, 0.65, 0]} intensity={4.5} distance={4.5} color={st.turbineJam ? '#ff5400' : '#ff2a3c'} />
      </group>

      {/* Vortex Suction Rings pulling toward left wall turbine (clear of speakers' faces) */}
      {st.vortexRings && (
        <group position={[-1.55, 1.0, 6.55]}>
          {[0, 1, 2].map((i) => {
            const p = ((f * 0.08 + i * 0.33) % 1);
            return (
              <mesh key={i} material={d.crimson} position={[0.45 - p * 0.9, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.22 + p * 0.2, 0.028, 8, 20]} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Shattered Specimen Jar #01 + Escaping #01 Shadow Cartoon Silhouette! */}
      {st.jar01Visible && (
        <group position={[-0.45, 0, 5.45]}>
          <mesh material={d.wallTrim} position={[0, 0.38, 0]}>
            <boxGeometry args={[0.85, 0.76, 0.6]} />
          </mesh>
          <mesh material={d.glass} position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.26, 0.26, 0.68, 16, 1, true, 0, Math.PI * 1.45]} />
          </mesh>
          <mesh material={d.jar01Tex} position={[0, 0.42, 0.31]}>
            <planeGeometry args={[0.62, 0.34]} />
          </mesh>
          {/* Spilled black 2D cartoon ink pool */}
          <mesh material={d.darkInk} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.42]}>
            <circleGeometry args={[0.45, 20]} />
          </mesh>
          {st.ghost01Out && (
            <group position={[0.15, 1.42 + Math.sin(f * 0.25) * 0.06, 0.1]}>
              <mesh material={d.shadowHero}>
                <planeGeometry args={[0.72, 1.08]} />
              </mesh>
              <pointLight position={[0, 0.1, 0.35]} intensity={4.0} distance={3.0} color="#00f5d4" />
            </group>
          )}
        </group>
      )}

      {/* Freight Elevator Exit + Override Switch Pedestal on Right (x = +2.25) */}
      <group position={[2.35, 0, 5.45]}>
        <mesh material={d.wallTrim} position={[0, 1.25, 0]}>
          <boxGeometry args={[1.45, 2.5, 0.25]} />
        </mesh>
        <mesh material={st.liftOpen ? d.darkInk : d.chrome} position={[0, 1.15, 0.14]}>
          <planeGeometry args={[st.liftOpen ? 1.1 : 1.1, 2.1]} />
        </mesh>
        <mesh material={d.liftSign} position={[0, 2.38, 0.16]}>
          <planeGeometry args={[1.35, 0.4]} />
        </mesh>
      </group>

      {/* Elevator Override Switch Pedestal (flips Red -> Emerald Green when Timmy slaps it!) */}
      <group position={[1.55, 0, 6.2]}>
        <mesh material={d.wallTrim} position={[0, 0.42, 0]}>
          <boxGeometry args={[0.42, 0.84, 0.42]} />
        </mesh>
        <mesh material={st.liftOpen ? d.emerald : d.crimson} position={[0, 0.92, 0]}>
          <cylinderGeometry args={[0.16, 0.18, 0.14, 16]} />
        </mesh>
      </group>

      {/* Spinning 3D Red Laser Sweepers across Central Track */}
      {st.lasersOn && (
        <group position={[0.1, 0, 6.55]}>
          {[0.55, 1.05].map((ly, i) => (
            <group key={i} position={[0, ly, 0]} rotation={[0, f * (i === 0 ? 0.14 : -0.16), 0]}>
              <mesh material={d.crimson} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.032, 0.032, 4.4, 10]} />
              </mesh>
              <mesh material={d.crimson} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.032, 0.032, 4.4, 10]} />
              </mesh>
            </group>
          ))}
          <pointLight position={[0, 1.0, 0]} intensity={5.0} distance={6.0} color="#ff2a3c" />
        </group>
      )}

      {/* Armored Quartz Specimen #04 Trap Cylinder dropping straight over Jack in shot7..shot9b! */}
      {st.trapTubeY < 4.5 && (
        <group position={[st.trapTubeX, st.trapTubeY, 6.95]}>
          <mesh material={d.wallTrim} position={[0, 1.65, 0]}>
            <cylinderGeometry args={[0.62, 0.62, 0.16, 24]} />
          </mesh>
          <mesh material={d.wallTrim} position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.62, 0.62, 0.16, 24]} />
          </mesh>
          <mesh material={d.glass} position={[0, 0.86, 0]}>
            <cylinderGeometry args={[0.56, 0.56, 1.56, 24]} />
          </mesh>
          <mesh material={d.jar04Tex} position={[0, 1.48, 0.63]}>
            <planeGeometry args={[0.72, 0.4]} />
          </mesh>
          <pointLight position={[0, 1.1, 0.7]} intensity={4.5} distance={3.5} color="#ff2a3c" />
        </group>
      )}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
