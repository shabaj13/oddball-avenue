import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import {buildDinerTextures, TOON_RAMP} from './PaintedTextures';
import {SculptedSedanShell} from './Car3D';
import {Cast3D} from '../../engine/chars/Cast3D';
import {evalPerformance, type PerfBeat} from '../../engine/chars/performance';
import {ToasterPerformer, type ToasterMood} from '../../engine/props/ToasterPerformer';
import {CartoonSmokePlume, DustMotes, ScreenAlertPulse, SparkBurst, SteamWisps} from '../../engine/fx/VfxLayer';
import {isSpeaking, mouthFor, sm, cl} from './stage';
import {CRUNCH_T, KABOOM_T, SHOT_REAL} from './timeline';

export const AUDIO = {
  voice: 'oddball_ep6_toaster/voice.wav',
  bed: 'oddball_ep6_toaster/bed.wav',
  amb: 'oddball_ep6_toaster/sfx/diner_ambience.wav',
  duck: 0.24,
  room: 0.0,
};

const INK = '#121118';

function makeEp6Textures() {
  if (typeof document === 'undefined') {
    return {lcdExpired: null as any, lcdOk: null as any, phoneAlert: null as any, receiptSmall: null as any};
  }
  const make = (w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d')!;
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };

  const lcdExpired = make(512, 256, (g, w, h) => {
    g.fillStyle = '#22060A'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#FF3B4D'; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#FF3B4D'; g.font = 'bold 42px monospace'; g.textAlign = 'center';
    g.fillText('SUBSCRIPTION', w * 0.5, 74);
    g.fillStyle = '#FFD60A'; g.font = 'bold 54px monospace';
    g.fillText('EXPIRED!!', w * 0.5, 136);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 30px monospace';
    g.fillText('REJECTING CRUMBS', w * 0.5, 198);
  });

  const lcdOk = make(512, 256, (g, w, h) => {
    g.fillStyle = '#071F19'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#34D399'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#34D399'; g.font = 'bold 38px monospace'; g.textAlign = 'center';
    g.fillText('SMART TOAST PRO', w * 0.5, 82);
    g.fillStyle = '#FDE047'; g.font = 'bold 48px monospace';
    g.fillText('FEE: $4.99', w * 0.5, 152);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 26px monospace';
    g.fillText('BURN TIER: ACTIVE', w * 0.5, 206);
  });

  const phoneAlert = make(256, 420, (g, w, h) => {
    g.fillStyle = '#140812'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#FF3B4D'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#FF4D58'; g.font = 'bold 36px monospace'; g.textAlign = 'center';
    g.fillText('ALERT!', w * 0.5, 92);
    g.fillStyle = '#FFD60A'; g.font = 'bold 28px monospace';
    g.fillText('OVEN', w * 0.5, 162);
    g.fillText('RENEWAL', w * 0.5, 204);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 32px monospace';
    g.fillText('FAILED!!', w * 0.5, 266);
    g.fillStyle = '#FF6B6B'; g.font = 'bold 22px monospace';
    g.fillText('OVERHEAT 999F', w * 0.5, 340);
  });

  const receiptSmall = make(256, 420, (g, w, h) => {
    g.fillStyle = '#FCFBF4'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#1D1D22'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#18181D'; g.font = 'bold 28px monospace'; g.textAlign = 'center';
    g.fillText('TOAST RECEIPT', w * 0.5, 58);
    g.font = 'bold 22px monospace';
    g.fillText('----------------', w * 0.5, 92);
    g.textAlign = 'left';
    g.fillText('TOAST FEE  $4.99', 22, 140);
    g.fillText('BURN TIER  $3.00', 22, 182);
    g.fillText('BAGEL BTN  $9.99', 22, 224);
    g.textAlign = 'center';
    g.fillText('----------------', w * 0.5, 266);
    g.fillStyle = '#D61F26'; g.font = 'bold 28px monospace';
    g.fillText('TOTAL: $17.98', w * 0.5, 316);
    g.fillStyle = '#0D7A52'; g.font = 'bold 22px monospace';
    g.fillText('TAX-DEDUCTIBLE!', w * 0.5, 368);
  });

  return {lcdExpired, lcdOk, phoneAlert, receiptSmall};
}

export function useSetData() {
  return useMemo(() => ({...buildDinerTextures(), ...makeEp6Textures()}), []);
}

const GlbAsset: React.FC<{
  url: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
}> = ({url, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]}) => {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  useEffect(() => {
    const handle = delayRender(`Loading ${url}`);
    new GLTFLoader().load(
      staticFile(url),
      (gltf) => {
        gltf.scene.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
            if (mat && mat.isMeshStandardMaterial) {
              mat.envMapIntensity = mat.metalness > 0.5 ? 1.38 : 0.88;
              mat.needsUpdate = true;
            }
          }
        });
        setScene(gltf.scene);
        continueRender(handle);
      },
      undefined,
      () => continueRender(handle),
    );
  }, [url]);
  if (!scene) return null;
  return <primitive object={scene} position={position} rotation={rotation} scale={scale} />;
};

