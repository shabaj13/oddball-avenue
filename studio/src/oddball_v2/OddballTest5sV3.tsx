import React from 'react';
import {Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import dialogueMeta from './dialogueMeta.json';
import {BobbyPuppet} from './BobbyPuppet';
import {JackPuppet} from './JackPuppet';
import {UnifiedDowntownStreet} from './UnifiedDowntownStreet';
import type {Viseme} from './MouthViseme';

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

/**
 * Oddball Avenue — 5s Vertical Shorts Test v3 (1080x1920, 30fps)
 * Incorporates all 18 visual/character/background/contrast QA upgrades:
 * - Beat 1 (0.0-2.6s): Tighter medium-wide framing (cuts excess empty sky), big crooked car, bright lock sparkle, head-forward Bobby w/ tension ticks
 * - Beat 2 (2.6-3.3s): Snap-cut to Jack over blurred/vignetted background (no white-on-white awning merge), blink + spring-overshoot head tilt & thicker cocked eyebrow
 * - Beat 3 (3.3-5.0s): Payoff — seamless shoulder/arm shrug, active visemes, stroke-compensated outlines, clean sidewalk crop (no parking line stubs!)
 */
export const OddballTest5sV3: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const isBeat2Or3 = t >= 2.60;

  // === CAMERA FRAMING ===
  // Beat 1: Tighter medium-wide (1.16x -> 1.20x) centered lower so empty sky is cropped out & car + cast fill 9:16!
  // Beat 2/3: Snap-cut to Jack MCU-MS (2.18x -> 2.26x), framed cleanly above the street parking lines!
  const snapZoom = spring({
    frame: Math.max(0, frame - 78),
    fps,
    config: {damping: 12, stiffness: 260, mass: 0.65},
  });
  const beat3Push = interpolate(t, [3.30, 5.00], [0, 0.08], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const camScale = isBeat2Or3 ? 1.88 + 0.32 * snapZoom + beat3Push : 1.16 + 0.04 * (t / 2.6);
  const camTx = isBeat2Or3 ? 540 - 845 * camScale : 540 - 540 * camScale;
  // Beat 1 shifts world UP (-245px at 1.16x) to remove empty sky and frame car + cast snugly;
  // Beat 2/3 frames Jack from ankles/knees up so bottom edge stays cleanly on concrete sidewalk (zero white parking lines!)
  const camTy = isBeat2Or3 ? 980 - 860 * camScale : 960 - 1150 * camScale;

  // Keep character outline weight visually consistent across camera zoom!
  const charStrokeScale = isBeat2Or3 ? 1.45 / camScale : 1.0;

  // === CAR CHIRP PULSE (0.04..0.58s) ===
  const chirpPulse =
    t >= 0.04 && t <= 0.58
      ? Math.max(0, Math.sin(((t - 0.04) / 0.54) * Math.PI))
      : 0;

  // === BOBBY ACTING (Beat 1: 0.0 - 2.6s) ===
  const bSpeech = sampleSpeech(bobbyMeta, BOBBY_START, t);
  const bBlink = frame === 59 || frame === 60;
  const bBounce =
    -Math.abs(Math.sin(t * 14.0)) * (5 + 15 * bSpeech.energy) +
    (t < 0.25 ? -10 * Math.sin((t / 0.25) * Math.PI) : 0);
  const bSquashY = 1.0 + 0.058 * bSpeech.energy + 0.015 * Math.sin(t * 14.0);
  const bTorsoLean = 8.5 + 4.5 * Math.sin(t * 12.0) * (bSpeech.energy > 0.1 ? 1 : 0.2);
  const bJabWave = Math.sin(t * 15.0) * (t >= 0.25 && t <= 2.0 ? 12 : 2);
  const bPointArm = 48 - bJabWave;
  const bFistArm = 14 + Math.sin(t * 17.0) * (t >= 0.25 && t <= 2.0 ? 18 : 3);
  const bStringSwing = -bTorsoLean * 0.7 + Math.sin(t * 14.0 - 0.9) * (6 + 10 * bSpeech.energy);
  const bCapJitter = Math.sin(t * 16.0 - 0.6) * (1.5 + 3.0 * bSpeech.energy);
  const bBrowPress = 2 + 5.5 * bSpeech.energy;
  const bAngerTicks = t >= 0.85 && t <= 2.1 ? Math.min(1, bSpeech.energy * 1.8) : 0;

  // === JACK ACTING (Beat 1 idle -> Beat 2 spring-overshoot anticipation -> Beat 3 payoff) ===
  const jSpeech = sampleSpeech(jackMeta, JACK_START, t);
  const jBlink = frame === 30 || frame === 31 || frame === 83 || frame === 84 || frame === 131 || frame === 132;

  // Spring overshoot on Jack's Beat 2 head tilt & eyebrow cock (f=85+)
  const browSpring = spring({
    frame: Math.max(0, frame - 85),
    fps,
    config: {damping: 9, stiffness: 280, mass: 0.6},
  });
  const jRightBrowLift = 13 * browSpring;
  const jLeftBrowLift = -1.5 * Math.min(1, browSpring);
  const jHeadTilt = -4.5 * browSpring + (jSpeech.energy > 0.12 ? 1.8 * Math.sin(t * 10) : 0);
  // Subtle head squash-stretch overshoot pulse at f=85..96
  const headPulse = frame >= 85 && frame <= 97 ? Math.sin(((frame - 85) / 12) * Math.PI) * 0.045 : 0;
  const jHeadSquashY = 1.0 + headPulse;

  // Sarcastic open-palm shoulder shrug during Beat 3 ("Yeah, that tracks.")
  const shrugProgress = interpolate(t, [3.25, 3.55, 4.45, 4.85], [0, 1, 1, 0.25], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const jShrugArm = 36 * shrugProgress;
  const jShrugElbow = 64 * shrugProgress + (jSpeech.energy > 0.15 ? 6 * Math.sin(t * 16) : 0);
  const jSquashY = 1.0 + 0.036 * jSpeech.energy + 0.008 * Math.sin(t * 3.0);
  const jTorsoLean = isBeat2Or3 ? -2.2 * Math.min(1, browSpring) : -3.5;

  return (
    <div style={{width: 1080, height: 1920, overflow: 'hidden', position: 'relative', backgroundColor: '#72BBE8'}}>
      <Audio src={staticFile('oddball_v2/master_5s_v2.wav')} />

      {/* Layer 1: Unified Downtown Street + Car (blurred smoothly during Beat 2/3 close-up!) */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{
          position: 'absolute',
          inset: 0,
          filter: isBeat2Or3 ? 'blur(4px) brightness(0.94)' : 'none',
        }}
      >
        <g transform={`translate(${camTx}, ${camTy}) scale(${camScale})`}>
          <UnifiedDowntownStreet cloudOffsetPx={-t * 14} chirpPulse={chirpPulse} />
        </g>
      </svg>

      {/* Subtle close-up focus vignette in Beat 2/3 */}
      {isBeat2Or3 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 44%, rgba(0,0,0,0) 42%, rgba(16,22,30,0.28) 100%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Layer 2/3: Crisp Foreground Articulated 2D Puppets (never blurred!) */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${camTx}, ${camTy}) scale(${camScale})`}>
          {!isBeat2Or3 && (
            <BobbyPuppet
              x={275}
              y={1145}
              scale={1.08}
              viseme={bSpeech.viseme}
              blink={bBlink}
              bounceY={bBounce}
              squashY={bSquashY}
              torsoLeanDeg={bTorsoLean}
              pointArmAngleDeg={bPointArm}
              fistArmAngleDeg={bFistArm}
              stringSwingDeg={bStringSwing}
              capJitterDeg={bCapJitter}
              browPressPx={bBrowPress}
              angerTicksOpacity={bAngerTicks}
              eyeLookX={7}
            />
          )}

          <JackPuppet
            x={855}
            y={1145}
            scale={1.08}
            strokeScale={charStrokeScale}
            viseme={jSpeech.viseme}
            blink={jBlink}
            bounceY={0}
            squashY={jSquashY}
            headSquashY={jHeadSquashY}
            torsoLeanDeg={jTorsoLean}
            headTiltDeg={jHeadTilt}
            rightBrowLiftPx={jRightBrowLift}
            leftBrowLiftPx={jLeftBrowLift}
            shrugArmDeg={jShrugArm}
            shrugElbowDeg={jShrugElbow}
            eyeLookX={isBeat2Or3 ? 1 : -7}
            eyeLookY={isBeat2Or3 ? 0 : 4}
          />
        </g>
      </svg>
    </div>
  );
};
