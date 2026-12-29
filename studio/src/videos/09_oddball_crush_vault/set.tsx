import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: 'oddball_crush_vault_v3/voice.wav',
  bed: 'oddball_crush_vault_v3/bed.wav',
};

function makeScoreTex(mode: 'vault' | 'laser' | 'win' | 'harvest' | 'drainBlue') {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 192;
  const g = c.getContext('2d')!;
  g.fillStyle = '#0b0e14';
  g.fillRect(0, 0, 640, 192);
  const border =
    mode === 'win' ? '#06d6a0' : mode === 'drainBlue' ? '#38bdf8' : mode === 'laser' || mode === 'harvest' ? '#ff2a3c' : '#ffbe0b';
  g.strokeStyle = border;
  g.lineWidth = 12;
  g.strokeRect(8, 8, 624, 176);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (mode === 'vault') {
    g.fillStyle = '#ff2a3c';
    g.font = '900 30px "Archivo Black", Impact, sans-serif';
    g.fillText('SURVIVE 60s TO WIN', 320, 58);
    g.fillStyle = '#06d6a0';
    g.font = '900 66px "Archivo Black", Impact, sans-serif';
    g.fillText('$1,000,000', 320, 128);
  } else if (mode === 'laser') {
    g.fillStyle = '#ffbe0b';
    g.font = '900 30px "Archivo Black", Impact, sans-serif';
    g.fillText('BONUS ROUND ACTIVATED', 320, 58);
    g.fillStyle = '#ff2a3c';
    g.font = '900 54px "Archivo Black", Impact, sans-serif';
    g.fillText('LASERS + CRUSH!', 320, 128);
  } else if (mode === 'win') {
    g.fillStyle = '#ffffff';
    g.font = '900 30px "Archivo Black", Impact, sans-serif';
    g.fillText('CHALLENGE COMPLETE!', 320, 56);
    g.fillStyle = '#06d6a0';
    g.font = '900 44px "Archivo Black", Impact, sans-serif';
    g.fillText('WINNER: $1,000,000', 320, 128);
  } else if (mode === 'drainBlue') {
    g.fillStyle = '#38bdf8';
    g.font = '900 30px "Archivo Black", Impact, sans-serif';
    g.fillText('INK EXTRACTION ACTIVE', 320, 56);
    g.fillStyle = '#ffffff';
    g.font = '900 44px "Archivo Black", Impact, sans-serif';
    g.fillText('CONTAINMENT: #04', 320, 128);
  } else {
    g.fillStyle = '#00f5d4';
    g.font = '900 28px "Archivo Black", Impact, sans-serif';
    g.fillText('ZERO-POINT HARVEST LAB', 320, 56);
    g.fillStyle = '#ff2a3c';
    g.font = '900 42px "Archivo Black", Impact, sans-serif';
    g.fillText('SPECIMEN #04: JACK', 320, 128);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeClueTex() {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#222733';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#ffbe0b';
  g.lineWidth = 8;
  g.strokeRect(6, 6, 500, 244);
  g.fillStyle = '#101218';
  g.beginPath();
  g.arc(95, 136, 34, 0, Math.PI * 2);
  g.fill();
  for (const ang of [-0.55, -0.2, 0.15, 0.5]) {
    g.save();
    g.translate(95 + Math.sin(ang) * 44, 136 - Math.cos(ang) * 48);
    g.rotate(ang);
    g.fillRect(-7, -18, 14, 36);
    g.restore();
  }
  g.fillStyle = '#f8f9fa';
  g.font = '900 38px "Archivo Black", Impact, sans-serif';
  g.textAlign = 'center';
  g.fillText("DON'T TAKE", 315, 102);
  g.fillStyle = '#ff2a3c';
  g.font = '900 44px "Archivo Black", Impact, sans-serif';
  g.fillText('THE CASH!!', 315, 162);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const useSetData = () => {
  return useMemo(() => ({
    floor: new THREE.MeshToonMaterial({color: '#202530'}),
    floorTile: new THREE.MeshToonMaterial({color: '#2b3240'}),
    wall: new THREE.MeshToonMaterial({color: '#2b3140'}),
    wallTrim: new THREE.MeshToonMaterial({color: '#171b24'}),
    chrome: new THREE.MeshToonMaterial({color: '#adb5bd'}),
    hazardYellow: new THREE.MeshBasicMaterial({color: '#ffbe0b'}),
    hazardBlack: new THREE.MeshBasicMaterial({color: '#12141a'}),
    neonCyan: new THREE.MeshBasicMaterial({color: '#00f5d4'}),
    crimson: new THREE.MeshBasicMaterial({color: '#ff2a3c'}),
    emerald: new THREE.MeshBasicMaterial({color: '#06d6a0'}),
    pulseBlue: new THREE.MeshBasicMaterial({color: '#00b4ff'}),
    gold: new THREE.MeshToonMaterial({color: '#f2b705'}),
    molten: new THREE.MeshBasicMaterial({color: '#ff5400'}),
    safeMetal: new THREE.MeshToonMaterial({color: '#495057'}),
    glass: new THREE.MeshBasicMaterial({color: '#8ecae6', transparent: true, opacity: 0.34, side: THREE.DoubleSide}),
    darkInk: new THREE.MeshBasicMaterial({color: '#101116'}),
    whiteFace: new THREE.MeshBasicMaterial({color: '#f8fbff'}),
    cashGreen: new THREE.MeshToonMaterial({color: '#2dc653'}),
    scoreVault: new THREE.MeshBasicMaterial({map: makeScoreTex('vault')}),
    scoreLaser: new THREE.MeshBasicMaterial({map: makeScoreTex('laser')}),
    scoreWin: new THREE.MeshBasicMaterial({map: makeScoreTex('win')}),
    scoreHarvest: new THREE.MeshBasicMaterial({map: makeScoreTex('harvest')}),
    scoreDrainBlue: new THREE.MeshBasicMaterial({map: makeScoreTex('drainBlue')}),
    clueTex: new THREE.MeshBasicMaterial({map: makeClueTex()}),
  }), []);
};

type Mats = ReturnType<typeof useSetData>;
type P = {d: Mats; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({d, f, st}) => {
  const scoreMat =
    st.scoreMode === 'laser'
      ? d.scoreLaser
      : st.scoreMode === 'win'
        ? d.scoreWin
        : st.scoreMode === 'drainBlue'
          ? d.scoreDrainBlue
          : st.scoreMode === 'harvest'
            ? d.scoreHarvest
            : d.scoreVault;
  const ringMat = st.scoreMode === 'drainBlue' ? d.pulseBlue : st.alarmRed ? d.crimson : st.scoreMode === 'win' ? d.emerald : d.neonCyan;

  return (
    <>
      <pointLight
        position={[0, 3.8, 7.2]}
        intensity={14}
        distance={16}
        color={st.scoreMode === 'drainBlue' ? '#38bdf8' : st.alarmRed ? '#ff7080' : '#d8f3ff'}
      />
      <pointLight position={[0, 3.6, 4.4]} intensity={10} distance={10} color="#ffffff" />

      <mesh material={d.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 6.8]} receiveShadow>
        <planeGeometry args={[28, 28]} />
      </mesh>
      <mesh material={d.floorTile} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 6.5]} receiveShadow>
        <planeGeometry args={[5.4, 5.2]} />
      </mesh>
      <mesh material={d.hazardBlack} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 6.65]}>
        <planeGeometry args={[5.2, 0.16]} />
      </mesh>
      <mesh material={d.neonCyan} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.007, 6.56]}>
        <planeGeometry args={[5.2, 0.028]} />
      </mesh>

      {[
        [0, 5.15, 3.4, 0.1],
        [0, 8.15, 3.4, 0.1],
        [-1.7, 6.65, 0.1, 3.1],
        [1.7, 6.65, 0.1, 3.1],
      ].map(([x, z, w, l], i) => (
        <mesh key={i} material={ringMat} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012, z]}>
          <planeGeometry args={[w, l]} />
        </mesh>
      ))}

      <mesh material={d.wall} position={[0, 2.8, 3.0]} receiveShadow>
        <boxGeometry args={[9.2, 5.6, 0.45]} />
      </mesh>
      <mesh material={d.wall} position={[-3.4, 2.8, 6.4]} receiveShadow>
        <boxGeometry args={[0.45, 5.6, 7.6]} />
      </mesh>
      <mesh material={d.wall} position={[3.4, 2.8, 6.4]} receiveShadow>
        <boxGeometry args={[0.45, 5.6, 7.6]} />
      </mesh>
      {[-2.6, 2.6].map((px, i) => (
        <group key={i} position={[px, 2.4, 3.32]}>
          <mesh material={d.wallTrim}>
            <boxGeometry args={[0.42, 4.8, 0.35]} />
          </mesh>
          <mesh material={ringMat} position={[0, 0, 0.19]}>
            <planeGeometry args={[0.08, 4.4]} />
          </mesh>
        </group>
      ))}

      {[-2.4, -1.2, 0, 1.2, 2.4].map((x, i) => (
        <mesh key={i} material={i % 2 === 0 ? d.hazardYellow : d.hazardBlack} position={[x, 0.2, 3.26]}>
          <boxGeometry args={[1.18, 0.32, 0.06]} />
        </mesh>
      ))}

      <mesh material={d.clueTex} position={[0.1, 1.68, 3.28]}>
        <planeGeometry args={[2.1, 1.05]} />
      </mesh>

      <group position={[1.1, 0, 4.4]}>
        <mesh material={d.wallTrim} position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[0.46, 0.84, 0.46]} />
        </mesh>
        <mesh material={d.hazardYellow} position={[0, 0.85, 0]}>
          <boxGeometry args={[0.52, 0.06, 0.52]} />
        </mesh>
        <mesh material={d.crimson} position={[0, st.buttonPressed ? 0.89 : 0.98, 0]}>
          <cylinderGeometry args={[0.18, 0.2, 0.16, 16]} />
        </mesh>
      </group>

      <group position={[0, 2.08, 3.95]}>
        <mesh material={d.wallTrim}>
          <boxGeometry args={[6.4, 0.18, 1.55]} />
        </mesh>
        <mesh material={d.glass} position={[0, 0.26, 0.74]}>
          <boxGeometry args={[6.2, 0.34, 0.05]} />
        </mesh>
        <mesh material={d.chrome} position={[0, 0.44, 0.74]}>
          <boxGeometry args={[6.2, 0.06, 0.08]} />
        </mesh>
      </group>

      <mesh material={scoreMat} position={[0, 4.05, 3.3]}>
        <planeGeometry args={[3.35, 1.02]} />
      </mesh>

      {/* 50-TON WAFFLE-GRID PANINI PRESS CEILING */}
      <group position={[0, st.pressY, 6.75]}>
        <mesh material={d.safeMetal}>
          <boxGeometry args={[4.4, 0.4, 3.5]} />
        </mesh>
        {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((rx, i) => (
          <mesh key={i} material={d.wallTrim} position={[rx, -0.25, 0]}>
            <boxGeometry args={[0.26, 0.12, 3.3]} />
          </mesh>
        ))}
        {[-1.5, -0.75, 0, 0.75, 1.5].map((x, i) => (
          <mesh key={i} material={i % 2 === 0 ? d.hazardYellow : d.hazardBlack} position={[x, -0.05, 1.77]}>
            <boxGeometry args={[0.73, 0.24, 0.04]} />
          </mesh>
        ))}
        {[-1.95, 1.95].map((x, i) => (
          <mesh key={i} material={d.chrome} position={[x, 1.75, 0]}>
            <cylinderGeometry args={[0.21, 0.21, 3.2, 16]} />
          </mesh>
        ))}
      </group>

      {st.crushedSafe && (
        <group position={[-1.05, 0.14, 6.95]} rotation={[0.04, 0.35, 0]}>
          <mesh material={d.safeMetal} castShadow receiveShadow>
            <boxGeometry args={[1.05, 0.22, 0.85]} />
          </mesh>
          <mesh material={d.chrome} position={[0, 0.13, 0.2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.05, 16]} />
          </mesh>
          <mesh material={d.hazardYellow} position={[0.36, 0.12, 0.26]}>
            <boxGeometry args={[0.2, 0.05, 0.1]} />
          </mesh>
        </group>
      )}

      {st.lasersOn && (
        <group position={[0, 0, 6.75]}>
          {[0.58, 1.15].map((ly, i) => (
            <group key={i} position={[0, ly, 0]} rotation={[0, f * (i === 0 ? 0.12 : -0.15), 0]}>
              <mesh material={d.crimson} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.035, 0.035, 4.6, 10]} />
              </mesh>
              <mesh material={d.crimson} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.035, 0.035, 4.6, 10]} />
              </mesh>
            </group>
          ))}
          <pointLight position={[0, 1.0, 0]} intensity={5.0} distance={6.5} color="#ff2a3c" />
        </group>
      )}

      {st.goldTrophy && (
        <group position={[1.45, 0, 6.85]}>
          {!st.trophySliced ? (
            <>
              <mesh material={d.wallTrim} position={[0, 0.42, 0]} castShadow>
                <boxGeometry args={[0.48, 0.84, 0.48]} />
              </mesh>
              <mesh material={d.gold} position={[0, 1.06, 0]} castShadow>
                <cylinderGeometry args={[0.2, 0.13, 0.44, 16]} />
              </mesh>
            </>
          ) : (
            <>
              <group position={[-0.18, 0, 0]} rotation={[0, 0, 0.28]}>
                <mesh material={d.wallTrim} position={[0, 0.4, 0]}>
                  <boxGeometry args={[0.24, 0.8, 0.44]} />
                </mesh>
                <mesh material={d.molten} position={[0.12, 0.4, 0]}>
                  <boxGeometry args={[0.03, 0.78, 0.44]} />
                </mesh>
              </group>
              <group position={[0.22, 0, 0]} rotation={[0, 0, -0.45]}>
                <mesh material={d.gold} position={[0, 0.35, 0]}>
                  <boxGeometry args={[0.22, 0.55, 0.4]} />
                </mesh>
                <mesh material={d.molten} position={[-0.12, 0.35, 0]}>
                  <boxGeometry args={[0.03, 0.52, 0.4]} />
                </mesh>
              </group>
            </>
          )}
        </group>
      )}

      {st.cashVault && (
        <group position={[0, 0, 6.8]}>
          <mesh material={d.wallTrim} position={[0, 0.38, 0]} castShadow>
            <boxGeometry args={[0.92, 0.76, 0.68]} />
          </mesh>
          <mesh material={d.cashGreen} position={[0, 0.92, 0]}>
            <boxGeometry args={[0.6, 0.28, 0.36]} />
          </mesh>
          <mesh material={d.glass} position={[0, 1.0, 0]}>
            <boxGeometry args={[0.84, 0.52, 0.6]} />
          </mesh>
          <pointLight position={[0, 1.25, 0.4]} intensity={4.0} distance={4.5} color="#06d6a0" />
        </group>
      )}

      {/* Clean Label-Free 3D Glass Extraction Jars (#01-#04 — all text labels rendered strictly via CodeHudOverlay!) */}
      {st.jarsRevealed && (
        <group position={[0, 0, 5.75]}>
          <mesh material={d.wallTrim} position={[0, 0.44, 0]}>
            <boxGeometry args={[2.3, 0.88, 0.58]} />
          </mesh>
          {[-0.78, -0.26, 0.26, 0.78].map((x, idx) => (
            <group key={idx} position={[x, 1.18, 0]}>
              <mesh material={d.glass}>
                <cylinderGeometry args={[0.19, 0.19, 0.6, 16]} />
              </mesh>
              <mesh material={idx < 3 ? d.darkInk : st.drainBlue ? d.pulseBlue : d.crimson} position={[0, idx < 3 ? -0.04 : -0.18, 0]}>
                <cylinderGeometry args={[0.15, 0.15, idx < 3 ? 0.44 : 0.14, 12]} />
              </mesh>
              {idx < 3 && (
                <mesh material={d.whiteFace} position={[0, 0.08, 0.05]}>
                  <sphereGeometry args={[0.095, 12, 12]} />
                </mesh>
              )}
            </group>
          ))}
          <pointLight position={[0.78, 1.25, 0.65]} intensity={5.0} distance={4.0} color={st.drainBlue ? '#00b4ff' : '#ff2a3c'} />
        </group>
      )}

      {/* Full-Frame Pulsing Blue Jar #04 Cylinder (all labels rendered strictly via crisp CodeHudOverlay!) */}
      {st.heroJar04 && (
        <group position={st.heroJar04} scale={1 + Math.sin(f * 0.45) * (st.drainBlue ? 0.04 : 0.02)}>
          <mesh material={d.wallTrim} position={[0, 0.46, 0]}>
            <cylinderGeometry args={[0.36, 0.38, 0.14, 24]} />
          </mesh>
          <mesh material={d.wallTrim} position={[0, -0.46, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.14, 24]} />
          </mesh>
          <mesh material={d.glass}>
            <cylinderGeometry args={[0.34, 0.34, 0.86, 24]} />
          </mesh>
          {/* Swirling electric blue ink fluid rising when drainBlue is active */}
          <mesh material={st.drainBlue ? d.pulseBlue : d.crimson} position={[0, st.drainBlue ? -0.05 : -0.25, 0]}>
            <cylinderGeometry args={[0.28, 0.28, st.drainBlue ? 0.56 : 0.16, 18]} />
          </mesh>
          {st.drainBlue && (
            <mesh material={d.neonCyan} position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, f * 0.25]}>
              <torusGeometry args={[0.26, 0.03, 8, 24]} />
            </mesh>
          )}
          <pointLight
            position={[0, 0.1, 0.75]}
            intensity={st.drainBlue ? 6.5 + Math.sin(f * 0.5) * 2.5 : 4.5}
            distance={4.5}
            color={st.drainBlue ? '#00b4ff' : '#ff2a3c'}
          />
        </group>
      )}
    </>
  );
};

export const SetAfter: React.FC<P> = () => null;