const ContactShadow: React.FC<{
  pos: [number, number, number];
  size: [number, number];
  tex: THREE.Texture;
  opacity?: number;
}> = ({pos, size, tex, opacity = 0.72}) => (
  <mesh rotation={[-Math.PI * 0.5, 0, 0]} position={[pos[0], pos[1] + 0.004, pos[2]]} scale={[size[0], size[1], 1]} renderOrder={1}>
    <planeGeometry args={[1, 1]} />
    <meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

/** Blender 5.3.1 Smart Toaster + Live LCD + Bagel button feedback pulse + vibrate rattle */
const SmartToaster: React.FC<{pos: [number, number, number]; lcdTex: THREE.Texture; isError: boolean; shakeX: number; shakeZ: number; t: number}> = ({pos, lcdTex, isError, shakeX, shakeZ, t}) => (
  <group position={[pos[0] + shakeX, pos[1], pos[2] + shakeZ]}>
    <GlbAsset url="oddball_ep6_toaster/models/smart_toaster.glb" />
    {/* Live Flashing LCD Display seated cleanly in front of Blender bezel */}
    <mesh position={[0, 0.202, 0.171]}>
      <planeGeometry args={[0.365, 0.185]} />
      <meshBasicMaterial map={lcdTex} />
    </mesh>
    {/* Subtle additive error pulse halo over LCD when subscription expires */}
    <ScreenAlertPulse pos={[0, 0.202, 0.182]} t={t} active={isError} color="#FF3B4D" size={[0.56, 0.34]} rate={14} />
    {/* Status LED (solid crimson during expired subscription!) */}
    <mesh position={[0.176, 0.314, 0.156]}>
      <sphereGeometry args={[0.016, 12, 10]} />
      <meshBasicMaterial color={isError ? '#FF2A2A' : '#34D399'} />
    </mesh>
  </group>
);

/** Burnt toast plate upgraded with multi-puff curling CartoonSmokePlume (NO giant spheres!) */
const BurntToastPlate: React.FC<{pos: [number, number, number]; dropY: number; t: number}> = ({pos, dropY, t}) => (
  <group position={[pos[0], pos[1] + dropY, pos[2]]}>
    <mesh position={[0, 0.016, 0]} receiveShadow>
      <cylinderGeometry args={[0.21, 0.16, 0.03, 18]} />
      <meshToonMaterial color="#FAF7EE" gradientMap={TOON_RAMP} />
    </mesh>
    <mesh position={[0, 0.016, 0]} scale={[1.04, 1.15, 1.04]}>
      <cylinderGeometry args={[0.21, 0.16, 0.03, 18]} />
      <meshBasicMaterial color={INK} side={THREE.BackSide} />
    </mesh>
    <group position={[0, 0.095, -0.02]} rotation={[-0.45, 0.16, 0.08]}>
      <mesh castShadow>
        <boxGeometry args={[0.18, 0.18, 0.036]} />
        <meshToonMaterial color="#1D191B" gradientMap={TOON_RAMP} />
      </mesh>
      <mesh scale={[1.06, 1.06, 1.25]}>
        <boxGeometry args={[0.18, 0.18, 0.036]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, 0.085, 0]} scale={[1.06, 0.50, 0.30]}>
        <sphereGeometry args={[0.095, 12, 10]} />
        <meshToonMaterial color="#2C2628" gradientMap={TOON_RAMP} />
      </mesh>
      <mesh position={[0, 0.01, 0.020]}>
        <boxGeometry args={[0.09, 0.07, 0.005]} />
        <meshBasicMaterial color="#3A3234" />
      </mesh>
    </group>
    {/* Reusable multi-puff turbulent curling cartoon smoke */}
    <CartoonSmokePlume
      origin={[0, 0.18, -0.02]}
      t={t}
      count={14}
      height={0.72}
      spread={0.18}
      baseScale={0.16}
      speed={0.58}
      tintHot="#D8D4CC"
      tintCool="#6D7285"
      opacity={0.74}
    />
  </group>
);

