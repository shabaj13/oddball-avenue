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
 * Oddball Avenue — 5.5s Vertical Shorts Test v4 (1080x1920, 30fps, 165 frames)
 * Addresses all 11 v3 review items:
 * - Wide shot starts at 1.06x (full ODDBALL AVE & JAVA JOE signs unclipped) and slowly pushes to 1.24x on Bobby
 * - Bright opaque car-lock sparkle from frame 1 (0.03s..0.44s)
 * - Distinctive head shapes (stocky square Bobby vs tall tapered Jack) + clean non-beard directional chin shading
 * - Rounded expressive teeth/tongue mouth shapes
 * - Overscanned blurred backdrop (zero left-edge blue line!) with warmer richer café tone
 * - Jack raised cleanly above bottom 20% Shorts/TikTok UI safe zone + 0.82s final hold to 5.50s
 */
export const OddballTest5sV4: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const isBeat2Or3 = t >= 2.60;

  // === CAMERA FRAMING ===
  // Beat 1 (0.0-2.6s): Starts comfortably wide (1.06x) so all text/signs/Bobby fit, then pushes smoothly to 1.24x toward Bobby!
  const b1Push = interpolate(t, [0.0, 2.40], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const snapZoom = spring({
    frame: Math.max(0, frame - 78),
    fps,
    config: {damping: 12, stiffness: 260, mass: 0.65},
  });
  const beat3Push = interpolate(t, [3.30, 5.50], [0, 0.08], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const camScale = isBeat2Or3 ? 1.92 + 0.30 * snapZoom + beat3Push : 1.06 + 0.16 * b1Push;
  const beat1FocusX = 550 - 70 * b1Push;
  const beat1FocusY = 1135 - 15 * b1Push;
  const camTx = isBeat2Or3 ? 540 - 805 * camScale : 540 - beat1FocusX * camScale;
  // Beat 2/3 raises Jack cleanly so feet sit ~75% height (above bottom 20% TikTok/Shorts UI!)
  const camTy = isBeat2Or3 ? 820 - 860 * camScale : 960 - beat1FocusY * camScale;

  const charStrokeScale = isBeat2Or3 ? 1.45 / camScale : 1.0;

  // === BRIGHT FROM FRAME 1 CAR CHIRP SPARKLE (0.03s..0.44s) ===
  let chirpPulse = 0;
  if (t >= 0.02 && t <= 0.44) {
    if (t < 0.28) {
      chirpPulse = 0.92 + 0.33 * Math.sin(((t - 0.02) / 0.26) * Math.PI);
    } else {
      chirpPulse = Math.max(0, 1.0 - (t - 0.28) / 0.16);
    }
  }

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

  // === JACK ACTING (Beat 1 idle -> Beat 2 spring-overshoot anticipation -> Beat 3 payoff + 0.82s hold) ===
  const jSpeech = sampleSpeech(jackMeta, JACK_START, t);
  const jBlink = frame === 30 || frame === 31 || frame === 83 || frame === 84 || frame === 131 || frame === 132;

  const browSpring = spring({
    frame: Math.max(0, frame - 85),
    fps,
    config: {damping: 9, stiffness: 280, mass: 0.6},
  });
  const jRightBrowLift = 13 * browSpring;
  const jLeftBrowLift = -1.5 * Math.min(1, browSpring);
  const jHeadTilt = -4.5 * browSpring + (jSpeech.energy > 0.12 ? 1.8 * Math.sin(t * 10) : 0);
  const headPulse = frame >= 85 && frame <= 97 ? Math.sin(((frame - 85) / 12) * Math.PI) * 0.045 : 0;
  const jHeadSquashY = 1.0 + headPulse;

  const shrugProgress = interpolate(t, [3.25, 3.55, 4.55, 5.05], [0, 1, 1, 0.30], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const jShrugArm = 36 * shrugProgress;
  const jShrugElbow = 64 * shrugProgress + (jSpeech.energy > 0.15 ? 6 * Math.sin(t * 16) : 0);
  const jSquashY = 1.0 + 0.036 * jSpeech.energy + 0.008 * Math.sin(t * 3.0);
  const jTorsoLean = isBeat2Or3 ? -2.2 * Math.min(1, browSpring) : -3.5;

  return (
    <div style={{width: 1080, height: 1920, overflow: 'hidden', position: 'relative', backgroundColor: '#72BBE8'}}>
      <Audio src={staticFile('oddball_v2/master_5s_v4.wav')} />

      {/* Layer 1: Overscanned Background SVG (prevents left/right blur edge artifact completely!) */}
      <svg
        width={1144}
        height={1984}
        viewBox="-32 -32 1144 1984"
        style={{
          position: 'absolute',
          left: -32,
          top: -32,
          filter: isBeat2Or3 ? 'blur(3.5px) saturate(1.14) brightness(1.03)' : 'none',
        }}
      >
        <g transform={`translate(${camTx}, ${camTy}) scale(${camScale})`}>
          <UnifiedDowntownStreet cloudOffsetPx={-t * 14} chirpPulse={chirpPulse} />
        </g>
      </svg>

      {/* Soft subtle edge vignette in Beat 2/3 (lighter so close-up background stays bright & clean) */}
      {isBeat2Or3 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 42%, rgba(0,0,0,0) 48%, rgba(16,22,30,0.18) 100%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Layer 2/3: Crisp Foreground Articulated 2D Puppets */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${camTx}, ${camTy}) scale(${camScale})`}>
          {!isBeat2Or3 && (
            <BobbyPuppet
              x={305}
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
            x={815}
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
