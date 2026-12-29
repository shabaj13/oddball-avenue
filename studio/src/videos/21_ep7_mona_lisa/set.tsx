import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import {Cast3D} from '../../engine/chars/Cast3D';
import {evalPerformance, walkCycle, type PerfBeat} from '../../engine/chars/performance';
import {DustMotes, ImpactPopBurst, SteamWisps, SunShafts} from '../../engine/fx/VfxLayer';
import {TOON_RAMP} from '../19_ep6_smart_toaster/PaintedTextures';
import {buildLouvreTextures} from './LouvreTextures';
import {isSpeaking, mouthFor, sm, cl} from './stage';
import {PANIC_T, SHOT_REAL} from './timeline';
import {EP7_LAYOUT} from './solids';

// Ep7 dramatic violet-shadow toon ramp (matched to v4_009.5s / v4_050.0s: shadow floor ~0.22 luma, hue ~262°, NEVER grey!)
const VIOLET_TOON_RAMP = (() => {
  const d = new Uint8Array([
    54,  34,  98, 255,   // deep violet core shadow (~21% luma, B-G=+64)
    106, 80, 152, 255,   // rich plum-violet mid shadow
    182, 166, 206, 255,  // lavender transition band
    236, 228, 240, 255,  // clean roll-off
    255, 246, 232, 255,  // warm amber-ivory lit highlight
  ]);
  const t = new THREE.DataTexture(d, 5, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
})();

/** Real practical lamp: casts a warm golden pool AND a crisp real shadow via aimed SpotLight + bulb wall-wash halo. */
const RealLamp: React.FC<{
  pos: [number, number, number];
  target: [number, number, number];
  intensity: number;
  angle?: number;
  penumbra?: number;
  distance?: number;
  color?: string;
  washPos?: [number, number, number];
  washIntensity?: number;
  shadowMap?: number;
}> = ({
  pos,
  target,
  intensity,
  angle = 0.80,
  penumbra = 0.56,
  distance = 9.0,
  color = '#FFB85C',
  washPos,
  washIntensity = 2.6,
  shadowMap = 1024,
}) => {
  const tgt = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(target[0], target[1], target[2]);
    return o;
  }, [target[0], target[1], target[2]]);
  return (
    <group>
      <primitive object={tgt} />
      <spotLight
        position={pos}
        target={tgt}
        intensity={intensity}
        angle={angle}
        penumbra={penumbra}
        decay={1.45}
        distance={distance}
        color={color}
        castShadow
        shadow-mapSize={[shadowMap, shadowMap]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.025}
        shadow-radius={4}
      />
      {washPos && (
        <pointLight
          position={washPos}
          intensity={washIntensity}
          distance={2.8}
          decay={2.0}
          color="#FFD28A"
        />
      )}
    </group>
  );
};

export const AUDIO = {
  voice: 'oddball_ep7_monalisa/voice.wav',
  bed: 'oddball_ep7_monalisa/bed.wav',
  amb: 'oddball_ep7_monalisa/sfx/museum_amb.wav',
  duck: 0.22,
  room: 0.0,
};

