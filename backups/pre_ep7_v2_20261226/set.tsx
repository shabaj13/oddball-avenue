import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {continueRender, delayRender, staticFile} from 'remotion';
import {Cast3D} from '../../engine/chars/Cast3D';
import {evalPerformance, type PerfBeat} from '../../engine/chars/performance';
import {DustMotes, SunShafts} from '../../engine/fx/VfxLayer';
import {TOON_RAMP} from '../19_ep6_smart_toaster/PaintedTextures';
import {buildLouvreTextures} from './LouvreTextures';
import {isSpeaking, mouthFor, sm, cl} from './stage';
import {PANIC_T, SHOT_REAL} from './timeline';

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
    <meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

// ===================== PERFORMANCE TIMELINES =====================
const VINCENZO_GALLERY_BEATS: PerfBeat[] = [
  {t: 0.0,  expr: 'suspicious', gesture: 'lookAround',  gaze: [0.4, 0]},
  {t: 6.75, expr: 'smug',       gesture: 'showObject',  lean: [0.08, -0.05, 0], head: [0.02, 0.08, -0.04], emphasis: 0.12},
  {t: 9.65, expr: 'happy',      gesture: 'showObject',  emphasis: 0.15},
];

const VINCENZO_WADDLE_BEATS: PerfBeat[] = [
  {t: 11.9, expr: 'nervous',    gesture: 'idle',        lean: [0.08, 0, 0], sweat: true},
];

const VINCENZO_DOOR_BEATS: PerfBeat[] = [
  {t: 16.9, expr: 'nervous',    gesture: 'point',       lean: [0.08, 0.05, 0], sweat: true, gaze: [0.4, 0]},
  {t: 20.8, expr: 'happy',      gesture: 'wave',        gaze: [0.5, 0], emphasis: 0.10},
];

const VINCENZO_CLOSET_BEATS: PerfBeat[] = [
  {t: 32.8, expr: 'smug',       gesture: 'handsOnHips', lean: [-0.06, 0, 0], head: [-0.03, 0, 0.06], emphasis: 0.14},
];

const RICHIE_BEATS: PerfBeat[] = [
  {t: 11.9, expr: 'smug',       gesture: 'handsOnHips', lean: [-0.06, 0, 0], head: [-0.03, 0, 0.05]},
  {t: 14.5, expr: 'smug',       gesture: 'leanBack',    lean: [-0.08, 0, 0]},
  {t: 28.89,expr: 'shocked',    gesture: 'shockRecoil', lean: [-0.14, 0, 0], sweat: true, emphasis: 0.24, blend: 0.12},
];

const TIMMY_BEATS: PerfBeat[] = [
  {t: 20.7, expr: 'excited',    gesture: 'holdLeft',    emphasis: 0.16},
  {t: 22.1, expr: 'laughing',   gesture: 'wave',        emphasis: 0.14},
];

const JACK_BEATS: PerfBeat[] = [
  {t: 24.3, expr: 'deadpan',    gesture: 'holdRight',   gaze: [0.35, 0]},
  {t: 26.8, expr: 'halfblink',  gesture: 'shrug',       emphasis: 0.05},
  {t: 36.7, expr: 'deadpan',    gesture: 'holdRight',   gaze: [0.0, 0]},
];