// ===================== DECLARATIVE DIALOGUE-BASED PERFORMANCE TIMELINES =====================
const BOBBY_BEATS: PerfBeat[] = [
  {t: 0.0,  expr: 'frustrated', gesture: 'slamTable',   lean: [0.16, -0.06, 0], head: [0.06, -0.18, 0], gaze: [-0.5, 0.1], emphasis: 0.18},
  {t: 0.55, expr: 'angry',      gesture: 'pointLeft',   lean: [0.10, -0.12, 0], head: [0.02, -0.20, -0.04], gaze: [-0.6, 0.0], emphasis: 0.16},
  {t: 2.55, expr: 'rage',       gesture: 'headShake',   lean: [0.12, 0.0, 0],   head: [-0.04, 0.0, 0.06], gaze: [0.0, 0.0], sweat: true, emphasis: 0.18},
  {t: 4.92, expr: 'frustrated', gesture: 'handsOnHips', lean: [0.04, -0.10, 0], head: [0, -0.22, 0], gaze: [-0.5, 0.0]},
  {t: 13.70,expr: 'suspicious', gesture: 'crossArms',   lean: [-0.04, 0.0, 0],  head: [0.04, 0.05, -0.08], gaze: [0.25, 0.0]},
  {t: 15.40,expr: 'angry',      gesture: 'pointLeft',   lean: [0.12, -0.14, 0], head: [0.02, -0.24, 0], gaze: [-0.6, 0.0], sweat: true, emphasis: 0.14},
  {t: 17.05,expr: 'rage',       gesture: 'raiseBoth',   lean: [0.18, 0.0, 0],   head: [-0.04, 0.0, 0.05], gaze: [0.0, 0.0], sweat: true, emphasis: 0.22},
  {t: 19.0, expr: 'confused',   gesture: 'shrug',       lean: [0.0, -0.12, 0],  head: [0.02, -0.24, 0.08], gaze: [-0.5, 0.0]},
];

const JACK_BEATS: PerfBeat[] = [
  {t: 0.0,  expr: 'deadpan',    gesture: 'holdRight',   lean: [0.0, 0.04, 0],   head: [0, 0.14, 0], gaze: [0.4, 0.0]},
  {t: 5.05, expr: 'deadpan',    gesture: 'shrug',       lean: [-0.02, 0.0, 0],  head: [0.02, 0.04, 0.08], gaze: [0.0, 0.0], emphasis: 0.06},
  {t: 6.80, expr: 'smirk',      gesture: 'holdRight',   lean: [0.02, 0.02, 0],  head: [0.04, 0.08, -0.05], gaze: [0.28, 0.0]},
  {t: 25.82,expr: 'halfblink',  gesture: 'holdRight',   lean: [0.0, 0.0, 0],    head: [0.06, 0.02, -0.07], gaze: [0.0, 0.0]},
  {t: 26.65,expr: 'deadpan',    gesture: 'holdRight',   lean: [0.02, 0.0, 0],   head: [0.04, 0.0, -0.04], gaze: [0.0, 0.0]},
];

const RICHIE_BEATS: PerfBeat[] = [
  {t: 0.0,  expr: 'smug',       gesture: 'confident',   lean: [-0.05, 0, 0],    head: [-0.03, 0.0, 0.05], gaze: [0.0, 0.0]},
  {t: 8.70, expr: 'smug',       gesture: 'showReceipt', lean: [-0.05, 0.06, 0], head: [-0.04, 0.05, 0.08], gaze: [0.0, 0.0], emphasis: 0.10},
  {t: 10.90,expr: 'smug',       gesture: 'pointLeft',   lean: [0.02, -0.08, 0], head: [-0.02, -0.10, 0.04], gaze: [-0.25, 0.0]},
  {t: 14.32,expr: 'smirk',      gesture: 'leanBack',    lean: [-0.08, 0.0, 0],  head: [-0.05, 0.04, -0.06], gaze: [0.0, 0.0], emphasis: 0.08},
  {t: 21.44,expr: 'confused',   gesture: 'holdPhone',   lean: [0.04, 0.0, 0],   head: [0.08, -0.08, -0.05], gaze: [-0.4, 0.2], sweat: true, emphasis: 0.14},
  {t: 22.90,expr: 'surprised',  gesture: 'holdPhone',   lean: [-0.08, 0.0, 0],  head: [-0.02, 0.0, 0.06], gaze: [-0.2, 0.1], sweat: true, emphasis: 0.16},
  {t: 24.25,expr: 'shocked',    gesture: 'shockRecoil', lean: [-0.16, 0.0, 0],  head: [-0.06, 0.0, 0.08], gaze: [0.0, 0.0], sweat: true, emphasis: 0.22, blend: 0.14},
];

