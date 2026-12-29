import React from 'react';
import {AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, Noise, Vignette} from '@react-three/postprocessing';
import * as THREE from 'three';
import dialogueMeta from '../oddball_v2/dialogueMeta.json';
import {BobbyV7} from './BobbyV7';
import {JackV7} from './JackV7';
import {OddballStreetV7} from './OddballStreetV7';
import {StampSlamV7} from './StampSlamV7';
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

const CameraRig: React.FC<{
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
 * Oddball Avenue V7 — Full 3D Stylized Toon/Pixar-like (1080x1920, 30fps, 5.50s / 165f)
 * Fixes all V6 review priorities:
 * - Shot 1 tighter higher-presence crop placing car + BOTH visible white stalls safely ABOVE 68% height
 *   so unified captions at 68-72% NEVER collide with the car, parking lines, or bottom UI!
 * - Bigger Bobby pointing arm w/ 2 visible jabs + extreme forward lean
 * - Shot 2/3 adds generous headroom (hair top ~16% instead of 7-9%), clears cut ODD GOODS sign,
 *   keeps whip-blur snappy (2 frames f=78-79), and slams beveled 3D APPROVED stamp!
 */
export const OddballTest5_5sV7: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;

  const isBeat2Or3 = t >= 2.60;

  // === CHIRP HEADLIGHT + STARBURST FLASH (0.04s..0.42s) ===
  let chirpGlow = 0;
  if (t >= 0.02 && t <= 0.44) {
    if (t < 0.14) chirpGlow = 1.0;
    else if (t >= 0.18 && t <= 0.34) chirpGlow = 1.0;
    else chirpGlow = Math.max(0, 1 - (t - 0.34) / 0.10);
  }

  // === CAMERA CHOREOGRAPHY ===
  const s1Push = interpolate(t, [0.0, 2.55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const snapSpring = spring({
    frame: Math.max(0, frame - 78),
    fps,
    config: {damping: 10, stiffness: 320, mass: 0.60},
  });
  const s3Push = interpolate(t, [3.30, 5.50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const scratchPunch = frame === 80 ? 0.09 : 0;
  // Stronger 4-frame stamp-slam shake (f=141..145)
  const stampShakeX = frame >= 141 && frame <= 145 ? Math.sin((frame - 141) * 3.3) * 0.055 : 0;
  const stampShakeY = frame >= 141 && frame <= 145 ? Math.cos((frame - 141) * 3.9) * 0.055 : 0;

  let camPos: [number, number, number];
  let camTarget: [number, number, number];
  let camFov: number;

  if (!isBeat2Or3) {
    // Tighter Shot 1 crop pushing car & BOTH stalls cleanly into 42%-65% height,
    // leaving 68%-74% height open dark asphalt for unified captions clear of car & parking lines!
    camPos = [
      0.04 + 0.04 * s1Push,
      2.34 - 0.12 * s1Push,
      6.15 - 0.35 * s1Push,
    ];
    camTarget = [
      0.06,
      0.46 + 0.03 * s1Push,
      0.55,
    ];
    camFov = 46;
  } else {
    // Generous headroom Shot 2/3 waist-up framing (Jack hair top ~16%, ODD GOODS sign clear!)
    const whipT = Math.min(1, snapSpring);
    camPos = [
      interpolate(whipT, [0, 1], [0.08, 0.76]) + stampShakeX,
      interpolate(whipT, [0, 1], [2.22, 1.56]) + stampShakeY,
      interpolate(snapSpring, [0, 1], [5.80, 3.05]) - 0.22 * s3Push - scratchPunch,
    ];
    camTarget = [
      interpolate(whipT, [0, 1], [0.06, 0.76]) + stampShakeX * 0.5,
      interpolate(whipT, [0, 1], [0.49, 1.48]) + stampShakeY * 0.5,
      interpolate(whipT, [0, 1], [0.55, -0.45]),
    ];
    camFov = 40;
  }

  // === BOBBY ACTING (Shot 1 — Two distinct pointing jabs + extreme forward lean!) ===
  const bSpeech = sampleSpeech(bobbyMeta, BOBBY_START, t);
  const bBlink = frame === 59 || frame === 60;
  const bBounce = Math.abs(Math.sin(t * 14)) * (0.015 + 0.045 * bSpeech.energy);
  const bSquashY = 1.0 + 0.055 * bSpeech.energy;
  const bTorsoLean = 0.26 + 0.08 * Math.sin(t * 12) * (bSpeech.energy > 0.1 ? 1 : 0.2);
  const bHeadFwd = 0.12 + 0.045 * bSpeech.energy;
  // Two crisp visible pointing jabs at t=0.45s and t=1.25s!
  const jab1 = t >= 0.30 && t <= 0.85 ? Math.sin(((t - 0.30) / 0.55) * Math.PI) : 0;
  const jab2 = t >= 1.05 && t <= 1.75 ? Math.sin(((t - 1.05) / 0.70) * Math.PI) : 0;
  const bPointJab = Math.max(jab1, jab2);
  const bFistPump = Math.sin(t * 17) * (t >= 0.25 && t <= 2.0 ? 0.55 : 0.1);
  const bStringSway = Math.sin(t * 14 - 0.8) * (0.08 + 0.12 * bSpeech.energy);
  const angerShakeX = t >= 1.1 && t <= 1.75 ? Math.sin(t * 52) * 0.024 : 0;

  // === JACK ACTING ===
  const jSpeech = sampleSpeech(jackMeta, JACK_START, t);
  const jBlink = frame === 32 || frame === 33 || frame === 83 || frame === 84 || frame === 131 || frame === 132;
  const jBreath = Math.sin(t * 2.4) * 0.010;
  const jWeightShift = Math.sin(t * 1.4) * 0.012;

  const carGlance =
    !isBeat2Or3 && t >= 0.85 && t <= 1.65
      ? Math.sin(((t - 0.85) / 0.80) * Math.PI)
      : 0;
  const jHeadTurnY = !isBeat2Or3 ? -0.15 - 0.32 * carGlance : 0.03;
  const jEyeDartX = !isBeat2Or3 ? -0.012 * carGlance : 0.0;

  const browAntic = spring({
    frame: Math.max(0, frame - 85),
    fps,
    config: {damping: 10, stiffness: 270, mass: 0.6},
  });
  const jHeadTilt = -0.065 * browAntic + (jSpeech.energy > 0.12 ? 0.022 * Math.sin(t * 9) : 0);
  const jHalfLidded = isBeat2Or3 ? interpolate(t, [2.85, 3.25], [0.25, 0.58], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;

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

  // Short snappy 2-frame whip blur (f=78..79 only!)
  const whipBlurPx = frame === 78 ? 5 : frame === 79 ? 2.5 : 0;

  const lights = (
    <>
      <ambientLight intensity={0.38} color="#D8E6FF" />
      <hemisphereLight args={['#B7DCFF', '#E8D8C4', 0.62]} />
      <directionalLight
        position={[-8.0, 6.8, 5.2]}
        intensity={2.45}
        color="#FFE2B5"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-6.5}
        shadow-camera-right={6.5}
        shadow-camera-top={6.5}
        shadow-camera-bottom={-6.5}
        shadow-camera-near={1}
        shadow-camera-far={26}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
      <directionalLight
        position={[isBeat2Or3 ? 2.6 : 4.5, 3.2, -3.2]}
        intensity={isBeat2Or3 ? 1.45 : 1.05}
        color="#FFE0AE"
      />
      {isBeat2Or3 && <pointLight position={[0.45, 1.95, 2.2]} intensity={2.1} distance={5} color="#FFF4E6" />}
    </>
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#76BEE8', overflow: 'hidden'}}>
      <Audio src={staticFile('oddball_v2/master_5s_v4.wav')} />

      {!isBeat2Or3 ? (
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          dpr={[1, 1]}
          gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.06}}
          camera={{fov: camFov, near: 0.1, far: 60, position: camPos}}
        >
          <CameraRig pos={camPos} target={camTarget} fov={camFov} />
          <color attach="background" args={['#77C1EB']} />
          <fog attach="fog" args={['#9FD6F2', 8.5, 22]} />
          {lights}

          <OddballStreetV7 chirpGlow={chirpGlow} showCar />

          <BobbyV7
            position={[-0.95, 0.14, -0.55]}
            rotationY={0.78}
            viseme={bSpeech.viseme}
            blink={bBlink}
            bounceY={bBounce}
            squashY={bSquashY}
            torsoLeanX={bTorsoLean}
            headForwardZ={bHeadFwd}
            pointArmJab={bPointJab}
            fistPump={bFistPump}
            stringSway={bStringSway}
            angerShakeX={angerShakeX}
          />

          <JackV7
            position={[0.72, 0.14, -0.55]}
            rotationY={-0.18}
            viseme={jSpeech.viseme}
            blink={jBlink}
            halfLidded={0}
            breathingY={jBreath}
            weightShiftX={jWeightShift}
            headTiltZ={0}
            headTurnY={jHeadTurnY}
            eyeDartX={jEyeDartX}
            rightBrowLift={0}
            shrugLift={0}
            shrugFollowThrough={0}
            hairFollowThrough={0}
          />

          <EffectComposer multisampling={4}>
            <Bloom mipmapBlur luminanceThreshold={1.15} intensity={0.72} radius={0.55} />
            <Noise opacity={0.018} />
          </EffectComposer>
        </ThreeCanvas>
      ) : (
        <>
          <div
            style={{
              position: 'absolute',
              left: -24,
              top: -24,
              width: width + 48,
              height: height + 48,
              filter: `blur(${4.5 + whipBlurPx}px) saturate(1.06) brightness(0.95)`,
            }}
          >
            <ThreeCanvas
              width={width + 48}
              height={height + 48}
              shadows="percentage"
              dpr={[1, 1]}
              gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.04}}
              camera={{fov: camFov, near: 0.1, far: 60, position: camPos}}
            >
              <CameraRig pos={camPos} target={camTarget} fov={camFov} />
              <color attach="background" args={['#77C1EB']} />
              {lights}
              <OddballStreetV7 chirpGlow={0} showCar={false} />
            </ThreeCanvas>
          </div>

          <div style={{position: 'absolute', inset: 0, filter: whipBlurPx > 0 ? `blur(${whipBlurPx}px)` : 'none'}}>
            <ThreeCanvas
              width={width}
              height={height}
              shadows="percentage"
              dpr={[1, 1]}
              gl={{antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.06}}
              camera={{fov: camFov, near: 0.1, far: 60, position: camPos}}
            >
              <CameraRig pos={camPos} target={camTarget} fov={camFov} />
              {lights}

              <JackV7
                position={[0.72, 0.14, -0.55]}
                rotationY={-0.04}
                viseme={jSpeech.viseme}
                blink={jBlink}
                halfLidded={jHalfLidded}
                breathingY={jBreath}
                weightShiftX={jWeightShift}
                headTiltZ={jHeadTilt}
                headTurnY={jHeadTurnY}
                eyeDartX={0}
                rightBrowLift={browAntic}
                shrugLift={jShrugLift}
                shrugFollowThrough={jShrugFollow}
                hairFollowThrough={jHairFollow}
              />

              <StampSlamV7 frame={frame} fps={fps} anchorPos={[0.64, 1.06, -0.50]} />

              <EffectComposer multisampling={4}>
                <Bloom mipmapBlur luminanceThreshold={1.2} intensity={0.55} radius={0.48} />
                <Noise opacity={0.018} />
                <Vignette eskil={false} offset={0.25} darkness={0.20} />
              </EffectComposer>
            </ThreeCanvas>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};