export const SetBefore: React.FC<{d: ReturnType<typeof useSetData>; f: number}> = ({d, f}) => {
  const t = f / 30;
  const flashPulse = (Math.abs(t - 38.10) < 0.10 || Math.abs(t - 38.95) < 0.10);

  return (
    <group>
      {/* Warm sunlit 1911 Louvre lighting rig */}
      <hemisphereLight args={['#FFF2D6', '#5A3B28', 0.60]} />
      <directionalLight
        position={[-4.5, 6.2, 5.5]}
        intensity={flashPulse ? 3.5 : 2.35}
        color={flashPulse ? '#FFFFFF' : '#FFE8C2'}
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
      <directionalLight position={[2.0, 4.5, -3.5]} intensity={0.78} color="#B8D4FF" />
      <pointLight position={[0.0, 2.9, -0.5]} intensity={2.2} distance={10} decay={1.6} color="#FFE0A6" />
      <pointLight position={[3.25, 2.8, 0.2]} intensity={1.9} distance={8} decay={1.6} color="#FFE0A6" />
      <pointLight position={[-6.5, 2.3, 0.4]} intensity={1.8} distance={6} decay={1.6} color="#FFD28A" />

      {/* Continuous waxed herringbone oak parquet floor spanning Gallery + Exit zone */}
      <mesh position={[3.2, 0, 0.2]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
        <planeGeometry args={[18.0, 9.0]} />
        <meshStandardMaterial map={d.parquetFloor} roughnessMap={d.parquetRough} bumpMap={d.parquetRough} bumpScale={0.012} roughness={0.52} metalness={0.06} envMapIntensity={0.85} />
      </mesh>

      {/* Main Louvre Crimson Damask Gallery Wall (x: -4.5 .. 10.5) */}
      <mesh position={[3.0, 2.15, -2.0]} receiveShadow>
        <boxGeometry args={[16.0, 4.3, 0.24]} />
        <meshToonMaterial map={d.galleryWall} gradientMap={TOON_RAMP} />
      </mesh>
      {/* Cream molding dado rail & ceiling crown */}
      <mesh position={[3.0, 0.92, -1.86]}><boxGeometry args={[16.0, 0.08, 0.08]} /><meshToonMaterial color="#EAE0CC" gradientMap={TOON_RAMP} /></mesh>
      <mesh position={[3.0, 3.85, -1.84]}><boxGeometry args={[16.0, 0.14, 0.12]} /><meshToonMaterial color="#E6CA78" gradientMap={TOON_RAMP} /></mesh>

      {/* SALON CARRÉ gold plaque above Mona Lisa */}
      <mesh position={[0.0, 2.75, -1.85]}>
        <planeGeometry args={[1.65, 0.50]} />
        <meshBasicMaterial map={d.louvrePlaque} />
      </mesh>

      {/* Secondary flanking classical museum paintings for rich gallery depth */}
      <mesh position={[-1.95, 1.72, -1.85]}><boxGeometry args={[0.98, 1.24, 0.08]} /><meshStandardMaterial color="#C89E36" roughness={0.28} metalness={0.82} /></mesh>
      <mesh position={[-1.95, 1.72, -1.80]}><planeGeometry args={[0.84, 1.08]} /><meshBasicMaterial map={d.altArt1} /></mesh>
      <mesh position={[1.95, 1.72, -1.85]}><boxGeometry args={[0.98, 1.24, 0.08]} /><meshStandardMaterial color="#C89E36" roughness={0.28} metalness={0.82} /></mesh>
      <mesh position={[1.95, 1.72, -1.80]}><planeGeometry args={[0.84, 1.08]} /><meshBasicMaterial map={d.altArt2} /></mesh>

      {/* "SECURITY: 100%" sign behind Curator Richie */}
      <mesh position={[3.25, 2.22, -1.85]}>
        <planeGeometry args={[1.45, 0.62]} />
        <meshBasicMaterial map={d.securitySign} />
      </mesh>

      {/* Blender 5.3.1 Velvet Stanchion Posts + crimson rope (kept low & wide so Vincenzo's torso stays unblocked!) */}
      {[-1.32, 1.32].map((sx, i) => (
        <group key={'st' + i}>
          <GlbAsset url="oddball_ep7_monalisa/models/velvet_stanchion.glb" position={[sx, 0, -0.45]} />
          <ContactShadow pos={[sx, 0, -0.45]} size={[0.42, 0.42]} tex={d.softShadow} opacity={0.62} />
        </group>
      ))}
      <mesh position={[0, 0.62, -0.45]} rotation={[0, 0, Math.PI * 0.5]}>
        <cylinderGeometry args={[0.022, 0.022, 2.62, 12]} />
        <meshStandardMaterial color="#9E1B24" roughness={0.78} />
      </mesh>

      {/* Subtle golden Louvre sunlight god-rays + drifting dust motes */}
      <SunShafts beams={[
        {pos: [-0.8, 2.2, -0.9], rot: [0, 0.15, 0.30], scale: [1.5, 4.8], opacity: 0.12},
        {pos: [2.8, 2.2, -0.9], rot: [0, 0.15, 0.30], scale: [1.4, 4.6], opacity: 0.10},
      ]} />
      <DustMotes center={[1.2, 0.35, -0.6]} spread={[8.5, 2.6, 2.8]} count={30} t={t} color="#FFE9B8" size={0.036} />

      {/* ================= COZY 1911 PARIS APARTMENT CLOSET (x = -6.5) ================= */}
      <group position={[-6.5, 0, -0.5]}>
        <mesh position={[0, 0, 0]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
          <planeGeometry args={[4.2, 4.2]} />
          <meshStandardMaterial color="#4B3626" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.75, -1.2]} receiveShadow>
          <boxGeometry args={[4.2, 3.5, 0.16]} />
          <meshToonMaterial map={d.closetWood} gradientMap={TOON_RAMP} />
        </mesh>
        <mesh position={[-1.95, 1.75, 0]}><boxGeometry args={[0.16, 3.5, 3.8]} /><meshToonMaterial map={d.closetWood} gradientMap={TOON_RAMP} /></mesh>
        <mesh position={[1.95, 1.75, 0]}><boxGeometry args={[0.16, 3.5, 3.8]} /><meshToonMaterial map={d.closetWood} gradientMap={TOON_RAMP} /></mesh>
        {/* Bare hanging Edison bulb */}
        <mesh position={[0, 2.65, 0.1]}><cylinderGeometry args={[0.015, 0.015, 0.7, 6]} /><meshBasicMaterial color="#18181C" /></mesh>
        <mesh position={[0, 2.28, 0.1]}><sphereGeometry args={[0.08, 12, 10]} /><meshStandardMaterial color="#FFF3B0" emissive="#FFD166" emissiveIntensity={1.8} /></mesh>
        {/* Hanging closet laundry rod + white shirt */}
        <mesh position={[-0.7, 2.05, -0.55]} rotation={[0, 0, Math.PI * 0.5]}><cylinderGeometry args={[0.025, 0.025, 1.8, 10]} /><meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.3} /></mesh>
        <mesh position={[-0.95, 1.65, -0.55]}><boxGeometry args={[0.42, 0.65, 0.08]} /><meshToonMaterial color="#EAE6DE" gradientMap={TOON_RAMP} /></mesh>
        {/* Wooden crate stool next to Vincenzo */}
        <mesh position={[0.78, 0.25, -0.35]} castShadow><boxGeometry args={[0.48, 0.50, 0.40]} /><meshToonMaterial color="#8A5A32" gradientMap={TOON_RAMP} /></mesh>
      </group>
    </group>
  );
};

