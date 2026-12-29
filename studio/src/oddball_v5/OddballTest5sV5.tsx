import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, DepthOfField, Noise, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import dialogueMeta from '../oddball_v2/dialogueMeta.json';
import {Bobby3D} from './Bobby3D';
import {Jack3D} from './Jack3D';
import {OddballStreet3D} from './OddballStreet3D';
import {StampSlam3D} from './StampSlam3D';
import type {Viseme} from '../oddball_v2/MouthViseme';

const bobbyMeta = dialogueMeta[0];
const jackMeta = dialogueMeta[1];

const BOBBY_START = 0.25;
const JACK_START = 3.30;

function sampleSpeech(meta: typeof bobbyMeta, startSec: number, tSec: number): {viseme: Viseme; energy: number} {
  const rel = tSec - startSec;
  if (rel < 0 || rel > meta.durationSec) {
    return {viseme: 'closed', energy: 0};
  }
  const idx = Math.min(meta.visemes30fps.length - 1, Math.max(0, Math.round(rel * 30)));
  return {
    viseme: meta.visemes30fps[idx] as Viseme,
    energy: meta.envelope30fps[idx],
  };
}

const CameraController: React.FC<{
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
}> = ({pos, target, fov}) => {
  const {camera} = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(pos[0], pos[1], pos[2]);
  cam.fov = fov;
  cam.lookAt(target[0], target[1], target[2]);
  cam.updateProjectionMatrix();
  return null;
};

/**
 * Oddball Avenue V5 — Full 3D Stylized Toon/Pixar-like Shorts Master (1080x1920, 30fps, 5.50s / 165f)
 * Shot 1 (0.0-2.6s): Low-angle street push-in past foreground curb onto crooked 3D purple car + angry Bobby + calm idle Jack
 * Shot 2 (2.6-3.3s): Whip-pan spring snap-cut with 1-2 frame overshoot + record-scratch 1-frame punch + music dropout anticipation
 * Shot 3 (3.3-5.5s): Tight eye-level push-in on deadpan Jack (shallow DoF, half-lidded eyes, shrug follow-through, 3D APPROVED stamp slam + 0.82s hold)
 */