export function useSetData() {
  return useMemo(() => buildLouvreTextures(), []);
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
              mat.envMapIntensity = mat.metalness > 0.5 ? 1.35 : 0.88;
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

const ContactShadow: React.FC<{pos: [number, number, number]; size: [number, number]; tex: THREE.Texture; opacity?: number}> = ({pos, size, tex, opacity = 0.72}) => (
  <mesh rotation={[-Math.PI * 0.5, 0, 0]} position={[pos[0], pos[1] + 0.004, pos[2]]} scale={[size[0], size[1], 1]} renderOrder={1}>
    <planeGeometry args={[1, 1]} />
    <meshBasicMaterial map={tex} color="#22104A" transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

// ===================== FRAME-EXACT ACTING HELPERS (30 fps) =====================
/** Smooth 0->1->0 trapezoid envelope across frame range [a, b] with soft in/out ramps. */
const envF = (fr: number, a: number, b: number, ramp = 3) =>
  sm(cl((fr - a) / Math.max(1, ramp))) * (1 - sm(cl((fr - b) / Math.max(1, ramp))));
/** Sharp pulse bell peaking at 1.0 halfway between frames [a, b]. */
const pulseF = (fr: number, a: number, b: number) =>
  fr < a || fr > b ? 0 : Math.sin(((fr - a) / Math.max(1, b - a)) * Math.PI);
/** Multiply two squash vectors cleanly. */
const mulSq = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [
  a[0] * b[0], a[1] * b[1], a[2] * b[2],
];

// ===================== PERFORMANCE TIMELINES (Frame-Locked @ 30 fps) =====================
const VINCENZO_GALLERY_BEATS: PerfBeat[] = [
  // HOOK (f0–f90): Frame 0 already mid-action scrubbing/jiggling Mona Lisa frame edge, locked eye-contact straight at lens!
  {t: 0.0,       expr: 'smug',       gesture: 'idle',        gaze: [0.0, 0.0], head: [0.0, 0.0, -0.04], lean: [0.04, 0, 0]},
  {t: 90 / 30,   expr: 'suspicious', gesture: 'idle',        gaze: [-0.55, 0], head: [0.0, -0.10, 0], blend: 0.16}, // "zero guns" dart left
  {t: 124 / 30,  expr: 'suspicious', gesture: 'idle',        gaze: [0.55, 0],  head: [0.0,  0.10, 0], blend: 0.14}, // "zero lasers" dart right
  {t: 157 / 30,  expr: 'smug',       gesture: 'showObject',  gaze: [0.0, 0],   lean: [-0.04, 0, 0], emphasis: 0.08, blend: 0.12}, // "$10 apron" pinch/puff
  {t: 171 / 30,  expr: 'neutral',    gesture: 'idle',        gaze: [0.0, 0],   blend: 0.16},
  // Beat 2: Step one: look bored (f203–f237)
  {t: 203 / 30,  expr: 'deadpan',    gesture: 'idle',        lean: [0.07, 0, 0], head: [0.05, 0, -0.04], blend: 0.16},
  // Beat 2: Step two anticipation dart-glance L/R (f259–f272)
  {t: 259 / 30,  expr: 'suspicious', gesture: 'idle',        gaze: [-0.65, 0], head: [0.0, -0.14, 0], blend: 0.08},
  {t: 266 / 30,  expr: 'suspicious', gesture: 'idle',        gaze: [0.65, 0],  head: [0.0,  0.14, 0], blend: 0.08},
  // Both arms shoot up to frame corners -> unhook at f290!
  {t: 273 / 30,  expr: 'smug',       gesture: 'raiseBoth',   lean: [0.08, 0, 0], head: [-0.10, 0, 0], emphasis: 0.12, blend: 0.14},
  {t: 298 / 30,  expr: 'happy',      gesture: 'showObject',  lean: [0.02, 0, 0], head: [0.0, 0, 0], emphasis: 0.14, blend: 0.16},
];

const VINCENZO_WADDLE_BEATS: PerfBeat[] = [
  {t: 11.9,     expr: 'nervous',    gesture: 'idle',        lean: [0.10, 0.08, 0], sweat: true},
  // +6f reaction lag after Richie's "state-of-the-art" (f416 -> f422 freeze!)
  {t: 422 / 30, expr: 'surprised',  gesture: 'shrug',       lean: [0.02, 0.0, 0],  gaze: [-0.65, 0], sweat: true, emphasis: 0.10, blend: 0.06},
  {t: 439 / 30, expr: 'nervous',    gesture: 'idle',        lean: [0.12, 0.10, 0], gaze: [0.5, 0], sweat: true, blend: 0.12},
];

const VINCENZO_DOOR_BEATS: PerfBeat[] = [
  {t: 16.9,     expr: 'nervous',    gesture: 'idle',        lean: [0.06, 0, 0], sweat: true, gaze: [0.45, 0]},
  // Plea: "Help a guy out?" (f585–f610)
  {t: 585 / 30, expr: 'nervous',    gesture: 'pointLeft',   lean: [0.04, 0, 0], head: [0.0, 0.18, -0.06], gaze: [0.60, 0], sweat: true, emphasis: 0.08, blend: 0.14},
  // +7f lag after door clicks open at f635 -> f642 eyes widen + grateful wave!
  {t: 642 / 30, expr: 'surprised',  gesture: 'wave',        lean: [-0.03, 0.14, 0], head: [0.0, 0.24, 0], gaze: [0.55, 0], emphasis: 0.10, blend: 0.10},
  {t: 650 / 30, expr: 'happy',      gesture: 'wave',        lean: [0.0, 0.14, 0],   head: [0.0, 0.22, 0], gaze: [0.45, 0], blend: 0.12},
];

const VINCENZO_CLOSET_BEATS: PerfBeat[] = [
  {t: 32.8,      expr: 'smug',      gesture: 'handsOnHips', lean: [-0.04, 0, 0], head: [-0.02, 0, 0.04], emphasis: 0.10},
  // Motivated head/eye-only glance at crooked Mona Lisa behind shoulder ("closet", f1030–f1048)
  {t: 1030 / 30, expr: 'smug',      gesture: 'handsOnHips', gaze: [0.45, 0.15], head: [-0.04, 0.16, 0.05], blend: 0.14},
  {t: 1049 / 30, expr: 'smug',      gesture: 'handsOnHips', gaze: [0.0, 0.0],   head: [-0.02, 0.0, 0.04],  blend: 0.14},
  // Punchline "Lightwork!" (f1070–f1087)
  {t: 1070 / 30, expr: 'laughing',  gesture: 'point',       lean: [-0.06, 0, 0], head: [-0.04, 0.08, 0.08], emphasis: 0.14, blend: 0.10},
  {t: 1084 / 30, expr: 'smug',      gesture: 'handsOnHips', lean: [-0.03, 0, 0], head: [0.0, 0.0, 0.04], emphasis: 0.05, blend: 0.16},
];

const RICHIE_BEATS: PerfBeat[] = [
  // Proudly sips tea facing blindly forward (rotY = 0.00 locked!)
  {t: 11.9,      expr: 'smug',      gesture: 'holdRight',   lean: [-0.05, 0, 0], head: [-0.02, 0, 0.04]},
  {t: 378 / 30,  expr: 'smug',      gesture: 'showObject',  lean: [-0.06, 0, 0], head: [-0.08, 0, 0.03], blend: 0.20}, // sip
  {t: 416 / 30,  expr: 'smug',      gesture: 'holdRight',   lean: [-0.04, 0, 0], head: [0.06, 0, 0.05], emphasis: 0.06, blend: 0.18}, // "state-of-the-art" nod
  {t: 444 / 30,  expr: 'smug',      gesture: 'leanBack',    lean: [-0.07, 0, 0], blend: 0.22},
  // Beat 7: +4f realization lag! Holds smug smile f867–f868, PANIC hits at f869!
  {t: PANIC_T,   expr: 'shocked',   gesture: 'shockRecoil', lean: [-0.18, 0, 0], sweat: true, emphasis: 0.24, blend: 0.08},
  // Peak scream lunge on "WHERE" (f913)
  {t: 913 / 30,  expr: 'rage',      gesture: 'raiseBoth',   lean: [0.10, 0, 0],  sweat: true, emphasis: 0.20, blend: 0.08},
];

const TIMMY_BEATS: PerfBeat[] = [
  // +5f reaction lag into shot (f626): "Oh! Bet! Gotchu, fam!"
  {t: 626 / 30,  expr: 'excited',   gesture: 'holdLeft',    emphasis: 0.16, blend: 0.10},
  // Unlocks door with brass key at f635, enthusiastic wave overshoot f656
  {t: 650 / 30,  expr: 'laughing',  gesture: 'wave',        emphasis: 0.14, blend: 0.12},
  // Points left wrench toward Vincenzo's bulge ("flat microwave", f688)
  {t: 686 / 30,  expr: 'happy',     gesture: 'pointLeft',   head: [0.0, -0.14, 0.08], gaze: [-0.45, 0], emphasis: 0.10, blend: 0.12},
  {t: 709 / 30,  expr: 'laughing',  gesture: 'wave',        head: [0.0, 0.0, 0.05], blend: 0.16},
];

const JACK_BEATS: PerfBeat[] = [
  {t: 24.3,      expr: 'deadpan',   gesture: 'holdRight',   gaze: [0.0, 0]},
  // Subtle flat shrug on "28 hours" (f768–f779)
  {t: 768 / 30,  expr: 'halfblink', gesture: 'shrug',       emphasis: 0.04, blend: 0.14},
  {t: 780 / 30,  expr: 'deadpan',   gesture: 'holdRight',   blend: 0.16},
  // Head+eyes ONLY flick up-right toward "BRB — PHOTOS?" (f801–f822), body stays locked 0.00!
  {t: 801 / 30,  expr: 'deadpan',   gesture: 'holdRight',   gaze: [0.35, 0.20], head: [-0.08, 0.20, 0], blend: 0.12},
  {t: 826 / 30,  expr: 'deadpan',   gesture: 'holdRight',   gaze: [0.0, 0.0],   head: [0.0, 0.0, 0],    blend: 0.10},
  // Outro deadpan straight into lens
  {t: 36.7,      expr: 'deadpan',   gesture: 'holdRight',   gaze: [0.0, 0.0],   head: [0.0, 0.0, 0]},
];

export const SetBefore: React.FC<{d: ReturnType<typeof useSetData>; f: number}> = ({d, f}) => {
  const t = f / 30;
  const flashPulse = (Math.abs(t - 38.10) < 0.12 || Math.abs(t - 38.95) < 0.12 || Math.abs(t - 39.75) < 0.12);
  // Subtle organic breathing on 1911 practical sconces & skylight sweep for living museum atmosphere
  const sconcePulse = (i: number) => 26.5 + Math.sin(t * 2.1 + i * 1.45) * 4.5 + Math.sin(t * 4.7 + i) * 1.6;
  const shaftDrift = Math.sin(t * 0.85) * 1.15;
  const shaftDrift2 = Math.cos(t * 0.72) * 1.25;
  const floorSweep = ((t * 0.85) % 6.0) - 3.0;

  return (
    <group>
      {/* Dramatic low-key violet shadow base (matched to v4_009.5s / v4_050.0s: deep violet shadows, ZERO flat grey wash!) */}
      <ambientLight intensity={0.26} color="#522FA8" />
      <hemisphereLight args={['#6B4FD6', '#331C6E', 0.48]} />
      <directionalLight
        position={[-4.5, 6.2, 5.5]}
        intensity={flashPulse ? 3.0 : 0.48}
        color={flashPulse ? '#FFFFFF' : '#FFF0D4'}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-9.5}
        shadow-camera-right={11.5}
        shadow-camera-top={5.5}
        shadow-camera-bottom={-4.5}
        shadow-camera-near={0.5}
        shadow-camera-far={24}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
      />
      {/* Subtle cool-violet rim for silhouette separation only (does NOT flatten shadows) */}
      <directionalLight position={[2.2, 4.4, -3.5]} intensity={0.22} color="#8E78F0" />
      {/* Hero Louvre picture-rail spotlight over the Mona Lisa — BRIGHT warm golden pool + real violet shadow! */}
      <RealLamp
        pos={[0.0, 3.25, -0.35]}
        target={[0.0, 1.32, -1.72]}
        intensity={34.0}
        angle={0.50}
        penumbra={0.48}
        distance={7.2}
        color="#FFDC9E"
        shadowMap={1024}
      />

      {/* Waxed herringbone oak parquet floor (5-tone worn wood, receives BRIGHT warm lamp pools & violet shadows!) */}
      <mesh position={[3.5, 0, 1.5]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
        <planeGeometry args={[14.0, 8.2]} />
        <meshStandardMaterial color="#DFD6E4" map={d.parquetFloor} roughnessMap={d.parquetRough} bumpMap={d.parquetRough} bumpScale={0.015} roughness={0.50} metalness={0.06} envMapIntensity={0.30} />
      </mesh>

      {/* CLOSED SET — 4 enclosing Louvre Gallery walls + coffered ceiling (ZERO wall ends in camera path!) */}
      {/* North/Front gallery wall (behind Mona Lisa & exit door) */}
      <mesh position={[3.5, 2.08, -2.0]} receiveShadow>
        <boxGeometry args={[14.0, 4.16, 0.24]} />
        <meshToonMaterial color="#C8BDD4" map={d.galleryWall} gradientMap={VIOLET_TOON_RAMP} />
      </mesh>
      {/* South/Rear wall (behind cameras — closes reflections & zero void!) */}
      <mesh position={[3.5, 2.08, 5.4]} receiveShadow>
        <boxGeometry args={[14.0, 4.16, 0.24]} />
        <meshToonMaterial color="#C8BDD4" map={d.galleryWall} gradientMap={VIOLET_TOON_RAMP} />
      </mesh>
      {/* West side wall (x = -3.3) */}
      <mesh position={[-3.3, 2.08, 1.7]} rotation={[0, Math.PI * 0.5, 0]} receiveShadow>
        <boxGeometry args={[7.6, 4.16, 0.24]} />
        <meshToonMaterial color="#C8BDD4" map={d.galleryWall} gradientMap={VIOLET_TOON_RAMP} />
      </mesh>
      {/* East side wall (x = 10.3) */}
      <mesh position={[10.3, 2.08, 1.7]} rotation={[0, -Math.PI * 0.5, 0]} receiveShadow>
        <boxGeometry args={[7.6, 4.16, 0.24]} />
        <meshToonMaterial color="#C8BDD4" map={d.galleryWall} gradientMap={VIOLET_TOON_RAMP} />
      </mesh>
      {/* Coffered plaster Louvre ceiling */}
      <mesh position={[3.5, 4.12, 1.7]} rotation={[Math.PI * 0.5, 0, 0]}>
        <planeGeometry args={[14.0, 7.6]} />
        <meshToonMaterial map={d.ceilingCoffer} gradientMap={VIOLET_TOON_RAMP} />
      </mesh>
      {/* Baseboard + dirty corner moldings + gold ceiling crown wrapping all walls */}
      <mesh position={[3.5, 0.14, -1.86]}><boxGeometry args={[13.8, 0.28, 0.10]} /><meshToonMaterial color="#3E2A1C" gradientMap={VIOLET_TOON_RAMP} /></mesh>
      <mesh position={[3.5, 0.92, -1.86]}><boxGeometry args={[13.8, 0.08, 0.08]} /><meshToonMaterial color="#E2D6BE" gradientMap={VIOLET_TOON_RAMP} /></mesh>
      <mesh position={[3.5, 3.92, -1.84]}><boxGeometry args={[13.8, 0.16, 0.14]} /><meshToonMaterial color="#D6B664" gradientMap={VIOLET_TOON_RAMP} /></mesh>

      {/* BLENDER 5.3.1 Fluted Limestone Museum Columns along walls (closed monumental architecture!) */}
      {[-2.85, 1.35, 5.15, 9.65].map((cx, i) => (
        <group key={'col' + i}>
          <GlbAsset url="oddball_ep7_monalisa/models/gallery_column.glb" position={[cx, 0, -1.68]} />
          <ContactShadow pos={[cx, 0, -1.68]} size={[0.92, 0.92]} tex={d.softShadow} opacity={0.76} />
        </group>
      ))}

      {/* BLENDER 5.3.1 Classic 1911 Brass Wall Sconce Lamps — STRONG warm pools + subtle breathing light! */}
      {[-1.35, 1.98, 4.18, 6.88].map((lx, i) => (
        <group key={'sc' + i}>
          <GlbAsset url="oddball_ep7_monalisa/models/brass_sconce.glb" position={[lx, 2.38, -1.86]} />
          <RealLamp
            pos={[lx, 2.46, -1.36]}
            target={[lx + (i === 3 ? 0.65 : 0.0) + Math.sin(t * 1.1 + i) * 0.12, 0.0, -0.78]}
            intensity={sconcePulse(i)}
            angle={0.54}
            penumbra={0.50}
            distance={6.8}
            color="#FFD084"
            washPos={[lx, 2.50, -1.58]}
            washIntensity={2.3 + Math.sin(t * 2.4 + i) * 0.55}
            shadowMap={1024}
          />
        </group>
      ))}

      {/* Gentle swaying crimson Louvre wall banners between columns (motion life high on wall, zero collision!) */}
      {[-2.42, 0.86, 4.66, 6.18].map((bx, i) => (
        <group key={'bn' + i} position={[bx, 3.65, -1.82]} rotation={[0.04, 0, Math.sin(t * 1.7 + i * 1.3) * 0.045]}>
          <mesh position={[0, 0, 0.02]} rotation={[0, 0, Math.PI * 0.5]}>
            <cylinderGeometry args={[0.018, 0.018, 0.48, 8]} />
            <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh position={[0, -0.46, 0.015]}>
            <boxGeometry args={[0.38, 0.88, 0.025]} />
            <meshToonMaterial color={i % 2 === 0 ? '#7D1E2B' : '#58214D'} gradientMap={VIOLET_TOON_RAMP} />
          </mesh>
          <mesh position={[0, -0.88, 0.03]}>
            <boxGeometry args={[0.38, 0.06, 0.03]} />
            <meshStandardMaterial color="#E0BA52" metalness={0.82} roughness={0.32} />
          </mesh>
        </group>
      ))}

      {/* Slowly swaying overhead brass chandeliers lowered slightly to enrich upper-frame 3D depth parallax */}
      {[-0.25, 3.35, 7.15].map((cx, i) => (
        <group key={'ch' + i} position={[cx, 3.74, 0.42 + (i % 2) * 0.30]} rotation={[Math.cos(t * 1.15 + i) * 0.04, t * 0.28 + i * 0.9, Math.sin(t * 1.35 + i * 1.7) * 0.065]}>
          <mesh position={[0, -0.45, 0]}><cylinderGeometry args={[0.018, 0.018, 0.90, 8]} /><meshStandardMaterial color="#C89E36" metalness={0.88} roughness={0.25} /></mesh>
          <mesh position={[0, -0.92, 0]}><torusGeometry args={[0.42, 0.028, 8, 24]} /><meshStandardMaterial color="#D9B24A" metalness={0.88} roughness={0.22} /></mesh>
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const ang = (k / 6) * Math.PI * 2;
            return (
              <mesh key={k} position={[Math.cos(ang) * 0.42, -0.82, Math.sin(ang) * 0.42]}>
                <sphereGeometry args={[0.048, 8, 8]} />
                <meshStandardMaterial color="#FFF3BE" emissive="#FFBA52" emissiveIntensity={2.6} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* BLENDER 5.3.1 Tufted Burgundy Velvet Gallery Bench (grounded foreground/side interest!) */}
      <GlbAsset url="oddball_ep7_monalisa/models/gallery_bench.glb" position={[1.75, 0, 1.05]} rotation={[0, -0.22, 0]} />
      <ContactShadow pos={[1.75, 0, 1.05]} size={[1.68, 0.78]} tex={d.softShadow} opacity={0.58} />

      <mesh position={[0.0, 2.75, -1.85]}><planeGeometry args={[1.65, 0.50]} /><meshBasicMaterial map={d.louvrePlaque} /></mesh>

      <mesh position={[-1.95, 1.72, -1.85]}><boxGeometry args={[0.98, 1.24, 0.08]} /><meshStandardMaterial color="#C89E36" roughness={0.28} metalness={0.82} /></mesh>
      <mesh position={[-1.95, 1.72, -1.80]}><planeGeometry args={[0.84, 1.08]} /><meshBasicMaterial map={d.altArt1} /></mesh>
      <mesh position={[1.95, 1.72, -1.85]}><boxGeometry args={[0.98, 1.24, 0.08]} /><meshStandardMaterial color="#C89E36" roughness={0.28} metalness={0.82} /></mesh>
      <mesh position={[1.95, 1.72, -1.80]}><planeGeometry args={[0.84, 1.08]} /><meshBasicMaterial map={d.altArt2} /></mesh>

      <mesh position={[3.15, 2.22, -1.85]}><planeGeometry args={[1.45, 0.62]} /><meshBasicMaterial map={d.securitySign} /></mesh>

      {/* Low, wide velvet stanchion rope with gentle continuous sway */}
      {[-1.32, 1.32].map((sx, i) => (
        <group key={'st' + i}>
          <GlbAsset url="oddball_ep7_monalisa/models/velvet_stanchion.glb" position={[sx, 0, -0.45]} />
          <ContactShadow pos={[sx, 0, -0.45]} size={[0.42, 0.42]} tex={d.softShadow} opacity={0.62} />
        </group>
      ))}
      <mesh position={[0, 0.62 + Math.sin(t * 1.9) * 0.012, -0.45 + Math.cos(t * 1.5) * 0.014]} rotation={[0, 0, Math.PI * 0.5 + Math.sin(t * 1.9) * 0.008]}>
        <cylinderGeometry args={[0.022, 0.022, 2.62, 12]} />
        <meshStandardMaterial color="#9E1B24" roughness={0.72} />
      </mesh>

      {/* Moving sunlit floor skylight pools sweeping across herringbone parquet (bottom region life!) */}
      {[-1.2, 2.1, 5.6, 8.2].map((fx, i) => (
        <mesh
          key={'fp' + i}
          position={[fx + floorSweep * (i % 2 === 0 ? 1 : -0.85), 0.008, 0.35 + Math.sin(t * 0.9 + i) * 0.55]}
          rotation={[-Math.PI * 0.5, 0, 0.35]}
          renderOrder={2}
        >
          <planeGeometry args={[1.45, 4.1]} />
          <meshBasicMaterial
            color={i % 2 === 0 ? '#FFD892' : '#BFA3FF'}
            transparent
            opacity={0.135}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Sweeping volumetric skylight god-ray shafts across gallery wall & midground */}
      <SunShafts beams={[
        {pos: [-1.1 + shaftDrift, 2.25, -0.75], rot: [0, 0.14, 0.28 + Math.sin(t * 0.6) * 0.04], scale: [2.05, 5.4], opacity: 0.18, color: '#FFE4A8'},
        {pos: [ 2.6 + shaftDrift2, 2.25, -0.68], rot: [0, 0.14, 0.30 - Math.sin(t * 0.55) * 0.04], scale: [1.95, 5.2], opacity: 0.17, color: '#FFE8B8'},
        {pos: [ 6.4 + shaftDrift, 2.25, -0.70], rot: [0, 0.14, 0.26 + Math.cos(t * 0.65) * 0.04], scale: [2.00, 5.3], opacity: 0.17, color: '#FFE2A0'},
        {pos: [ 0.8 - shaftDrift2, 2.35,  0.45], rot: [0, -0.18, -0.24], scale: [1.75, 5.1], opacity: 0.11, color: '#A98CFF'},
        {pos: [ 4.8 - shaftDrift,  2.35,  0.55], rot: [0, -0.18, -0.26], scale: [1.80, 5.1], opacity: 0.11, color: '#A98CFF'},
      ]} />
      {/* Layered midground + foreground sunlit dust motes for strong real-depth parallax */}
      <DustMotes center={[2.8, 0.25, -0.55]} spread={[11.8, 3.3, 3.2]} count={84} t={t * 1.55} color="#FFE9B8" size={0.088} />
      <DustMotes center={[3.2, 0.35,  1.95]} spread={[12.4, 2.9, 1.4]} count={52} t={t * 1.90} color="#FFDFA0" size={0.128} />

      {/* ================= COZY 1911 PARIS APARTMENT CLOSET (x = -6.5) ================= */}
      <group position={[-6.5, 0, -0.5]}>
        <mesh position={[0, 0, 0]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[4.2, 4.2]} />
          <meshStandardMaterial color="#4B3626" roughness={0.85} envMapIntensity={0.28} />
        </mesh>
        {/* CLOSED 4-WALLED + CEILING 1911 PARIS APARTMENT CLOSET (South wall far behind camera!) */}
        <mesh position={[0, 1.75, -1.2]} receiveShadow><boxGeometry args={[4.2, 3.5, 0.16]} /><meshToonMaterial map={d.closetWood} gradientMap={VIOLET_TOON_RAMP} /></mesh>
        <mesh position={[0, 1.75, 4.4]} receiveShadow><boxGeometry args={[4.2, 3.5, 0.16]} /><meshToonMaterial map={d.closetWood} gradientMap={VIOLET_TOON_RAMP} /></mesh>
        <mesh position={[-1.95, 1.75, 1.6]}><boxGeometry args={[0.16, 3.5, 5.8]} /><meshToonMaterial map={d.closetWood} gradientMap={VIOLET_TOON_RAMP} /></mesh>
        <mesh position={[1.95, 1.75, 1.6]}><boxGeometry args={[0.16, 3.5, 5.8]} /><meshToonMaterial map={d.closetWood} gradientMap={VIOLET_TOON_RAMP} /></mesh>
        <mesh position={[0, 3.42, 1.6]} rotation={[Math.PI * 0.5, 0, 0]}><planeGeometry args={[4.2, 5.8]} /><meshToonMaterial color="#3A271A" gradientMap={VIOLET_TOON_RAMP} /></mesh>
        {/* Bare swaying Edison bulb — REAL shadow-casting overhead pool swinging visibly across wood walls! */}
        <group position={[0.05, 2.68, 0.1]} rotation={[0, 0, Math.sin(t * 2.2) * 0.13]}>
          <mesh position={[0, -0.35, 0]}><cylinderGeometry args={[0.015, 0.015, 0.7, 6]} /><meshBasicMaterial color="#18181C" /></mesh>
          <mesh position={[0, -0.72, 0]}><sphereGeometry args={[0.085, 12, 10]} /><meshStandardMaterial color="#FFF3B0" emissive="#FFBA4D" emissiveIntensity={2.8 + Math.sin(t * 5.2) * 0.45} /></mesh>
          <RealLamp
            pos={[0.0, -0.68, 0.24]}
            target={[-0.12 + Math.sin(t * 2.2) * 0.42, -2.55, -0.22]}
            intensity={18.0 + Math.sin(t * 4.5) * 3.0}
            angle={0.64}
            penumbra={0.52}
            distance={6.2}
            color="#FFD28C"
            washPos={[0.0, -0.72, 0.02]}
            washIntensity={1.8}
            shadowMap={1024}
          />
          {/* Soft warm bulb light cone following the pendulum swing */}
          <mesh position={[0, -1.65, -0.05]} rotation={[0, 0, 0]} renderOrder={3}>
            <coneGeometry args={[1.05, 2.1, 18, 1, true]} />
            <meshBasicMaterial color="#FFE2A2" transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
        {/* Closet drifting sunlit/warm bulb dust motes */}
        <DustMotes center={[0.0, 0.35, 0.25]} spread={[3.4, 2.6, 2.2]} count={32} t={t * 1.65} color="#FFE4AD" size={0.064} />
        {/* Hanging closet laundry rod + multiple colorful 1911 shirts swaying gently in draft! */}
        <mesh position={[-0.65, 2.02, -0.55]} rotation={[0, 0, Math.PI * 0.5]}><cylinderGeometry args={[0.025, 0.025, 2.2, 10]} /><meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.3} /></mesh>
        {[[-1.25, '#EAE6DE', 0.36, 0.62], [-0.88, '#6B8BA4', 0.34, 0.58], [-0.52, '#8F3F3F', 0.36, 0.68]].map(([lx, col, w, h], i) => (
          <mesh key={'sh' + i} position={[lx as number, 1.62, -0.55]} rotation={[0, 0, Math.sin(t * 2.1 + i * 1.2) * 0.075]}>
            <boxGeometry args={[w as number, h as number, 0.10]} />
            <meshToonMaterial color={col as string} gradientMap={VIOLET_TOON_RAMP} />
          </mesh>
        ))}
        {/* BLENDER 5.3.1 Slatted Weathered Wooden Crate Stool right under seated Vincenzo */}
        <GlbAsset url="oddball_ep7_monalisa/models/closet_crate.glb" position={[-0.22, 0, 0.06]} />
        <ContactShadow pos={[-0.22, 0, 0.06]} size={[0.82, 0.72]} tex={d.softShadow} opacity={0.62} />
      </group>
    </group>
  );
};

export const SetAfter: React.FC<{d: ReturnType<typeof useSetData>; f: number; st: any; cam: THREE.Vector3; vel: any; tod: any}> = ({d, f}) => {
  const t = f / 30;
  const fr = t * 30;

  // Frame states:
  //   0..9.65s  = Mona Lisa hanging in frame
  //   9.65..24.37s = Bare iron wall pegs & dust outline (NO sticky note yet!)
  //   >= 24.37s = "BRB — PHOTOS?" sticky note revealed 28 hours later!
  const isStolen = t >= 9.65;
  const showSticky = t >= SHOT_REAL.empty_frame;
  // Unhook slide synced cleanly to f270 -> f293 (releases at f290!)
  const unhookSlide = fr >= 270 && fr < 294 ? sm(cl((fr - 270) / 23)) * 0.42 : 0;

  // Vincenzo LOCOMOTION + ACTING:
  // HOOK (f0–f90): Frame 0 ALREADY MID-ACTION! Cyclic polishing/tugging of the Mona Lisa frame
  // (14f figure-8 loop, crisp bob + elbow scrub) while locking eyes straight at the lens!
  const hookEnv = 1 - sm(cl((fr - 78) / 14));
  const hookPhase = fr * (Math.PI * 2 / 14) + 1.15; // +1.15 rad so frame 0 is already mid-stroke!
  const hookScrubX = Math.sin(hookPhase) * 0.065 * hookEnv;
  const hookScrubY = Math.cos(hookPhase * 2) * 0.055 * hookEnv;
  const hookBob = Math.abs(Math.sin(hookPhase)) * 0.026 * hookEnv;
  const hookSquash: [number, number, number] = [
    1 + 0.04 * Math.sin(hookPhase) * hookEnv,
    1 - 0.05 * Math.sin(hookPhase) * hookEnv,
    1 + 0.04 * Math.sin(hookPhase) * hookEnv,
  ];
  const hookHeadRoll = Math.sin(hookPhase * 0.5) * 0.06 * hookEnv;
  const frameHookTilt = hookEnv > 0.02 ? Math.sin(hookPhase) * 0.028 * hookEnv : 0;

  const vGalX = EP7_LAYOUT.vGalStartX + sm(cl((t - 3.0) / 1.2)) * (EP7_LAYOUT.vGalEndX - EP7_LAYOUT.vGalStartX);
  const vGalLegs = walkCycle(t, 0.525, 0.080, 9.0, 0);
  const vGalPlantDip = 0;
  const vGalOver = 0;
  const vGalApronDip = pulseF(fr, 153, 157);
  const vGalApronPuff = pulseF(fr, 167, 171);
  const vGalUnhookDip = pulseF(fr, 266, 273);
  const vGalUnhookDrop = pulseF(fr, 290, 298);
  const vGalSqExtra: [number, number, number] = [
    hookSquash[0] * (1 + 0.03 * vGalApronDip - 0.02 * vGalApronPuff + 0.05 * vGalUnhookDip + 0.07 * vGalUnhookDrop),
    hookSquash[1] * (1 - 0.04 * vGalApronDip + 0.03 * vGalApronPuff - 0.08 * vGalUnhookDip - 0.10 * vGalUnhookDrop),
    hookSquash[2] * (1 + 0.03 * vGalApronDip - 0.02 * vGalApronPuff + 0.05 * vGalUnhookDip + 0.07 * vGalUnhookDrop),
  ];
  const vGalBobExtra = hookBob - 0.040 * vGalUnhookDrop;
  const vGalPitchExtra = 0.06 * vGalOver - 0.05 * vGalApronPuff;
  const vGalRotY = 0.00; // locked straight to lens for hook eye-contact & zero unmotivated turn!
  const vGalBlink = (fr >= 218 && fr <= 222);

  // 2) Full-width sneaky waddle behind Richie + FREEZE BEAT f422–f432 (+6f lag to "state-of-the-art" f416!)
  const waddleFreeze = envF(fr, 422, 432, 2);
  const waddleU = cl((t - SHOT_REAL.richie_security) / Math.max(0.5, SHOT_REAL.door_locked - SHOT_REAL.richie_security));
  const waddleX = 3.38 + waddleU * 1.15;
  const waddleLegs = walkCycle(t, 0.525, 0.080, fr >= 439 ? 12.2 : 10.5, 0.90 * (1 - waddleFreeze));
  const waddleShrug = pulseF(fr, 433, 439);

  // 3) Exit door: 3 crisp knob-rattle tugs (f528, f546, f561) + unlock click at f635 (21.17s) + walk-out at f665!
  const tug1 = pulseF(fr, 525, 533);
  const tug2 = pulseF(fr, 543, 551);
  const tug3 = pulseF(fr, 558, 566);
  const tugMag = Math.max(tug1, tug2, tug3);
  const jiggle = (tug1 * Math.sin(fr * 2.1) + tug2 * Math.sin(fr * 2.3) + tug3 * Math.sin(fr * 2.6)) * 0.022;
  const doorRecoil = pulseF(fr, 562, 568);
  const doorOpen = fr >= 636 ? sm(cl((fr - 636) / 20)) : 0;
  const exitWalkU = cl((t - (SHOT_REAL.timmy_unlock + 1.45)) / 2.0);
  const vDoorX = 7.38 + exitWalkU * 0.62;
  const vDoorZ = -0.60 - exitWalkU * 1.10;
  const vDoorLegs = walkCycle(t, 0.525, 0.080, 9.5, exitWalkU > 0 ? 0.92 : 0);
  const vDoorRotY = fr < 665 ? 0.05 : 0.05 + (-0.40) * sm(cl((fr - 665) / 10)); // turns ONLY when walking out!
  // Timmy physically steps right-back next to lock (f621–f632), inserts/twists key BACK into door (f632–f636), steps clear!
  const tApproachU = sm(cl((fr - 621) / 11));
  const tStepBackU = sm(cl((fr - 637) / 12));
  const timmyX = fr < 637 ? 8.66 - tApproachU * 0.56 : 8.10 + tStepBackU * 0.42;
  const timmyZ = fr < 637 ? -0.68 - tApproachU * 0.50 : -1.18 + tStepBackU * 0.58;
  const timmyUnlocking = fr >= 629 && fr <= 637;
  const timmyTwist = timmyUnlocking ? Math.sin((fr - 629) * 1.2) * 0.08 : 0;
  const timmyMoving = (fr >= 621 && fr < 632) || (fr >= 637 && fr < 649);
  const timmyLegs = walkCycle(t, 0.465, 0.072, 11.0, timmyMoving ? 0.85 : 0);
  const timmyDip = pulseF(fr, 621, 626);
  const timmyRotY = fr < 637 ? -0.48 : -0.18;

  // 4) Richie panic — BIGGER physical acting replaces removed camera shake!
  //    Deep anticipation crouch (f869–f872), huge launch hop (+0.32m apex f879!),
  //    hard landing squash (f884–f891), second recoil hop on "WHERE" (f913–f925), wide torso tremble!
  const richieCrouch = pulseF(fr, 869, 873);
  const richieAir = pulseF(fr, 873, 885);
  const richieLand = pulseF(fr, 884, 891);
  const richieScreamDip = pulseF(fr, 909, 913);
  const richieHop2 = pulseF(fr, 913, 924);
  const richieScreamShake = (envF(fr, 913, 968, 2) * Math.sin(fr * 1.9)) * 0.048;
  const panicHop = richieAir * 0.32 + richieHop2 * 0.14 - richieCrouch * 0.06;
  const richieShades = fr < 869 ? 0 : fr < 875 ? sm((fr - 869) / 6) * 1.18 : fr < 883 ? 1.18 - 0.18 * sm((fr - 875) / 8) : 1.0;
  const richieSqExtra: [number, number, number] = [
    1 + 0.20 * richieCrouch + 0.22 * richieLand + 0.12 * richieScreamDip - 0.08 * richieAir,
    1 - 0.22 * richieCrouch - 0.24 * richieLand - 0.12 * richieScreamDip + 0.10 * richieAir,
    1 + 0.20 * richieCrouch + 0.22 * richieLand + 0.12 * richieScreamDip - 0.08 * richieAir,
  ];

  // 5) Closet Vincenzo "Lightwork!" dip/pop + relaxed alternating toe sway + blink f1092–f1096
  const closDip = pulseF(fr, 1065, 1070);
  const closPop = pulseF(fr, 1070, 1079);
  const closBlink = fr >= 1092 && fr <= 1096;
  const closSqExtra: [number, number, number] = [
    1 + 0.05 * closDip - 0.03 * closPop,
    1 - 0.06 * closDip + 0.04 * closPop,
    1 + 0.05 * closDip - 0.03 * closPop,
  ];

  // 6) Jack deadpan blinks (f766–f772, f1149 +6f lag after Flash #1!) + resigned nod (f1107–f1126) + subtle coffee sip pause
  const jackBlink = (fr >= 766 && fr <= 772) || (fr >= 1149 && fr <= 1153);
  const jackNod = pulseF(fr, 1107, 1115) * 0.08;
  const jackSip = fr >= 1139 && fr < 1148 ? sm(cl((fr - 1139) / 9)) * 0.06 : (fr >= 1148 && fr < 1180 ? 0.06 : 0);

  // 7) Tourist reaction lags to camera flashes (f1143 -> +5f left f1148; f1169 -> +4f right f1173)
  const tourLeanL = envF(fr, 1148, 1166, 3) * 0.10;
  const tourNodR = pulseF(fr, 1173, 1182) * 0.08;

  const vGal = evalPerformance(VINCENZO_GALLERY_BEATS, t, {who: 'vincenzo', phase: 0.4, speaking: isSpeaking('vincenzo', t), mouthOpen: mouthFor('vincenzo', t), allowAutoBlink: false});
  const vWad = evalPerformance(VINCENZO_WADDLE_BEATS,  t, {who: 'vincenzo', phase: 1.1, speaking: false, mouthOpen: 0, allowAutoBlink: false});
  const vDoor = evalPerformance(VINCENZO_DOOR_BEATS,   t, {who: 'vincenzo', phase: 2.2, speaking: isSpeaking('vincenzo', t), mouthOpen: mouthFor('vincenzo', t), allowAutoBlink: false});
  const vClos = evalPerformance(VINCENZO_CLOSET_BEATS, t, {who: 'vincenzo', phase: 3.3, speaking: isSpeaking('vincenzo', t), mouthOpen: mouthFor('vincenzo', t), allowAutoBlink: false});

  const rP = evalPerformance(RICHIE_BEATS, t, {who: 'richie', phase: 1.8, speaking: isSpeaking('richie', t), mouthOpen: mouthFor('richie', t), allowAutoBlink: false});
  const tP = evalPerformance(TIMMY_BEATS,  t, {who: 'timmy',  phase: 2.9, speaking: isSpeaking('timmy', t),  mouthOpen: mouthFor('timmy', t), allowAutoBlink: false});
  const jP = evalPerformance(JACK_BEATS,   t, {who: 'jack',   phase: 4.1, speaking: isSpeaking('jack', t),   mouthOpen: mouthFor('jack', t), idleAmp: 0.65, allowAutoBlink: false});

  return (
    <group>
      {/* ===================== 1. BLENDER 5.3.1 MONA LISA FRAME (REMOVABLE CANVAS + HOOK WOBBLE!) ===================== */}
      <group position={[0.0, 1.72, -1.82]} rotation={[0, 0, frameHookTilt]}>
        <GlbAsset url="oddball_ep7_monalisa/models/mona_lisa_frame.glb" />
        {/* Backing plate: switches to bare pegs THE INSTANT the canvas starts sliding (NO double face!) */}
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.66, 0.90]} />
          <meshBasicMaterial map={showSticky ? d.emptyBacking : (isStolen || unhookSlide > 0.01) ? d.bareBacking : d.monaLisa} />
        </mesh>
        {/* Sliding unhook canvas animation (9.0 -> 9.65s) */}
        {!isStolen && unhookSlide > 0.01 && (
          <mesh position={[0, -unhookSlide, 0.055]} rotation={[0.08, 0, -unhookSlide * 0.25]}>
            <planeGeometry args={[0.66, 0.90]} />
            <meshBasicMaterial map={d.monaLisa} />
          </mesh>
        )}
      </group>

      <GlbAsset url="oddball_ep7_monalisa/models/wood_ladder.glb" position={EP7_LAYOUT.ladderPos} rotation={[0, 0.25, 0]} />
      <ContactShadow pos={[EP7_LAYOUT.ladderPos[0], 0, EP7_LAYOUT.ladderPos[2]]} size={[0.75, 0.72]} tex={d.softShadow} opacity={0.58} />

      {/* Vincenzo walking into Salon Carré & physically unhooking Mona Lisa (turn cut to 0.00 once settled!) */}
      {t < SHOT_REAL.richie_security && (
        <>
          <ContactShadow pos={[vGalX + vGal.weightShiftX, 0, -1.25]} size={[0.66, 0.44]} tex={d.softShadow} opacity={0.72} />
          <Cast3D
            who="vincenzo"
            position={[vGalX + vGal.weightShiftX, vGal.bobY + vGalLegs.bobY + vGalBobExtra, -1.25]}
            rotation={[0, vGalRotY, 0]}
            expr={vGalBlink ? 'blink' : vGal.expr}
            gaze={vGal.gaze}
            mouthOpen={mouthFor('vincenzo', t)}
            headTilt={[vGal.headTilt[0], vGal.headTilt[1], vGal.headTilt[2] + hookHeadRoll]}
            torsoTilt={[vGal.torsoTilt[0] + vGalPitchExtra, vGal.torsoTilt[1], vGal.torsoTilt[2] + vGalLegs.roll + Math.sin(hookPhase) * 0.05 * hookEnv]}
            squash={mulSq(vGal.squash, vGalSqExtra)}
            monaLisaInRight={isStolen}
            monaTex={d.monaLisa}
            limbs={{
              ...vGal.limbs,
              // HOOK (f0–f90): Clear silhouette-separated cyclic scrub/tug UP on the Mona Lisa frame corner!
              armL: hookEnv > 0.02
                ? [
                    [-0.36, 0.42 + hookScrubY * 0.4, 0.06],
                    [-0.44 + hookScrubX, 0.74 + hookScrubY, -0.04],
                  ]
                : vGal.limbs.armL,
              armR: hookEnv > 0.02
                ? [
                    [0.36, 0.36 - hookScrubY * 0.35, 0.08],
                    [0.44 - hookScrubX * 0.7, 0.56 - hookScrubY * 0.8, 0.12],
                  ]
                : vGal.limbs.armR,
              legL: vGalLegs.legL,
              legR: vGalLegs.legR,
            }}
          />
        </>
      )}

      {/* ===================== 2. TEA-SIPPING CURATOR RICHIE + WADDLING VINCENZO ===================== */}
      <ContactShadow pos={[2.92 + rP.weightShiftX, 0, -0.45]} size={[0.68, 0.44]} tex={d.softShadow} opacity={0.72} />
      <Cast3D
        who="richie"
        position={[2.92 + rP.weightShiftX + richieScreamShake, rP.bobY + panicHop, -0.45]}
        rotation={[0, 0.0, 0]}
        expr={rP.expr}
        gaze={rP.gaze}
        mouthOpen={mouthFor('richie', t)}
        sweat={rP.sweat || fr >= 869}
        headTilt={rP.headTilt}
        torsoTilt={rP.torsoTilt}
        squash={mulSq(rP.squash, richieSqExtra)}
        shadesLift={richieShades}
        teacupInRight={fr < 869}
        limbs={rP.limbs}
      />
      {fr < 869 && <SteamWisps origin={[3.16, 1.15, -0.15]} t={t} count={5} height={0.34} scale={0.07} />}

      {t >= SHOT_REAL.richie_security && t < SHOT_REAL.door_locked && (
        <>
          <ContactShadow pos={[waddleX, 0, -1.28]} size={[0.66, 0.44]} tex={d.softShadow} opacity={0.68} />
          <Cast3D
            who="vincenzo"
            position={[waddleX, waddleLegs.bobY - 0.02 * waddleFreeze, -1.28]}
            rotation={[0, 0.65, 0]}
            expr={vWad.expr}
            gaze={vWad.gaze}
            sweat={true}
            smockBulge={true}
            monaTex={d.monaLisa}
            headTilt={vWad.headTilt}
            torsoTilt={[0.08 * (1 - waddleFreeze), 0.14 * (1 - waddleFreeze), waddleLegs.roll * 1.45]}
            squash={[1 + 0.04 * waddleFreeze, 1 - 0.05 * waddleFreeze + 0.04 * waddleShrug, 1 + 0.04 * waddleFreeze]}
            limbs={{...vWad.limbs, legL: waddleLegs.legL, legR: waddleLegs.legR}}
          />
        </>
      )}

      {/* ===================== 3. MUSEUM EXIT DOOR + TIMMY UNLOCKING + WALK-OUT ===================== */}
      <group position={[8.0, 0, -1.76]}>
        {/* Sunlit 1911 Paris street backdrop seated in front of gallery wall/baseboard/dado */}
        <mesh position={[0, 1.32, -0.035]}><planeGeometry args={[1.32, 2.54]} /><meshBasicMaterial color="#9CD5FF" /></mesh>
        {/* Drifting soft fluffy Parisian sky clouds outside the open exit door */}
        {[-0.35, 0.25].map((cx, i) => {
          const x = ((cx + t * 0.16 * (i === 0 ? 1 : 0.72) + 0.66) % 1.32) - 0.66;
          const y = 2.18 + i * 0.18;
          return (
            <group key={'cl' + i} position={[x, y, -0.033]}>
              <mesh position={[-0.12, -0.01, 0]}><circleGeometry args={[0.075, 16]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.86} /></mesh>
              <mesh position={[0.0, 0.03, 0]}><circleGeometry args={[0.095, 16]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.90} /></mesh>
              <mesh position={[0.13, -0.01, 0]}><circleGeometry args={[0.070, 16]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.86} /></mesh>
            </group>
          );
        })}
        {/* Distant Haussmann rooftops & warm limestone facade across the street */}
        <mesh position={[-0.30, 1.36, -0.032]}><planeGeometry args={[0.72, 0.56]} /><meshBasicMaterial color="#D6C6AD" /></mesh>
        <mesh position={[ 0.34, 1.44, -0.032]}><planeGeometry args={[0.64, 0.72]} /><meshBasicMaterial color="#C8B69A" /></mesh>
        <mesh position={[-0.30, 1.69, -0.031]}><planeGeometry args={[0.72, 0.14]} /><meshBasicMaterial color="#586375" /></mesh>
        <mesh position={[ 0.34, 1.85, -0.031]}><planeGeometry args={[0.64, 0.14]} /><meshBasicMaterial color="#4C5667" /></mesh>
        {/* Simple Parisian mansard windows */}
        {[-0.46, -0.18, 0.18, 0.44].map((wx, i) => (
          <mesh key={'pw' + i} position={[wx, 1.38, -0.030]}><planeGeometry args={[0.12, 0.20]} /><meshBasicMaterial color="#5F7FA0" /></mesh>
        ))}
        {/* Sunlit cobblestone street & lower sidewalk + passing distant Parisian silhouette */}
        <mesh position={[0, 0.56, -0.030]}><planeGeometry args={[1.32, 1.12]} /><meshBasicMaterial color="#EFE3CC" /></mesh>
        <mesh position={[0, 0.22, -0.028]}><planeGeometry args={[1.32, 0.44]} /><meshBasicMaterial color="#D9CEBA" /></mesh>
        {doorOpen > 0.05 && (
          <group position={[(((t - 20.5) * 0.38) % 1.18) - 0.59, 0.32 + Math.abs(Math.sin(t * 7.5)) * 0.025, -0.025]}>
            <mesh position={[0, 0.34, 0]}><circleGeometry args={[0.052, 12]} /><meshBasicMaterial color="#586378" transparent opacity={0.78} /></mesh>
            <mesh position={[0, 0.20, 0]}><capsuleGeometry args={[0.045, 0.16, 4, 8]} /><meshBasicMaterial color="#586378" transparent opacity={0.78} /></mesh>
            <mesh position={[-0.025, 0.06, 0]} rotation={[0, 0, Math.sin(t * 7.5) * 0.25]}><planeGeometry args={[0.026, 0.14]} /><meshBasicMaterial color="#586378" transparent opacity={0.78} /></mesh>
            <mesh position={[ 0.025, 0.06, 0]} rotation={[0, 0, -Math.sin(t * 7.5) * 0.25]}><planeGeometry args={[0.026, 0.14]} /><meshBasicMaterial color="#586378" transparent opacity={0.78} /></mesh>
          </group>
        )}
        {/* Soft feathered sunlit wedge spilling into the Louvre floor as the Paris exit door swings open */}
        {doorOpen > 0.08 && (
          <group position={[0, 0.011, 0.0]} rotation={[-Math.PI * 0.5, 0, 0]}>
            <mesh position={[0, -0.58, 0]} renderOrder={2}>
              <planeGeometry args={[1.22 * doorOpen, 1.16]} />
              <meshBasicMaterial color="#FFF0C8" transparent opacity={0.14 * doorOpen} depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
            <mesh position={[0, -1.05, 0]} renderOrder={2}>
              <planeGeometry args={[1.38 * doorOpen, 1.45]} />
              <meshBasicMaterial color="#FFE6AA" transparent opacity={0.08 * doorOpen} depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
          </group>
        )}
        {/* BLENDER 5.3.1 Paneled Oak Exit Door w/ Brass Kickplate & Ornate Lock — sealed cleanly in jamb! */}
        <group position={[0.67 + jiggle, 0, 0.025]} rotation={[0, -doorOpen * 1.25, 0]}>
          <GlbAsset url="oddball_ep7_monalisa/models/paris_exit_door.glb" />
        </group>
        {/* Full gold museum door casing (left jamb, right jamb, top lintel & brass floor threshold) */}
        <mesh position={[0, 2.62, 0.06]}><boxGeometry args={[1.56, 0.14, 0.22]} /><meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.25} /></mesh>
        <mesh position={[-0.71, 1.31, 0.06]}><boxGeometry args={[0.14, 2.66, 0.22]} /><meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.25} /></mesh>
        <mesh position={[ 0.71, 1.31, 0.06]}><boxGeometry args={[0.14, 2.66, 0.22]} /><meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.25} /></mesh>
        <mesh position={[0, 0.015, 0.05]}><boxGeometry args={[1.48, 0.03, 0.20]} /><meshStandardMaterial color="#8A6C26" metalness={0.82} roughness={0.38} /></mesh>
      </group>

      {t >= SHOT_REAL.door_locked && t < SHOT_REAL.empty_frame && (
        <>
          <ContactShadow pos={[vDoorX, 0, vDoorZ]} size={[0.66, 0.44]} tex={d.softShadow} opacity={0.72} />
          <Cast3D
            who="vincenzo"
            position={[vDoorX + vDoor.weightShiftX + jiggle * 0.6, vDoor.bobY + vDoorLegs.bobY, vDoorZ]}
            rotation={[0, vDoorRotY, 0]}
            expr={vDoor.expr}
            gaze={vDoor.gaze}
            mouthOpen={mouthFor('vincenzo', t)}
            sweat={fr >= 562 && fr < 636}
            smockBulge={true}
            monaTex={d.monaLisa}
            headTilt={vDoor.headTilt}
            torsoTilt={[vDoor.torsoTilt[0] - 0.04 * doorRecoil, vDoor.torsoTilt[1], vDoor.torsoTilt[2] + vDoorLegs.roll + 0.05 * tugMag]}
            squash={mulSq(vDoor.squash, [1 + 0.03 * doorRecoil, 1 - 0.04 * doorRecoil, 1 + 0.03 * doorRecoil])}
            limbs={{
              ...vDoor.limbs,
              // Reach right arm toward doorknob & 3 crisp rattle tugs (f528, f546, f561)!
              armR: fr < 585
                ? [[0.24, 0.38, 0.18], [0.36, 0.42 + jiggle * 1.8 - 0.04 * doorRecoil, 0.36 - 0.06 * doorRecoil]]
                : vDoor.limbs.armR,
              legL: vDoorLegs.legL,
              legR: vDoorLegs.legR,
            }}
          />
          <ContactShadow pos={[timmyX, 0, timmyZ]} size={[0.64, 0.42]} tex={d.softShadow} opacity={0.70} />
          <Cast3D
            who="timmy"
            position={[timmyX + tP.weightShiftX, tP.bobY + timmyLegs.bobY, timmyZ]}
            rotation={[0, timmyRotY, 0]}
            expr={tP.expr}
            gaze={timmyUnlocking ? [-0.6, 0.0] : tP.gaze}
            mouthOpen={mouthFor('timmy', t)}
            wrenchInRight={true}
            brassKeyInLeft={true}
            headTilt={tP.headTilt}
            torsoTilt={[tP.torsoTilt[0] + (timmyUnlocking ? 0.14 : 0), tP.torsoTilt[1], tP.torsoTilt[2] + timmyLegs.roll + timmyTwist]}
            squash={mulSq(tP.squash, [1 + 0.06 * timmyDip, 1 - 0.09 * timmyDip, 1 + 0.06 * timmyDip])}
            limbs={{
              ...tP.limbs,
              // Physically reach brass key left-BACK toward the oak door's lock plate (clear of Vincenzo!)
              armL: timmyUnlocking
                ? [[-0.36, 0.42, -0.14], [-0.48, 0.50 + timmyTwist * 0.5, -0.38]]
                : tP.limbs.armL,
              legL: timmyLegs.legL,
              legR: timmyLegs.legR,
            }}
          />
          {/* Crisp metallic key-click spark burst right between Vincenzo & Timmy at the door lock! */}
          <ImpactPopBurst origin={[7.64, 1.06, -1.56]} tStart={634 / 30} t={t} color="#FFE066" scale={0.55} />
        </>
      )}

      {/* ===================== 4. DEADPAN JACK (rotY=0.00 LOCKED) + TOURISTS + FLASHES ===================== */}
      {(t >= SHOT_REAL.empty_frame && t < SHOT_REAL.richie_panic) || t >= SHOT_REAL.jack_outro ? (
        <>
          <ContactShadow pos={[-0.22 + jP.weightShiftX, 0, -0.62]} size={[0.64, 0.44]} tex={d.softShadow} opacity={0.72} />
          <Cast3D
            who="jack"
            position={[-0.22 + jP.weightShiftX, jP.bobY, -0.62]}
            rotation={[0, 0.0, 0]}
            expr={jackBlink ? 'blink' : jP.expr}
            gaze={jP.gaze}
            mouthOpen={mouthFor('jack', t)}
            coffeeInRight={true}
            headTilt={[jP.headTilt[0] + jackNod, jP.headTilt[1], jP.headTilt[2]]}
            torsoTilt={jP.torsoTilt}
            squash={jP.squash}
            limbs={{
              ...jP.limbs,
              armR: jackSip > 0 ? [[0.26, 0.34, 0.16], [0.18, 0.40 + jackSip, 0.28]] : jP.limbs.armR,
            }}
          />
          <SteamWisps origin={[0.04 + jP.weightShiftX, 1.05 + jackSip, -0.32]} t={t} count={6} height={0.42} scale={0.08} />
          {/* Background tourist silhouettes reacting to camera flashes (+5f left, +4f right!) */}
          {t >= SHOT_REAL.jack_outro && (
            <>
              <Cast3D who="timmy" position={EP7_LAYOUT.touristTimmyPos} scale={0.86} rotation={[0, -0.45, 0]} expr="excited" silhouetteMode={true} headTilt={[tourNodR, 0, 0]} limbs={{armR: [[0.22, 0.44, 0.16], [0.22, 0.56, 0.30]]}} />
              <Cast3D who="bobby" position={EP7_LAYOUT.touristBobbyPos} scale={0.86} rotation={[0, 0.45, 0]} expr="happy" silhouetteMode={true} torsoTilt={[tourLeanL, 0, 0]} limbs={{armL: [[-0.22, 0.44, 0.16], [-0.22, 0.56, 0.30]]}} />
              <ImpactPopBurst origin={EP7_LAYOUT.touristTimmyFlash} tStart={38.10} t={t} color="#FFFFFF" scale={0.95} />
              <ImpactPopBurst origin={EP7_LAYOUT.touristBobbyFlash} tStart={38.95} t={t} color="#FFFBEB" scale={1.05} />
              <ImpactPopBurst origin={[0.52, 1.36, -1.15]} tStart={39.75} t={t} color="#FFFFFF" scale={0.85} />
            </>
          )}
        </>
      ) : null}

      {/* ===================== 5. COZY CLOSET PAYOFF: VINCENZO SEATED ON CRATE + 1 MONA LISA ===================== */}
      <group position={[-6.5, 0, -1.55]}>
        <mesh position={[0.48, 1.34, 0.18]} rotation={[0, -0.14, 0.04]}>
          <boxGeometry args={[0.64, 0.88, 0.03]} />
          <meshToonMaterial color="#5C3D24" gradientMap={VIOLET_TOON_RAMP} />
        </mesh>
        <mesh position={[0.48, 1.34, 0.20]} rotation={[0, -0.14, 0.04]}>
          <planeGeometry args={[0.60, 0.84]} />
          <meshBasicMaterial map={d.monaLisa} />
        </mesh>
      </group>
      {/* Vincenzo genuinely SITTING squared front (rotY=0.00!) on crate with subtle toe bounce */}
      <ContactShadow pos={[-6.72, 0, -0.44]} size={[0.72, 0.48]} tex={d.softShadow} opacity={0.68} />
      <Cast3D
        who="vincenzo"
        position={[-6.72 + vClos.weightShiftX, 0.148 + vClos.bobY, -0.44]}
        rotation={[0, 0.0, 0]}
        sit={true}
        showSeatedLegs={true}
        expr={closBlink ? 'blink' : vClos.expr}
        gaze={vClos.gaze}
        mouthOpen={mouthFor('vincenzo', t)}
        headTilt={vClos.headTilt}
        torsoTilt={vClos.torsoTilt}
        squash={mulSq(vClos.squash, closSqExtra)}
        limbs={vClos.limbs}
      />
    </group>
  );
};