const TIMMY_BEATS: PerfBeat[] = [
  {t: 0.0,  expr: 'happy',      gesture: 'holdRight',   lean: [0, 0.04, 0],     head: [0, 0.12, 0.04], gaze: [0.3, 0.0]},
  {t: 18.98,expr: 'excited',    gesture: 'showObject',  lean: [0.08, 0.0, 0],   head: [-0.04, 0.0, 0.08], gaze: [0.0, 0.0], emphasis: 0.18},
  {t: 20.85,expr: 'laughing',   gesture: 'celebrate',   lean: [0.02, 0.0, 0],   head: [0.04, 0.0, -0.06], gaze: [0.0, 0.0], emphasis: 0.18},
];

export const SetBefore: React.FC<{d: ReturnType<typeof useSetData>; f: number}> = ({d, f}) => {
  const t = f / 30;
  const boomDt = t - KABOOM_T;
  const boomActive = boomDt >= 0 && boomDt < 2.6;
  const doorSwing = boomActive ? Math.min(1, boomDt / 0.12) * Math.exp(-boomDt * 0.85) * 0.90 : 0;

  return (
    <group>
      {/* Single Calibrated Cinema Diner Lighting Rig */}
      <hemisphereLight args={['#C9DEFA', '#5A3C2E', 0.56]} />
      <directionalLight
        position={[-4.2, 5.4, 4.8]}
        intensity={2.40}
        color="#FFE4B5"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-6.5}
        shadow-camera-right={6.5}
        shadow-camera-top={5.5}
        shadow-camera-bottom={-4.5}
        shadow-camera-near={0.5}
        shadow-camera-far={22}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
        shadow-radius={2.4}
      />
      <directionalLight position={[0.5, 4.2, -3.5]} intensity={0.82} color="#9AC4FF" />
      <pointLight position={[0, 2.85, -0.55]} intensity={2.4} distance={10} decay={1.7} color="#FFD08A" />
      <pointLight position={[3.55, 2.75, -1.10]} intensity={2.3} distance={9} decay={1.7} color="#FFD28E" />
      <pointLight position={[-3.65, 2.75, -0.85]} intensity={1.5} distance={8} decay={1.8} color="#FFCC80" />
      <pointLight position={[2.22, 1.40, -3.00]} intensity={1.15} distance={4.8} decay={1.8} color="#38BDF8" />
      {boomActive && boomDt < 0.9 && (
        <pointLight position={[4.1, 1.5, -2.8]} color="#FF7A18" intensity={24 * Math.exp(-boomDt * 4.2)} distance={12} />
      )}

      {/* Glossy Waxed PBR Checkerboard Diner Tile Floor */}
      <mesh position={[0, 0, 0.5]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
        <planeGeometry args={[14.0, 10.0]} />
        <meshStandardMaterial map={d.checkerFloor} roughnessMap={d.floorRough} bumpMap={d.floorRough} bumpScale={0.014} roughness={0.55} metalness={0.08} envMapIntensity={0.85} />
      </mesh>
      <mesh position={[0, 3.75, 0.5]} rotation={[Math.PI * 0.5, 0, 0]}>
        <planeGeometry args={[14.0, 10.0]} />
        <meshToonMaterial color="#F2E4CC" gradientMap={TOON_RAMP} />
      </mesh>

      {/* Left & Right Diner Subway-Tiled + Wainscoted Side Walls */}
      {[-6.2, 6.2].map((wx, wi) => (
        <group key={'wall' + wi} position={[wx, 0, 0.5]} rotation={[0, wi === 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]}>
          <mesh position={[0, 0.58, 0]} receiveShadow><boxGeometry args={[10.0, 1.16, 0.2]} /><meshToonMaterial map={d.boothWood} gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, 2.45, 0]} receiveShadow><boxGeometry args={[10.0, 2.6, 0.2]} /><meshToonMaterial map={d.dinerSubwayWall} gradientMap={TOON_RAMP} /></mesh>
        </group>
      ))}

      {/* Back Wall with Panoramic Neon-Bordered Windows */}
      <mesh position={[-1.4, 0.58, -4.2]} receiveShadow><boxGeometry args={[9.6, 1.16, 0.24]} /><meshToonMaterial map={d.boothWood} gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[-1.4, 3.38, -4.2]}><boxGeometry args={[9.6, 0.78, 0.24]} /><meshToonMaterial map={d.dinerSubwayWall} gradientMap={TOON_RAMP} /></mesh>
      {[-6.1, -2.25, 1.65].map((px, pi) => (
        <mesh key={pi} position={[px, 2.1, -4.2]}><boxGeometry args={[0.26, 2.2, 0.28]} /><meshToonMaterial color="#D8E2EE" gradientMap={TOON_RAMP} /></mesh>
      ))}
      <mesh position={[-2.2, 3.01, -4.05]}><boxGeometry args={[7.8, 0.055, 0.04]} /><meshStandardMaterial color="#58E8FF" emissive="#4AD2FF" emissiveIntensity={1.1} /></mesh>
      <mesh position={[-2.2, 1.19, -4.05]}><boxGeometry args={[7.8, 0.045, 0.04]} /><meshStandardMaterial color="#FF5E7E" emissive="#FF446A" emissiveIntensity={0.95} /></mesh>
      <mesh position={[-2.2, 2.1, -4.18]}><planeGeometry args={[7.5, 1.9]} /><meshPhysicalMaterial color="#BCE6FF" transparent opacity={0.14} roughness={0.08} metalness={0.1} depthWrite={false} /></mesh>

      {/* Solid Right-Rear Counter Wall */}
      <mesh position={[4.1, 2.45, -4.2]} receiveShadow><boxGeometry args={[4.6, 2.6, 0.24]} /><meshToonMaterial map={d.dinerSubwayWall} gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[4.1, 0.58, -4.14]} receiveShadow><boxGeometry args={[4.6, 1.16, 0.16]} /><meshToonMaterial map={d.boothWood} gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[3.35, 2.92, -4.04]}><planeGeometry args={[2.05, 0.90]} /><meshBasicMaterial map={d.neonDinerSign} /></mesh>
      <mesh position={[2.22, 2.02, -4.04]}><planeGeometry args={[1.38, 0.70]} /><meshBasicMaterial map={d.menuBoard} /></mesh>
      <mesh position={[5.62, 2.52, -4.04]}><circleGeometry args={[0.32, 24]} /><meshBasicMaterial map={d.dinerClock} /></mesh>

      {/* Swinging KITCHEN Door + Turbulent Multi-Puff Smoke Plume + Sparks! */}
      <group position={[4.35, 0, -4.00]}>
        <mesh position={[0, 1.22, 0]}><boxGeometry args={[1.24, 2.44, 0.12]} /><meshToonMaterial color="#252834" gradientMap={TOON_RAMP} /></mesh>
        <group position={[-0.56, 0, 0.04]} rotation={[0, -doorSwing, 0]}>
          <mesh position={[0.56, 1.18, 0]}><boxGeometry args={[1.10, 2.34, 0.08]} /><meshToonMaterial color="#C83B32" gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0.56, 1.72, 0.05]}><circleGeometry args={[0.24, 18]} /><meshBasicMaterial color={boomActive && boomDt < 0.8 ? '#FF9F1C' : '#334155'} /></mesh>
          <mesh position={[0.56, 0.44, 0.05]}><boxGeometry args={[0.92, 0.65, 0.02]} /><meshToonMaterial color="#DCE4EE" gradientMap={TOON_RAMP} /></mesh>
        </group>

        {boomActive && (
          <>
            {boomDt < 0.55 && (
              <mesh position={[0, 1.25, 0.45]} scale={0.55 + boomDt * 4.4}>
                <dodecahedronGeometry args={[0.52, 0]} />
                <meshBasicMaterial color={boomDt < 0.20 ? '#FFF3B0' : '#FF9F1C'} transparent opacity={Math.max(0, 1 - boomDt / 0.55)} depthWrite={false} />
              </mesh>
            )}
            <CartoonSmokePlume
              origin={[0, 1.05, 0.62]}
              t={t}
              tStart={KABOOM_T}
              burstDur={2.6}
              burstStagger={0.18}
              count={28}
              height={2.15}
              spread={1.36}
              baseScale={0.82}
              tintHot="#F7EFE6"
              tintCool="#6B7280"
              opacity={0.82}
            />
            <SparkBurst origin={[0, 1.28, 0.68]} tStart={KABOOM_T} t={t} count={18} speed={3.2} color="#FFD166" />
          </>
        )}
      </group>

      {/* Blender 5.3 Sculpted Vintage Jukebox */}
      <GlbAsset url="oddball_ep6_toaster/models/vintage_jukebox.glb" position={[2.22, 0, -3.58]} />

      {/* Hanging Ceiling Pendant Lamps + Soft Light Cones */}
      {[-3.85, 0.0, 3.65].map((lx, li) => (
        <group key={'lamp' + li} position={[lx, 3.25, -0.7]}>
          <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.025, 0.025, 0.56, 8]} /><meshBasicMaterial color="#1D1E26" /></mesh>
          <mesh><coneGeometry args={[0.32, 0.24, 14]} /><meshStandardMaterial color={li === 1 ? '#D62828' : '#2E969A'} roughness={0.28} metalness={0.35} /></mesh>
          <mesh position={[0, -0.10, 0]}><sphereGeometry args={[0.10, 10, 8]} /><meshStandardMaterial color="#FFF6C4" emissive="#FFE58F" emissiveIntensity={1.6} /></mesh>
          <mesh position={[0, -1.05, 0]}>
            <planeGeometry args={[1.65, 1.90]} />
            <meshBasicMaterial map={d.lampCone} transparent opacity={0.44} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Subtle Golden Atmospheric Dust Motes floating through the diner */}
      <DustMotes center={[0.8, 0.4, -0.8]} spread={[6.5, 2.2, 2.8]} count={26} t={t} color="#FFE9B8" size={0.036} />

      {/* Exterior Street & Muted Terracotta Brick Townhouses */}
      <mesh position={[-1.0, -0.02, -8.5]} rotation={[-Math.PI * 0.5, 0, 0]}><planeGeometry args={[28, 8.8]} /><meshToonMaterial color="#D6CFC2" gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[-1.0, -0.03, -9.8]} rotation={[-Math.PI * 0.5, 0, 0]}><planeGeometry args={[28, 6.2]} /><meshToonMaterial map={d.asphaltRoad} gradientMap={TOON_RAMP} /></mesh>
      {[{x: -5.4, h: 4.8, awnY: 2.2}, {x: -0.6, h: 5.2, awnY: 2.3}, {x: 4.2, h: 4.6, awnY: 2.2}].map((b, bi) => (
        <group key={'brickshop' + bi} position={[b.x, 0, -12.6]}>
          <mesh position={[0, b.h * 0.5, 0]}><boxGeometry args={[4.85, b.h, 2.0]} /><meshToonMaterial map={d.brickFacadeTex} gradientMap={TOON_RAMP} /></mesh>
          <mesh position={[0, b.awnY, 1.38]} rotation={[0.42, 0, 0]}><boxGeometry args={[3.9, 0.10, 0.92]} /><meshToonMaterial map={d.awningStripeTex} gradientMap={TOON_RAMP} /></mesh>
        </group>
      ))}
      <group position={[-1.4, 0, -7.8]} rotation={[0, Math.PI * 0.48, 0]} scale={0.92}>
        <SculptedSedanShell color="#722FD6" leatherTex={d.leatherSeat} dashTex={d.dashGauge} brakeOn={false} wheelRot={0} />
      </group>
    </group>
  );
};