export const SetAfter: React.FC<{d: ReturnType<typeof useSetData>; f: number; st: any; cam: THREE.Vector3; vel: any; tod: any}> = ({d, f}) => {
  const t = f / 30;
  const isStolen = t >= 9.65;
  const doorOpen = t >= SHOT_REAL.timmy_unlock + 0.35 ? sm(cl((t - (SHOT_REAL.timmy_unlock + 0.35)) / 0.55)) * 1.15 : 0;

  // Vincenzo waddles clearly past Curator Richie's LEFT/RIGHT background so the smock bulge is unmistakable!
  const waddleU = cl((t - SHOT_REAL.richie_security) / Math.max(0.5, SHOT_REAL.door_locked - SHOT_REAL.richie_security));
  const waddleX = 3.55 + waddleU * 0.78;
  const waddleBob = Math.abs(Math.sin(t * 9.0)) * 0.038;

  const vGal = evalPerformance(VINCENZO_GALLERY_BEATS, t, {who: 'vincenzo', phase: 0.4, speaking: isSpeaking('vincenzo', t), mouthOpen: mouthFor('vincenzo', t)});
  const vWad = evalPerformance(VINCENZO_WADDLE_BEATS,  t, {who: 'vincenzo', phase: 1.1, speaking: false, mouthOpen: 0});
  const vDoor = evalPerformance(VINCENZO_DOOR_BEATS,   t, {who: 'vincenzo', phase: 2.2, speaking: isSpeaking('vincenzo', t), mouthOpen: mouthFor('vincenzo', t)});
  const vClos = evalPerformance(VINCENZO_CLOSET_BEATS, t, {who: 'vincenzo', phase: 3.3, speaking: isSpeaking('vincenzo', t), mouthOpen: mouthFor('vincenzo', t)});

  const rP = evalPerformance(RICHIE_BEATS, t, {who: 'richie', phase: 1.8, speaking: isSpeaking('richie', t), mouthOpen: mouthFor('richie', t)});
  const tP = evalPerformance(TIMMY_BEATS,  t, {who: 'timmy',  phase: 2.9, speaking: isSpeaking('timmy', t),  mouthOpen: mouthFor('timmy', t)});
  const jP = evalPerformance(JACK_BEATS,   t, {who: 'jack',   phase: 4.1, speaking: isSpeaking('jack', t),   mouthOpen: mouthFor('jack', t), idleAmp: 0.85});

  return (
    <group>
      {/* ===================== 1. BLENDER 5.3.1 MONA LISA FRAME (REMOVABLE CANVAS!) ===================== */}
      <group position={[0.0, 1.72, -1.82]}>
        <GlbAsset url="oddball_ep7_monalisa/models/mona_lisa_frame.glb" />
        {/* Swaps from iconic Mona Lisa painting -> Empty wall w/ "BRB — PHOTOS?" sticky note! */}
        <mesh position={[0, 0, isStolen ? 0.018 : 0.028]}>
          <planeGeometry args={[0.66, 0.90]} />
          <meshBasicMaterial map={isStolen ? d.emptyBacking : d.monaLisa} />
        </mesh>
      </group>

      {/* Painter's Wooden Step Ladder (flush on floor at y=0.013) */}
      <GlbAsset url="oddball_ep7_monalisa/models/wood_ladder.glb" position={[-0.78, 0.013, -1.25]} rotation={[0, 0.25, 0]} />
      <ContactShadow pos={[-0.78, 0, -1.25]} size={[0.75, 0.72]} tex={d.softShadow} opacity={0.58} />

      {/* Vincenzo inside Salon Carré (0..11.9s) */}
      {t < SHOT_REAL.richie_security && (
        <>
          <ContactShadow pos={[0.28 + vGal.weightShiftX, 0, -1.25]} size={[0.66, 0.44]} tex={d.softShadow} opacity={0.72} />
          <Cast3D
            who="vincenzo"
            position={[0.28 + vGal.weightShiftX, vGal.bobY, -1.25]}
            rotation={[0, -0.22, 0]}
            expr={vGal.expr}
            gaze={vGal.gaze}
            mouthOpen={mouthFor('vincenzo', t)}
            headTilt={vGal.headTilt}
            torsoTilt={vGal.torsoTilt}
            squash={vGal.squash}
            monaLisaInRight={isStolen}
            monaTex={d.monaLisa}
            limbs={vGal.limbs}
          />
        </>
      )}

      {/* ===================== 2. CURATOR RICHIE + SNEAKY WADDLING VINCENZO (x = 2.95) ===================== */}
      <ContactShadow pos={[2.92 + rP.weightShiftX, 0, -0.45]} size={[0.68, 0.44]} tex={d.softShadow} opacity={0.72} />
      <Cast3D
        who="richie"
        position={[2.92 + rP.weightShiftX, rP.bobY, -0.45]}
        rotation={[0, -0.14, 0]}
        expr={rP.expr}
        gaze={rP.gaze}
        mouthOpen={mouthFor('richie', t)}
        sweat={rP.sweat || t >= PANIC_T}
        headTilt={rP.headTilt}
        torsoTilt={rP.torsoTilt}
        squash={rP.squash}
        shadesLift={t >= PANIC_T ? 1.0 : rP.shadesLift}
        limbs={rP.limbs}
      />

      {t >= SHOT_REAL.richie_security && t < SHOT_REAL.door_locked && (
        <>
          <ContactShadow pos={[waddleX, 0, -1.25]} size={[0.66, 0.44]} tex={d.softShadow} opacity={0.68} />
          <Cast3D
            who="vincenzo"
            position={[waddleX, waddleBob, -1.25]}
            rotation={[0, 0.55, 0]}
            expr={vWad.expr}
            gaze={[0.5, 0]}
            sweat={true}
            smockBulge={true}
            headTilt={vWad.headTilt}
            torsoTilt={[0.08, 0.15, Math.sin(t * 9.0) * 0.06]}
            limbs={vWad.limbs}
          />
        </>
      )}

      {/* ===================== 3. MUSEUM EXIT DOOR + TIMMY HELPING (x = 8.0) ===================== */}
      <group position={[8.0, 0, -1.80]}>
        {/* Sunny daylight Paris exterior glowing cleanly in front of rear wall when door swings open! */}
        <mesh position={[0, 1.32, -0.04]}><planeGeometry args={[1.42, 2.58]} /><meshBasicMaterial color="#9CD5FF" /></mesh>
        <mesh position={[0, 0.56, -0.03]}><planeGeometry args={[1.42, 1.12]} /><meshBasicMaterial color="#EFE3CC" /></mesh>
        {/* Tiny classic Parisian balcony silhouette */}
        <mesh position={[0, 1.50, -0.02]}><boxGeometry args={[0.92, 0.06, 0.01]} /><meshBasicMaterial color="#475569" /></mesh>
        {/* Heavy dark oak swinging door hinged on right — swings AWAY (-doorOpen) behind doorframe */}
        <group position={[0.68, 0, -0.05]} rotation={[0, -doorOpen * 1.25, 0]}>
          <mesh position={[-0.68, 1.28, 0]} castShadow><boxGeometry args={[1.34, 2.56, 0.08]} /><meshStandardMaterial color="#4A2F1B" roughness={0.62} /></mesh>
          <mesh position={[-1.18, 1.05, 0.06]}><sphereGeometry args={[0.048, 14, 12]} /><meshStandardMaterial color="#EAB308" metalness={0.9} roughness={0.2} /></mesh>
        </group>
        {/* Brass door frame */}
        <mesh position={[0, 2.62, 0.04]}><boxGeometry args={[1.56, 0.14, 0.18]} /><meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.25} /></mesh>
      </group>

      {t >= SHOT_REAL.door_locked && t < SHOT_REAL.empty_frame && (
        <>
          <ContactShadow pos={[7.35, 0, -0.55]} size={[0.66, 0.44]} tex={d.softShadow} opacity={0.72} />
          <Cast3D
            who="vincenzo"
            position={[7.35 + vDoor.weightShiftX, vDoor.bobY, -0.55]}
            rotation={[0, 0.35, 0]}
            expr={vDoor.expr}
            gaze={vDoor.gaze}
            mouthOpen={mouthFor('vincenzo', t)}
            sweat={t < SHOT_REAL.timmy_unlock}
            smockBulge={true}
            headTilt={vDoor.headTilt}
            torsoTilt={vDoor.torsoTilt}
            squash={vDoor.squash}
            limbs={vDoor.limbs}
          />
          <ContactShadow pos={[8.52, 0, -0.55]} size={[0.64, 0.42]} tex={d.softShadow} opacity={0.70} />
          <Cast3D
            who="timmy"
            position={[8.52 + tP.weightShiftX, tP.bobY, -0.55]}
            rotation={[0, -0.35, 0]}
            expr={tP.expr}
            gaze={tP.gaze}
            mouthOpen={mouthFor('timmy', t)}
            wrenchInRight={true}
            brassKeyInLeft={true}
            headTilt={tP.headTilt}
            torsoTilt={tP.torsoTilt}
            squash={tP.squash}
            limbs={tP.limbs}
          />
        </>
      )}

      {/* ===================== 4. JACK DEADPAN BY EMPTY FRAME (24.37..28.89 & 36.76..end) ===================== */}
      {(t >= SHOT_REAL.empty_frame && t < SHOT_REAL.richie_panic) || t >= SHOT_REAL.jack_outro ? (
        <>
          <ContactShadow pos={[-0.35 + jP.weightShiftX, 0, -0.52]} size={[0.64, 0.44]} tex={d.softShadow} opacity={0.72} />
          <Cast3D
            who="jack"
            position={[-0.35 + jP.weightShiftX, jP.bobY, -0.52]}
            rotation={[0, 0.14, 0]}
            expr={jP.expr}
            gaze={jP.gaze}
            mouthOpen={mouthFor('jack', t)}
            coffeeInRight={true}
            headTilt={jP.headTilt}
            torsoTilt={jP.torsoTilt}
            squash={jP.squash}
            limbs={jP.limbs}
          />
        </>
      ) : null}

      {/* ===================== 5. VINCENZO CLOSET PAYOFF (x = -6.5) ===================== */}
      <group position={[-6.5, 0, -1.55]}>
        <mesh position={[0.45, 1.32, 0.18]} rotation={[0, -0.14, 0.04]}>
          <boxGeometry args={[0.62, 0.86, 0.03]} />
          <meshToonMaterial color="#5C3D24" gradientMap={TOON_RAMP} />
        </mesh>
        <mesh position={[0.45, 1.32, 0.20]} rotation={[0, -0.14, 0.04]}>
          <planeGeometry args={[0.58, 0.82]} />
          <meshBasicMaterial map={d.monaLisa} />
        </mesh>
      </group>
      <ContactShadow pos={[-6.78, 0, -0.45]} size={[0.66, 0.44]} tex={d.softShadow} opacity={0.72} />
      <Cast3D
        who="vincenzo"
        position={[-6.78 + vClos.weightShiftX, vClos.bobY, -0.45]}
        rotation={[0, 0.20, 0]}
        expr={vClos.expr}
        gaze={[0.2, 0]}
        mouthOpen={mouthFor('vincenzo', t)}
        headTilt={vClos.headTilt}
        torsoTilt={vClos.torsoTilt}
        squash={vClos.squash}
        limbs={vClos.limbs}
      />
    </group>
  );
};
