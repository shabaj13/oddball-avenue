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
 * Oddball Avenue — 5s Vertical Shorts Test v2 (1080x1920, 30fps)
 * Beat 1 (0.0-2.6s): Medium-wide setup — Bobby turns 3/4 toward Richie's crookedly parked car, gestures & shouts.
 * Beat 2 (2.6-3.3s): Quick snap-cut/zoom to Jack — blink + cocked sarcastic eyebrow anticipation.
 * Beat 3 (3.3-5.0s): Payoff — Jack delivers "Yeah, that tracks." with lip sync, shrug, push-in & blinks.
 */
export const OddballTest5sV2: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const isBeat2Or3 = t >= 2.60;

  // === CAMERA FRAMING ===
  // Beat 1: Shows unified downtown street + crooked car across TWO white parking spaces + Bobby (left) & Jack (right)
  // Beat 2/3: Snap-cut to Jack MCU-MS (from hips up) with crisp 6-frame zoom punch & smooth Beat 3 push-in
  const snapZoom = spring({
    frame: Math.max(0, frame - 78),
    fps,
    config: {damping: 13, stiffness: 240, mass: 0.7},
  });
  const beat3Push = interpolate(t, [3.30, 5.00], [0, 0.08], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const camScale = isBeat2Or3 ? 1.85 + 0.37 * snapZoom + beat3Push : 1.0 + 0.035 * (t / 2.6);
  // Camera target frames Jack tightly from mid-thighs up through his head in 9:16
  const camTx = isBeat2Or3 ? 540 - 775 * camScale : -35;
  const camTy = isBeat2Or3 ? 920 - 880 * camScale : -20;

  // === CAR CHIRP PULSE (0.04..0.46s) ===
  const chirpPulse =
    t >= 0.04 && t <= 0.48
      ? Math.max(0, Math.sin(((t - 0.04) / 0.44) * Math.PI))
      : 0;

  // === BOBBY ACTING (Beat 1: 0.0 - 2.6s) ===
  const bSpeech = sampleSpeech(bobbyMeta, BOBBY_START, t);
  const bBlink = frame === 59 || frame === 60;
  // Heel-toe bounce + emphasis spike on "TWO spaces!" (~1.1s..1.7s)
  const bBounce =
    -Math.abs(Math.sin(t * 14.0)) * (4 + 14 * bSpeech.energy) +
    (t < 0.25 ? -10 * Math.sin((t / 0.25) * Math.PI) : 0);
  const bSquashY = 1.0 + 0.055 * bSpeech.energy + 0.015 * Math.sin(t * 14.0);
  const bTorsoLean = 6.5 + 4.5 * Math.sin(t * 12.0) * (bSpeech.energy > 0.1 ? 1 : 0.2);
  // Pointing arm aims clearly down-right toward the crooked purple-gold car and jabs twice!
  const bJabWave = Math.sin(t * 15.0) * (t >= 0.25 && t <= 2.0 ? 11 : 2);
  const bPointArm = 48 - bJabWave;
  const bFistArm = 12 + Math.sin(t * 17.0) * (t >= 0.25 && t <= 2.0 ? 16 : 3);
  // Secondary motion: hoodie drawstrings & cap jitter lag slightly behind torso/bounce
  const bStringSwing = -bTorsoLean * 0.7 + Math.sin(t * 14.0 - 0.9) * (6 + 10 * bSpeech.energy);
  const bCapJitter = Math.sin(t * 16.0 - 0.6) * (1.2 + 2.8 * bSpeech.energy);
  const bBrowPress = 2 + 5 * bSpeech.energy;

  // === JACK ACTING (Beat 1 idle -> Beat 2 anticipation -> Beat 3 payoff) ===
  const jSpeech = sampleSpeech(jackMeta, JACK_START, t);
  const jBlink = frame === 30 || frame === 31 || frame === 83 || frame === 84 || frame === 131 || frame === 132;

  // Anticipation eyebrow cock in Beat 2 (f=85..98) held smugly through Beat 3
  const browAntic = interpolate(frame, [85, 92], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const jRightBrowLift = 11 * browAntic;
  const jLeftBrowLift = -1.5 * browAntic;
  const jHeadTilt = -3.8 * browAntic + (jSpeech.energy > 0.12 ? 1.8 * Math.sin(t * 10) : 0);

  // Sarcastic shoulder shrug / open-palm lift during Beat 3 ("Yeah, that tracks.")
  const shrugProgress = interpolate(t, [3.25, 3.55, 4.45, 4.85], [0, 1, 1, 0.25], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const jShrugArm = 36 * shrugProgress;
  const jShrugElbow = 64 * shrugProgress + (jSpeech.energy > 0.15 ? 6 * Math.sin(t * 16) : 0);
  const jSquashY = 1.0 + 0.038 * jSpeech.energy + 0.008 * Math.sin(t * 3.0);
  const jTorsoLean = isBeat2Or3 ? -2.2 * browAntic : -3.5;

  return (
    <div style={{width: 1080, height: 1920, overflow: 'hidden', backgroundColor: '#6EC1F5'}}>
      <Audio src={staticFile('oddball_v2/master_5s_v2.wav')} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(${camTx}, ${camTy}) scale(${camScale})`}>
          {/* Layer 1: Unified Downtown Oddball Avenue + Richie's Crooked Car */}
          <UnifiedDowntownStreet cloudOffsetPx={-t * 14} chirpPulse={chirpPulse} />

          {/* Layer 2/3: Bobby Brown (left sidewalk, 3/4 pointing down-right toward the car) */}
          <BobbyPuppet
            x={295}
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
            eyeLookX={7}
          />

          {/* Layer 2/3: Jack Miller (right sidewalk, looking down-left toward car in Beat 1, camera in Beat 2/3) */}
          <JackPuppet
            x={800}
            y={1145}
            scale={1.08}
            viseme={jSpeech.viseme}
            blink={jBlink}
            bounceY={0}
            squashY={jSquashY}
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