export const SetAfter: React.FC<{d: ReturnType<typeof useSetData>; f: number; st: any; cam: THREE.Vector3; vel: any; tod: any}> = ({d, f}) => {
  const t = f / 30;
  const toastDrop = t < 0.22 ? (1 - sm(t / 0.22)) * 0.65 : 0;
  const isError = t >= SHOT_REAL.toaster_error - 0.15;
  const vibrate = isError && t < SHOT_REAL.timmy_crunch;
  const toasterShakeX = vibrate ? Math.sin(t * 58) * 0.013 : 0;
  const toasterShakeZ = vibrate ? Math.cos(t * 47) * 0.006 : 0;
  const phoneBeat = t >= SHOT_REAL.richie_phone - 0.10;
  const receiptBeat = t >= SHOT_REAL.richie_flex && t < 11.90;
  const boomBeat = t >= KABOOM_T;

  // Richie confident entrance slide (8.57 -> 9.15s)
  const richieEnter = sm(cl((t - SHOT_REAL.richie_flex) / 0.55));
  const richieX = t < SHOT_REAL.richie_flex ? 3.85 : 3.85 - 0.43 * richieEnter;

  const toasterMood: ToasterMood =
    t >= KABOOM_T ? 'dead'
    : t >= SHOT_REAL.richie_phone ? 'overheat'
    : t >= SHOT_REAL.toaster_error - 0.15 ? 'expired'
    : 'fee';
  const toasterRattle = t >= KABOOM_T ? 0 : t >= SHOT_REAL.richie_phone ? 1.0 : vibrate ? 0.65 : 0;
  const toasterSmoke = t >= KABOOM_T ? 0.95 : t >= SHOT_REAL.richie_phone ? 0.55 : vibrate ? 0.25 : 0;

  // Evaluate FULL personality-modulated dialogue performances!
  const bobbyMouth = mouthFor('bobby', t);
  const jackMouth = mouthFor('jack', t);
  const richieMouth = mouthFor('richie', t);
  const timmyMouth = mouthFor('timmy', t);

  const bobbyP = evalPerformance(BOBBY_BEATS, t, {who: 'bobby', phase: 0.4, speaking: isSpeaking('bobby', t), mouthOpen: bobbyMouth});
  const jackP  = evalPerformance(JACK_BEATS,  t, {who: 'jack',  phase: 1.8, speaking: isSpeaking('jack', t),  mouthOpen: jackMouth, idleAmp: 0.85});
  const richieP = evalPerformance(RICHIE_BEATS, t, {who: 'richie', phase: 3.1, speaking: isSpeaking('richie', t), mouthOpen: richieMouth});
  const timmyP = evalPerformance(TIMMY_BEATS, t, {who: 'timmy', phase: 4.5, speaking: isSpeaking('timmy', t), mouthOpen: timmyMouth});

  return (
    <group>
      {/* ===================== 1. MAIN CENTER BOOTH ===================== */}
      <group position={[0, 0, -1.16]}>
        <mesh position={[0, 0.23, 0]} receiveShadow><boxGeometry args={[2.16, 0.46, 0.72]} /><meshToonMaterial map={d.leatherSeat} gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.72, -0.28]} receiveShadow><boxGeometry args={[2.16, 0.62, 0.18]} /><meshToonMaterial map={d.leatherSeat} gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[0, 0.46, 0]} scale={[1.01, 1.02, 1.02]}><boxGeometry args={[2.16, 0.46, 0.72]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      </group>

      {/* Retro Speckled Formica Diner Table */}
      <group position={[0, 0, -0.35]}>
        {[-0.65, 0.65].map((lx, i) => (
          <group key={i}>
            <mesh position={[lx, 0.36, 0]} castShadow><cylinderGeometry args={[0.06, 0.14, 0.72, 16]} /><meshStandardMaterial color="#E2E8F0" roughness={0.22} metalness={0.78} /></mesh>
            <ContactShadow pos={[lx, -0.001, 0]} size={[0.56, 0.56]} tex={d.softShadow} opacity={0.68} />
          </group>
        ))}
        <mesh position={[0, 0.73, 0]} receiveShadow castShadow>
          <boxGeometry args={[2.04, 0.065, 0.96]} />
          <meshPhysicalMaterial map={d.formicaTex} roughness={0.24} metalness={0.04} clearcoat={0.55} clearcoatRoughness={0.18} />
        </mesh>
        <mesh position={[0, 0.73, 0.483]}>
          <boxGeometry args={[2.06, 0.068, 0.012]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.20} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0.73, 0]} scale={[1.01, 1.15, 1.02]}><boxGeometry args={[2.04, 0.065, 0.96]} /><meshBasicMaterial color="#181920" side={THREE.BackSide} /></mesh>

        {/* Blender 5.3.1 Smart Toaster Performer (animated LCD face, LEDs, Bagel pulse, rattle & escalating smoke!) */}
        <ToasterPerformer
          pos={[0.42, 0.76, 0.02]}
          t={t}
          mood={toasterMood}
          model={<GlbAsset url="oddball_ep6_toaster/models/smart_toaster.glb" />}
          bagelCueT={11.8}
          rattle={toasterRattle}
          smokeLevel={toasterSmoke}
        />
        <ContactShadow pos={[0.42, 0.761, 0.02]} size={[0.72, 0.48]} tex={d.softShadow} opacity={0.78} />
        <BurntToastPlate pos={[0.76, 0.76, 0.22]} dropY={toastDrop} t={t} />
        <ContactShadow pos={[0.76, 0.761, 0.22]} size={[0.48, 0.48]} tex={d.softShadow} opacity={0.56} />

        {/* Classic Diner Condiments */}
        <mesh position={[-0.78, 0.85, -0.14]} castShadow><cylinderGeometry args={[0.035, 0.042, 0.18, 12]} /><meshPhysicalMaterial color="#C82323" roughness={0.26} clearcoat={0.5} /></mesh>
        <ContactShadow pos={[-0.78, 0.761, -0.14]} size={[0.16, 0.16]} tex={d.softShadow} opacity={0.52} />
        <mesh position={[-0.66, 0.85, -0.08]} castShadow><cylinderGeometry args={[0.035, 0.042, 0.18, 12]} /><meshPhysicalMaterial color="#EAB308" roughness={0.26} clearcoat={0.5} /></mesh>
        <ContactShadow pos={[-0.66, 0.761, -0.08]} size={[0.16, 0.16]} tex={d.softShadow} opacity={0.52} />
        <mesh position={[-0.36, 0.82, 0.12]} castShadow><boxGeometry args={[0.11, 0.12, 0.09]} /><meshStandardMaterial color="#E2E8F0" roughness={0.20} metalness={0.80} /></mesh>
        <ContactShadow pos={[-0.36, 0.761, 0.12]} size={[0.20, 0.18]} tex={d.softShadow} opacity={0.52} />
      </group>

      {/* Steam wisps rising gently from Jack's hot coffee mug */}
      <SteamWisps origin={[-0.32, 0.90, -0.78]} t={t} count={7} height={0.44} scale={0.09} />

      {/* Grounded contact shadows beneath standing characters */}
      <ContactShadow pos={[-1.42 + timmyP.weightShiftX, 0, -0.22]} size={[0.64, 0.42]} tex={d.softShadow} opacity={0.76} />
      <ContactShadow pos={[1.28 + bobbyP.weightShiftX, 0, -0.10]} size={[0.66, 0.42]} tex={d.softShadow} opacity={0.76} />
      <ContactShadow pos={[richieX + richieP.weightShiftX, 0, -1.18]} size={[0.68, 0.44]} tex={d.softShadow} opacity={0.76} />

      {/* JACK MILLER (expressive dry straight-man with auto-blinks, shrug, eye darts & coffee!) */}
      <Cast3D
        who="jack"
        position={[-0.56 + jackP.weightShiftX, 0.10 + jackP.bobY, -1.04]}
        rotation={[0, 0.12, 0]}
        scale={0.96}
        sit={true}
        expr={jackP.expr as any}
        gaze={jackP.gaze}
        mouthOpen={jackMouth}
        headTilt={jackP.headTilt}
        torsoTilt={jackP.torsoTilt}
        squash={jackP.squash}
        coffeeInRight={true}
        limbs={jackP.limbs}
      />

      {/* TIMMY (cheerful bounce, excited -> laughing rock-crunch upgrade!) */}
      <Cast3D
        who="timmy"
        position={[-1.42 + timmyP.weightShiftX, timmyP.bobY, -0.22]}
        rotation={[0, 0.08, 0]}
        scale={0.90}
        expr={timmyP.expr as any}
        gaze={timmyP.gaze}
        mouthOpen={timmyMouth}
        headTilt={timmyP.headTilt}
        torsoTilt={timmyP.torsoTilt}
        squash={timmyP.squash}
        charcoalToastInRight={true}
        toastBitten={t >= CRUNCH_T}
        limbs={timmyP.limbs}
      />

      {/* BOBBY BROWN (expressive rage, table slam, point, frustrated, cross-arms, suspicious blink!) */}
      <Cast3D
        who="bobby"
        position={[1.28 + bobbyP.weightShiftX, bobbyP.bobY, -0.10]}
        rotation={[0, -0.46, 0]}
        scale={0.96}
        expr={bobbyP.expr as any}
        gaze={bobbyP.gaze}
        mouthOpen={bobbyMouth}
        sweat={bobbyP.sweat}
        headTilt={bobbyP.headTilt}
        torsoTilt={bobbyP.torsoTilt}
        squash={bobbyP.squash}
        limbs={bobbyP.limbs}
      />

      {/* ===================== 2. ESPRESSO COUNTER & RICHIE RICH ===================== */}
      <group position={[3.85, 0, -2.25]}>
        <mesh position={[0, 0.48, 0]} receiveShadow castShadow><boxGeometry args={[3.2, 0.96, 0.80]} /><meshPhysicalMaterial color="#319094" roughness={0.34} clearcoat={0.35} /></mesh>
        <mesh position={[0, 0.08, 0.41]}><boxGeometry args={[3.2, 0.14, 0.02]} /><meshStandardMaterial color="#E2E8F0" roughness={0.20} metalness={0.82} /></mesh>
        <mesh position={[0, 0.98, 0]} receiveShadow castShadow><boxGeometry args={[3.3, 0.08, 0.90]} /><meshPhysicalMaterial map={d.formicaTex} roughness={0.22} clearcoat={0.55} /></mesh>
        <ContactShadow pos={[-0.95, 1.021, -0.06]} size={[0.72, 0.48]} tex={d.softShadow} opacity={0.62} />
        <ContactShadow pos={[0.18, 1.021, 0.16]} size={[0.62, 0.50]} tex={d.softShadow} opacity={0.62} />
        <GlbAsset url="oddball_ep6_toaster/models/retro_espresso.glb" position={[-0.95, 1.02, -0.06]} />
        <GlbAsset url="oddball_ep6_toaster/models/cash_register.glb" position={[0.18, 1.02, 0.16]} rotation={[0, -0.18, 0]} />
      </group>

      {/* RICHIE RICH (walk-in entrance, holding receipt -> gold card flex -> buzzing phone -> shock recoil!) */}
      <Cast3D
        who="richie"
        position={[richieX + richieP.weightShiftX, richieP.bobY, -1.18]}
        rotation={[0, -0.26, 0]}
        scale={0.98}
        expr={richieP.expr as any}
        gaze={richieP.gaze}
        mouthOpen={richieMouth}
        sweat={richieP.sweat}
        headTilt={richieP.headTilt}
        torsoTilt={richieP.torsoTilt}
        squash={richieP.squash}
        shadesLift={richieP.shadesLift}
        goldCardInRight={!phoneBeat}
        receiptInLeft={receiptBeat}
        receiptTex={d.receiptSmall}
        phoneInLeft={phoneBeat}
        phoneTex={d.phoneAlert}
        limbs={richieP.limbs}
      />
    </group>
  );
};