export const OddballTest5sV5: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;

  const isBeat2Or3 = t >= 2.60;

  // === CHIRP HEADLIGHT FLASH + LOCK BLINKER GLOW (0.04s..0.42s) ===
  let chirpGlow = 0;
  if (t >= 0.03 && t <= 0.44) {
    // Double beep-beep pulse!
    if (t < 0.14) chirpGlow = 1.0;
    else if (t >= 0.18 && t <= 0.34) chirpGlow = 1.0;
    else chirpGlow = Math.max(0, 1 - (t - 0.34) / 0.10);
  }

  // === SHOT 1 / SHOT 2 / SHOT 3 3D CAMERA CHOREOGRAPHY ===
  // Shot 1 (0.0-2.6s): Slow low-angle push-in from street toward Bobby & crooked car
  const s1Push = interpolate(t, [0.0, 2.55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // Shot 2 (2.60s / f=78): Real 3D whip-pan + spring overshoot into eye-level close-up on Jack!
  const snapSpring = spring({
    frame: Math.max(0, frame - 78),
    fps,
    config: {damping: 9, stiffness: 290, mass: 0.65}, // slight 1-2 frame overshoot!
  });
  // Shot 3 (3.3-5.5s): Tight slow eye-level push-in on Jack
  const s3Push = interpolate(t, [3.30, 5.50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Record-scratch 1-frame punch (f=80) + 3D Stamp Slam screen shake (f=142..147)
  const scratchPunch = frame === 80 ? 0.09 : 0;
  const stampShakeX = frame >= 142 && frame <= 147 ? Math.sin((frame - 142) * 3.1) * 0.035 : 0;
  const stampShakeY = frame >= 142 && frame <= 147 ? Math.cos((frame - 142) * 3.7) * 0.035 : 0;

  let camPos: [number, number, number];
  let camTarget: [number, number, number];
  let camFov: number;

  if (!isBeat2Or3) {
    // Low-angle street push-in showing foreground curb, full crooked car (with flashing headlights!), and full Bobby/Jack
    camPos = [
      -0.12 + 0.06 * s1Push,
      1.38 - 0.14 * s1Push,
      7.95 - 0.90 * s1Push,
    ];
    camTarget = [
      0.04 - 0.10 * s1Push,
      0.98 + 0.06 * s1Push,
      0.85,
    ];
    camFov = 48;
  } else {
    // Whip-pan over first 5 frames (f=78..83) from Shot 1 ending toward Jack eye-level MCU (shrug hand + stamp fit!)
    const whipT = Math.min(1, snapSpring);
    camPos = [
      interpolate(whipT, [0, 1], [-0.06, 0.96]) + stampShakeX,
      interpolate(whipT, [0, 1], [1.24, 1.44]) + stampShakeY,
      interpolate(snapSpring, [0, 1], [7.05, 3.12]) - 0.24 * s3Push - scratchPunch,
    ];
    camTarget = [
      interpolate(whipT, [0, 1], [-0.06, 0.96]) + stampShakeX * 0.5,
      interpolate(whipT, [0, 1], [1.04, 1.32]) + stampShakeY * 0.5,
      interpolate(whipT, [0, 1], [0.85, 0.02]),
    ];
    camFov = 38;
  }

  // === BOBBY 3D ACTING (Shot 1) ===
  const bSpeech = sampleSpeech(bobbyMeta, BOBBY_START, t);
  const bBlink = frame === 59 || frame === 60;
  const bBounce = Math.abs(Math.sin(t * 14)) * (0.015 + 0.045 * bSpeech.energy);
  const bSquashY = 1.0 + 0.055 * bSpeech.energy;
  const bTorsoLean = 0.16 + 0.08 * Math.sin(t * 12) * (bSpeech.energy > 0.1 ? 1 : 0.2);
  const bHeadFwd = 0.07 + 0.04 * bSpeech.energy;
  const bPointRaise = Math.sin(t * 15) * (t >= 0.25 && t <= 2.0 ? 0.45 : 0.1);
  const bFistPump = Math.sin(t * 17) * (t >= 0.25 && t <= 2.0 ? 0.55 : 0.1);
  const bStringSway = Math.sin(t * 14 - 0.8) * (0.08 + 0.12 * bSpeech.energy);
  // Extra angry shake-and-squash on "two spaces!" (~1.1s..1.75s)
  const angerShakeX = t >= 1.1 && t <= 1.75 ? Math.sin(t * 52) * 0.022 : 0;

  // === JACK 3D ACTING (Idle car-glance -> Beat 2 anticipation -> Shot 3 deadpan shrug + follow-through) ===
  const jSpeech = sampleSpeech(jackMeta, JACK_START, t);
  const jBlink = frame === 32 || frame === 33 || frame === 83 || frame === 84 || frame === 131 || frame === 132;
  const jBreath = Math.sin(t * 2.4) * 0.010;
  const jWeightShift = Math.sin(t * 1.4) * 0.012;

  // In Shot 1, Jack glances calmly at the car once (0.85s..1.55s) then back!
  const carGlance =
    !isBeat2Or3 && t >= 0.85 && t <= 1.65
      ? Math.sin(((t - 0.85) / 0.80) * Math.PI)
      : 0;
  const jHeadTurnY = !isBeat2Or3 ? -0.22 - 0.35 * carGlance : 0.04;
  const jEyeDartX = !isBeat2Or3 ? -0.012 * carGlance : 0.0;

  // Shot 2 anticipation (f=85+): eyebrow cocks + tiny head tilt
  const browAntic = spring({
    frame: Math.max(0, frame - 85),
    fps,
    config: {damping: 10, stiffness: 270, mass: 0.6},
  });
  const jHeadTilt = -0.065 * browAntic + (jSpeech.energy > 0.12 ? 0.022 * Math.sin(t * 9) : 0);
  const jHalfLidded = isBeat2Or3 ? interpolate(t, [2.85, 3.25], [0.25, 0.58], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;

  // Open-palm shrug with delayed follow-through on shoulders/jacket & hair
  const jShrugLift = interpolate(t, [3.25, 3.55, 4.55, 5.10], [0, 1, 1, 0.25], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const jShrugFollow = interpolate(t, [3.34, 3.68, 4.65, 5.20], [0, 1, 1, 0.20], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const jHairFollow = interpolate(t, [3.38, 3.72, 4.70, 5.25], [0, 1, 0.3, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Light whip-blur streak during fast camera snap (f=78..81)
  const whipBlurPx = frame >= 78 && frame <= 81 ? (82 - frame) * 2.5 : 0;

  return (
    <AbsoluteFill style={{backgroundColor: '#76BEE8'}}>
      <Audio src={staticFile('oddball_v2/master_5s_v4.wav')} />
      <div style={{width: '100%', height: '100%', filter: whipBlurPx > 0 ? `blur(${whipBlurPx}px)` : 'none'}}>
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          dpr={[1, 1]}
          gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.06}}
          camera={{fov: camFov, near: 0.1, far: 60, position: camPos}}
        >
          <CameraController pos={camPos} target={camTarget} fov={camFov} />

          {/* Late-Afternoon Sky + Soft Atmospheric Fog */}
          <color attach="background" args={['#77C1EB']} />
          <fog attach="fog" args={['#9FD6F2', 8.5, 22]} />

          {/* Stylized 3-Point + Sidewalk Bounce Lighting */}
          <ambientLight intensity={0.42} color="#DCE8FF" />
          <hemisphereLight args={['#B7DCFF', '#E8D8C4', 0.65]} />
          {/* Warm Late-Afternoon Key Sun (long angled shadows!) */}
          <directionalLight
            position={[-6.5, 8.2, 5.8]}
            intensity={2.15}
            color="#FFE2B5"
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-6.5}
            shadow-camera-right={6.5}
            shadow-camera-top={6.5}
            shadow-camera-bottom={-6.5}
            shadow-camera-near={1}
            shadow-camera-far={24}
            shadow-bias={-0.0004}
            shadow-normalBias={0.025}
          />
          {/* Warm Rim Light separating Jack & Bobby cleanly off the background */}
          <directionalLight
            position={[isBeat2Or3 ? 2.4 : 4.5, 3.2, -3.5]}
            intensity={isBeat2Or3 ? 1.55 : 0.95}
            color="#FFD599"
          />
          {/* Soft Close-Up Key Fill on Jack in Shot 2/3 */}
          {isBeat2Or3 && <pointLight position={[0.45, 2.0, 2.4]} intensity={2.2} distance={5} color="#FFF4E6" />}

          {/* Full 3D Street & Crooked Hero Car */}
          <OddballStreet3D chirpGlow={chirpGlow} />

          {/* Full 3D Bobby Brown */}
          <Bobby3D
            position={[-0.78, 0.14, 0.05]}
            rotationY={0.34}
            viseme={bSpeech.viseme}
            blink={bBlink}
            bounceY={bBounce}
            squashY={bSquashY}
            torsoLeanX={bTorsoLean}
            headForwardZ={bHeadFwd}
            pointArmRaise={bPointRaise}
            fistPump={bFistPump}
            stringSway={bStringSway}
            angerShakeX={angerShakeX}
          />

          {/* Full 3D Jack Miller */}
          <Jack3D
            position={[0.88, 0.14, 0.02]}
            rotationY={isBeat2Or3 ? -0.06 : -0.22}
            viseme={jSpeech.viseme}
            blink={jBlink}
            halfLidded={jHalfLidded}
            breathingY={jBreath}
            weightShiftX={jWeightShift}
            headTiltZ={jHeadTilt}
            headTurnY={jHeadTurnY}
            eyeDartX={jEyeDartX}
            rightBrowLift={browAntic}
            shrugLift={jShrugLift}
            shrugFollowThrough={jShrugFollow}
            hairFollowThrough={jHairFollow}
          />

          {/* 3D APPROVED Stamp Slam + Dust/Spark Burst (4.68s..5.50s) */}
          <StampSlam3D frame={frame} fps={fps} anchorPos={[0.88, 1.25, 0.05]} />

            {/* Selective Bloom (headlights + stamp) + Subtle Shallow DoF in Close-Up + Light Film Grain */}
          <EffectComposer multisampling={4}>
            <Bloom mipmapBlur luminanceThreshold={1.15} intensity={0.68} radius={0.55} />
            <DepthOfField
              focusDistance={isBeat2Or3 ? 0.049 : 0.12}
              focalLength={isBeat2Or3 ? 0.048 : 0.025}
              bokehScale={isBeat2Or3 ? 3.5 : 1.0}
            />
            <Noise opacity={0.024} />
            <Vignette eskil={false} offset={0.22} darkness={isBeat2Or3 ? 0.28 : 0.12} />
          </EffectComposer>
        </ThreeCanvas>
      </div>
    </AbsoluteFill>
  );
};
