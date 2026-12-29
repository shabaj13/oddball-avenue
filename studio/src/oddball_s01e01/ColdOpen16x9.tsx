import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import metaJson from './cold_open_meta.json';
import {
  Bobby2D,
  ChromeToaster2D,
  Jack2D,
  Lexi2D,
  Timmy2D,
  ZeroLabBg2D,
  type Viseme,
} from '../oddball_2d';

interface LineMeta {
  id: string;
  speaker: 'jack' | 'timmy' | 'bobby' | 'lexi' | 'richie' | 'mr_zero';
  text: string;
  startFrame: number;
  endFrame: number;
  visemes30fps: string[];
  envelope30fps: number[];
}

interface ColdOpenMeta {
  fps: number;
  totalSec: number;
  totalFrames: number;
  beats: {
    establishingEndSec: number;
    klaxonStartSec: number;
    klaxonStartFrame: number;
    klaxonEndSec: number;
    titleStartSec: number;
    titleStartFrame: number;
    titleEndSec: number;
  };
  lines: LineMeta[];
}

const META = metaJson as ColdOpenMeta;
export const COLD_OPEN_TOTAL_FRAMES = META.totalFrames;

const LINE_MAP: Record<string, LineMeta> = Object.fromEntries(
  META.lines.map((l) => [l.id, l]),
);

function getLineViseme(line: LineMeta | undefined, frame: number): {viseme: Viseme; speaking: boolean; energy: number} {
  if (!line || frame < line.startFrame || frame > line.endFrame) {
    return {viseme: 'closed', speaking: false, energy: 0};
  }
  const idx = Math.min(line.visemes30fps.length - 1, Math.max(0, frame - line.startFrame));
  const raw = (line.visemes30fps[idx] ?? 'closed') as Viseme;
  const energy = line.envelope30fps[idx] ?? 0;
  return {viseme: raw, speaking: true, energy};
}

function isBlinking(frame: number, offset: number, period = 92): boolean {
  const m = (frame + offset) % period;
  return m >= 0 && m <= 3;
}

export const ColdOpen16x9: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const klaxonStart = META.beats.klaxonStartFrame; // ~856
  const titleStart = META.beats.titleStartFrame;   // ~1107

  // Updated comedic line order: Lexi predicts Bobby's 4s yell BEFORE Bobby yells!
  const L1 = LINE_MAP.co_01_jack;  // 42..196
  const L2 = LINE_MAP.co_02_timmy; // 206..457
  const L4 = LINE_MAP.co_04_lexi;  // 469..693
  const L3 = LINE_MAP.co_03_bobby; // 704..823
  const L5 = LINE_MAP.co_05_bobby; // 827..859
  const L6 = LINE_MAP.co_06_timmy; // 900..1100

  const vJack = getLineViseme(L1, frame);
  const vTimmy2 = getLineViseme(L2, frame);
  const vTimmy6 = getLineViseme(L6, frame);
  const vTimmy = vTimmy2.speaking ? vTimmy2 : vTimmy6;
  const vBobby3 = getLineViseme(L3, frame);
  const vBobby5 = getLineViseme(L5, frame);
  const vBobby = vBobby3.speaking ? vBobby3 : vBobby5;
  const vLexi = getLineViseme(L4, frame);

  const isTitleCard = frame >= titleStart;

  // === DYNAMIC CHARACTER X/Y WORLD POSITIONS (Baseline groundY=868 -> clear of lower subtitles!) ===
  const lexiDrop = spring({frame: Math.max(0, frame - 5), fps, config: {damping: 12, stiffness: 150}});
  const timmyDrop = spring({frame: Math.max(0, frame - 14), fps, config: {damping: 10, stiffness: 135}});
  const bobbyDrop = spring({frame: Math.max(0, frame - 22), fps, config: {damping: 11, stiffness: 145}});

  // Base floor positions: Lexi=455, Bobby=740, Jack=1035, Timmy=1335 (Timmy & Bobby arc smoothly from vent!)
  const lexiX = frame < 26 ? interpolate(lexiDrop, [0, 1], [240, 455]) : 455;
  const lexiBaseY = frame < 26 ? interpolate(lexiDrop, [0, 1], [410, 868]) : 868;

  const bobbyX = frame < 42 ? interpolate(bobbyDrop, [0, 1], [250, 740]) : 740;
  const bobbyBaseY = frame < 42 ? interpolate(bobbyDrop, [0, 1], [405, 872]) : 872;

  const jackX = 1035;
  const jackBaseY = 868;

  // Timmy drops from vent path into frame then steps toward Jack during his "trade!" explanation
  const timmyStep = interpolate(frame, [205, 232], [0, -85], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const timmyX = (frame < 36 ? interpolate(timmyDrop, [0, 1], [270, 1345]) : 1345) + timmyStep;
  const timmyBaseY = frame < 36 ? interpolate(timmyDrop, [0, 1], [420, 874]) : 874;

  // === CONTINUOUS ALIVE BREATHING / WEIGHT SHIFT ===
  const breath = (phase: number, amp = 0.014) => 1 + Math.sin(frame * 0.11 + phase) * amp;
  const idleBob = (phase: number, amp = 2.6) => Math.sin(frame * 0.11 + phase) * amp;

  const isKlaxonShock = frame >= klaxonStart && frame < L6.startFrame - 4;
  const jumpPop = isKlaxonShock
    ? -Math.max(0, Math.sin(((frame - klaxonStart) / 14) * Math.PI)) * 48
    : 0;

  // === 13-SHOT DYNAMIC CAMERA CHOREOGRAPHY (True Wide -> Medium -> 2.1x-2.7x Close-Ups & Inserts!) ===
  let camScale = 1.04;
  let camFocusX = 960;
  let camFocusY = 580;
  let bgBlurPx = 0;

  if (frame < L1.startFrame) {
    // Shot 1 (0.0-1.4s): Wide establishing vent drop
    camScale = interpolate(frame, [0, 42], [1.02, 1.12], {extrapolateRight: 'clamp'});
    camFocusX = interpolate(frame, [0, 42], [790, 910], {extrapolateRight: 'clamp'});
    camFocusY = interpolate(frame, [0, 42], [500, 610], {extrapolateRight: 'clamp'});
  } else if (frame < 130) {
    // Shot 2 (1.4-4.3s): Medium 3-shot Jack lifting towel-toaster + Lexi & Bobby listening
    camScale = 1.28;
    camFocusX = 875;
    camFocusY = 615;
    bgBlurPx = 1.6;
  } else if (frame < L2.startFrame) {
    // Shot 3 (4.3-6.9s): TRUE CLOSE-UP on Jack ("...to return a toaster?") + towel toaster
    const p = spring({frame: frame - 130, fps, config: {damping: 15, stiffness: 170}});
    camScale = interpolate(p, [0, 1], [1.75, 2.25]);
    camFocusX = 995;
    camFocusY = 550;
    bgBlurPx = 4.5;
  } else if (frame < 312) {
    // Shot 4 (6.9-10.4s): Medium 2-shot Jack & Timmy performing the toaster swap!
    const p = spring({frame: frame - L2.startFrame, fps, config: {damping: 15, stiffness: 145}});
    camScale = interpolate(p, [0, 1], [1.38, 1.48]);
    camFocusX = 1150;
    camFocusY = 600;
    bgBlurPx = 2.2;
  } else if (frame < 405) {
    // Shot 5 (10.4-13.5s): MACRO INSERT + TIGHT CU on Glowing Disco Toaster & Timmy!
    const p = spring({frame: frame - 312, fps, config: {damping: 14, stiffness: 185}});
    camScale = interpolate(p, [0, 1], [2.05, 2.55]);
    camFocusX = 1210;
    camFocusY = 615;
    bgBlurPx = 5.0;
  } else if (frame < L4.startFrame) {
    // Shot 6 (13.5-15.6s): Bobby & Jack reaction shot to the flashing disco toaster!
    camScale = 1.45;
    camFocusX = 990;
    camFocusY = 595;
    bgBlurPx = 2.5;
  } else if (frame < 555) {
    // Shot 7 (15.6-18.5s): TRUE MCU on Lexi checking glowing smartwatch!
    const p = spring({frame: frame - L4.startFrame, fps, config: {damping: 16, stiffness: 170}});
    camScale = interpolate(p, [0, 1], [1.85, 2.15]);
    camFocusX = 520;
    camFocusY = 560;
    bgBlurPx = 4.2;
  } else if (frame < 625) {
    // Shot 8 (18.5-20.8s): Wide reaction shot (ALL 4 characters + pulsing toaster clearly in frame!)
    camScale = 1.12;
    camFocusX = 920;
    camFocusY = 605;
    bgBlurPx = 1.2;
  } else if (frame < L3.startFrame) {
    // Shot 9 (20.8-23.5s): Tight 2-shot Lexi & Bobby ("...four seconds before Bobby yells at the camera.")
    const p = spring({frame: frame - 625, fps, config: {damping: 16, stiffness: 170}});
    camScale = interpolate(p, [0, 1], [1.65, 1.88]);
    camFocusX = 605;
    camFocusY = 570;
    bgBlurPx = 4.0;
  } else if (frame < L5.startFrame) {
    // Shot 10 (23.5-27.6s): Punch-in on Bobby breaking 4th wall straight to camera ("Why are we whispering?!")
    const p = spring({frame: frame - L3.startFrame, fps, config: {damping: 14, stiffness: 185}});
    camScale = interpolate(p, [0, 1], [1.85, 2.15]);
    camFocusX = 765;
    camFocusY = 560;
    bgBlurPx = 4.4;
  } else if (frame < klaxonStart) {
    // Shot 11 (27.6-28.5s): EXTREME CLOSE-UP Bobby yelling RIGHT INTO LENS ("AND I AM NOT YELLING AT—")
    camScale = 2.65;
    camFocusX = 740 + Math.sin(frame * 3.1) * 5;
    camFocusY = 535 + Math.cos(frame * 2.7) * 4;
    bgBlurPx = 5.5;
  } else if (frame < L6.startFrame) {
    // Shot 12 (28.5-30.0s): Wide shock reaction on Klaxon Alert!
    const shake = frame < klaxonStart + 16 ? Math.sin(frame * 2.8) * 10 : 0;
    camScale = 1.12;
    camFocusX = 920 + shake;
    camFocusY = 605 + shake * 0.4;
    bgBlurPx = 1.0;
  } else if (frame < 1030) {
    // Shot 13A (30.0-34.3s): TRUE CLOSE-UP on Timmy + blinding toaster ("Oh! Good news... Bad news...")
    const p = spring({frame: frame - L6.startFrame, fps, config: {damping: 15, stiffness: 165}});
    camScale = interpolate(p, [0, 1], [1.95, 2.25]);
    camFocusX = 1195;
    camFocusY = 590;
    bgBlurPx = 4.4;
  } else {
    // Shot 13B (34.3-36.9s): Pull back slightly to show Jack & Bobby staring in horror as toaster peaks!
    const p = spring({frame: frame - 1030, fps, config: {damping: 16, stiffness: 120}});
    camScale = interpolate(p, [0, 1], [1.75, 1.25]);
    camFocusX = interpolate(p, [0, 1], [1160, 990]);
    camFocusY = 605;
    bgBlurPx = 2.0;
  }

  // Clamp camera translation so background image NEVER exposes black borders
  const rawTx = 960 - camFocusX * camScale;
  const rawTy = 540 - camFocusY * camScale;
  const camTx = Math.min(0, Math.max(1920 * (1 - camScale), rawTx));
  const camTy = Math.min(0, Math.max(1080 * (1 - camScale), rawTy));

  // === TOASTER & KLAXON LIGHTING ===
  const klaxonActive = frame >= klaxonStart && frame < L6.startFrame + 35;
  const klaxonPulse = klaxonActive
    ? 0.22 + 0.20 * Math.max(0, Math.sin((frame - klaxonStart) * 0.46))
    : 0;

  const discoStart = 304;
  const leverDown = frame >= discoStart;
  const glowIntensity =
    frame >= L6.startFrame + 20
      ? 1.0
      : frame >= klaxonStart
      ? 0.88
      : leverDown
      ? 0.65 + 0.28 * Math.sin(frame * 0.42)
      : 0.22;

  const discoColor =
    leverDown && frame < klaxonStart
      ? ['#00E5FF', '#FF3DF2', '#FFD60A', '#00FF9D'][Math.floor((frame - discoStart) / 6) % 4]
      : '#00E5FF';

  // === EXPRESSIVE POSE CHOREOGRAPHY PER CHARACTER ===
  // Jack: +34deg swings left arm outward cleanly in front of left shoulder to hold towel toaster!
  const jackRightArm = 8;
  const jackShrug =
    frame < L2.startFrame
      ? 32 + (vJack.speaking ? Math.sin(frame * 0.28) * 6 : 0)
      : frame < L4.startFrame
      ? 24
      : 10;
  const jackElbow =
    frame < L2.startFrame
      ? -64
      : vJack.speaking
      ? -38
      : -20;
  const jackTilt =
    vJack.speaking
      ? -5
      : frame >= L2.startFrame && frame < L4.startFrame
      ? 5
      : frame >= L4.startFrame && frame < L3.startFrame
      ? -3
      : 0;
  const jackShowToaster = frame < 245;
  const jackToasterPos = {
    x: jackX - 96,
    y: jackBaseY - 238 + idleBob(1) + interpolate(frame, [215, 245], [0, 85], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
    rot: vJack.speaking ? -10 : -4,
  };

  // Timmy: reaches up excitedly showing & clicking the disco toaster!
  const timmyBounce = vTimmy.speaking ? Math.abs(Math.sin(frame * 0.45)) * -9 : idleBob(2, 2.2);
  const timmyToasterArm = frame >= L2.startFrame - 8 ? -68 + Math.sin(frame * 0.28) * 7 : -14;

  // Bobby: folds/steams during Lexi's countdown -> whips DEAD FRONT at camera for Shot 10 & 11!
  const bobbyFrontBreak = frame >= L3.startFrame - 4 && frame < klaxonStart;
  const bobbyBounce = vBobby.speaking ? Math.abs(Math.sin(frame * 0.7)) * -12 : idleBob(0.7, 2.5);
  const bobbyLean = bobbyFrontBreak ? 2 : vBobby.speaking ? 11 : frame >= L4.startFrame ? 6 : 3;
  const bobbyPointDeg = bobbyFrontBreak
    ? -28 + Math.sin(frame * 0.85) * 10
    : frame >= L4.startFrame
    ? 44
    : frame >= 312
    ? -18
    : 58;
  const bobbyFistDeg = bobbyFrontBreak ? -45 + Math.sin(frame * 0.9) * 16 : 14;
  const bobbyEyeX = bobbyFrontBreak ? 0 : frame >= L2.startFrame ? 6 : 4;

  // Lexi: smartwatch raised cleanly in Shot 7, confident hip hand & subtle eye darts otherwise
  const lexiSmartwatch = frame >= L4.startFrame - 8 && frame < 635;
  const lexiLookX = frame >= 625 && frame < L3.startFrame ? 6 : frame >= L3.startFrame ? 7 : 2;
  const lexiTilt = vLexi.speaking ? Math.sin(frame * 0.14) * 3.5 : frame >= L3.startFrame ? 4 : 0;

  const strokeComp = Math.min(1, 1 / Math.sqrt(camScale));
  const endFadeOpacity = interpolate(frame, [META.totalFrames - 13, META.totalFrames - 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('oddball_s01e01/cold_open_master.wav')} />

      {!isTitleCard ? (
        <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#131922'}}>
          <svg
            width={1920}
            height={1080}
            viewBox="0 0 1920 1080"
            style={{position: 'absolute', inset: 0, overflow: 'visible'}}
          >
            <defs>
              <radialGradient id="toasterGlowGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={discoColor} stopOpacity={0.82 * glowIntensity} />
                <stop offset="55%" stopColor={discoColor} stopOpacity={0.30 * glowIntensity} />
                <stop offset="100%" stopColor={discoColor} stopOpacity={0} />
              </radialGradient>
              <radialGradient id="klaxonAlertGrad" cx="50%" cy="15%" r="85%">
                <stop offset="0%" stopColor="#FF2424" stopOpacity={klaxonPulse * 1.15} />
                <stop offset="70%" stopColor="#A60000" stopOpacity={klaxonPulse * 0.45} />
                <stop offset="100%" stopColor="#350000" stopOpacity={0} />
              </radialGradient>
            </defs>

            <g transform={`translate(${camTx}, ${camTy}) scale(${camScale})`}>
              {/* Original 2D Vector Secret Lab Background (no raster photo!) */}
              <ZeroLabBg2D
                frame={frame}
                ventOpenDeg={frame < 55 ? interpolate(frame, [0, 8, 42, 55], [0, -72, -72, 0], {extrapolateRight: 'clamp'}) : 0}
                klaxonActive={klaxonActive}
                klaxonPulse={klaxonPulse}
                dimFactor={Math.min(0.28, bgBlurPx * 0.055)}
              />

              {/* Floor Disco Glow under Timmy & Toaster */}
              {frame >= L2.startFrame && (
                <ellipse
                  cx={timmyX - 55}
                  cy={874}
                  rx={230 + 40 * glowIntensity}
                  ry={44}
                  fill={discoColor}
                  opacity={0.20 * glowIntensity}
                />
              )}

              {/* === CHAR-05: LEXI === */}
              <Lexi2D
                x={lexiX}
                y={lexiBaseY + jumpPop * 0.8}
                scale={1.06}
                facing={1}
                viseme={vLexi.viseme}
                blink={isBlinking(frame, 17)}
                shocked={isKlaxonShock}
                hipHand={!lexiSmartwatch}
                smartwatchCheck={lexiSmartwatch}
                bounceY={idleBob(0.2, 2.2)}
                squashY={frame >= 20 && frame <= 26 ? 0.9 : breath(0.2)}
                headTiltDeg={lexiTilt}
                rightBrowLift={vLexi.speaking || (frame >= 625 && frame < L3.startFrame) ? 5 : 0}
                eyeLookX={lexiLookX}
              />

              {/* === CHAR-02: BOBBY BROWN === */}
              <Bobby2D
                x={bobbyX}
                y={bobbyBaseY + jumpPop}
                scale={1.07}
                facing={1}
                strokeScale={strokeComp}
                viseme={vBobby.viseme}
                blink={isBlinking(frame, 43)}
                shocked={isKlaxonShock}
                bounceY={bobbyBounce}
                squashY={vBobby.speaking ? 0.96 : breath(0.9)}
                torsoLeanDeg={bobbyLean}
                pointArmAngleDeg={bobbyPointDeg}
                fistArmAngleDeg={bobbyFistDeg}
                stringSwingDeg={Math.sin(frame * 0.25) * (vBobby.speaking ? 8 : 2)}
                capJitterDeg={vBobby.speaking ? Math.sin(frame * 0.95) * 4 : 0}
                browPressPx={vBobby.speaking ? 7 : frame >= L4.startFrame ? 6 : 4}
                angerTicksOpacity={vBobby.speaking || (frame >= 405 && frame < L4.startFrame) ? 1 : 0}
                eyeLookX={bobbyEyeX}
              />

              {/* === CHAR-01: JACK MILLER === */}
              <Jack2D
                x={jackX}
                y={jackBaseY + jumpPop * 0.75}
                scale={1.09}
                facing={1}
                strokeScale={strokeComp}
                viseme={vJack.viseme}
                blink={isBlinking(frame, 71)}
                shocked={isKlaxonShock}
                bounceY={idleBob(1.5, 2.4)}
                squashY={breath(1.5)}
                torsoLeanDeg={vJack.speaking ? -3 : 0}
                headTiltDeg={jackTilt}
                rightBrowLiftPx={vJack.speaking ? 9 : frame >= L2.startFrame ? 5 : 3}
                shrugArmDeg={jackShrug}
                shrugElbowDeg={jackElbow}
                rightArmDeg={jackRightArm}
                eyeLookX={frame >= L2.startFrame ? 6 : -2}
              />
              {/* Jack's Towel-Draped Chrome Toaster (held cleanly in his raised left hand until Timmy's swap!) */}
              {jackShowToaster && (
                <ChromeToaster2D
                  x={jackToasterPos.x}
                  y={jackToasterPos.y + jumpPop * 0.75}
                  scale={0.78}
                  rotationDeg={jackToasterPos.rot}
                  towelWrapped
                />
              )}

              {/* === CHAR-03: TIMMY === */}
              <Timmy2D
                x={timmyX}
                y={timmyBaseY + jumpPop * 1.15}
                scale={0.98}
                facing={-1}
                viseme={vTimmy.viseme}
                blink={isBlinking(frame, 91)}
                shocked={isKlaxonShock}
                happy={frame >= L2.startFrame && !isKlaxonShock}
                bounceY={timmyBounce}
                squashY={breath(2.3)}
                torsoLeanDeg={vTimmy.speaking ? -5 : 0}
                leftArmDeg={10}
                rightArmDeg={timmyToasterArm}
                headTiltDeg={vTimmy.speaking ? 5 : 0}
                eyeLookX={-3}
              />

              {/* Mr. Zero's Glowing Disco Toaster held by Timmy (with disco strobe & lever click!) */}
              <g transform={`translate(${timmyX - 108}, ${timmyBaseY - 210 + timmyBounce + jumpPop * 1.15})`}>
                {frame >= L2.startFrame - 6 && (
                  <circle cx={0} cy={-8} r={175 * glowIntensity} fill="url(#toasterGlowGrad)" />
                )}
                <ChromeToaster2D
                  x={0}
                  y={0}
                  scale={0.90}
                  rotationDeg={vTimmy.speaking ? Math.sin(frame * 0.25) * 6 : -4}
                  glowing={frame >= L2.startFrame - 6}
                  glowColor={discoColor}
                  leverDown={leverDown}
                  glowPulse={glowIntensity}
                />
                {/* Comic Sparkles around Disco Toaster */}
                {leverDown && [0, 1, 2].map((idx) => {
                  const ang = (frame * 0.14 + idx * 2.1);
                  const rx = Math.cos(ang) * 68;
                  const ry = Math.sin(ang) * 48 - 10;
                  return (
                    <polygon
                      key={idx}
                      points="0,-9 2.5,-2.5 9,0 2.5,2.5 0,9 -2.5,2.5 -9,0 -2.5,-2.5"
                      fill={discoColor}
                      stroke="#111111"
                      strokeWidth={1.6}
                      transform={`translate(${rx}, ${ry}) scale(${0.75 + 0.35 * Math.sin(frame * 0.4 + idx)})`}
                    />
                  );
                })}
              </g>
            </g>

            {/* Emergency Klaxon Red Wash */}
            {klaxonActive && (
              <>
                <rect x={0} y={0} width={1920} height={1080} fill="url(#klaxonAlertGrad)" />
                <circle
                  cx={960}
                  cy={44}
                  r={22}
                  fill="#FF2A2A"
                  stroke="#111111"
                  strokeWidth={5}
                  opacity={0.55 + 0.45 * Math.sin(frame * 0.65)}
                />
              </>
            )}
          </svg>
        </AbsoluteFill>
      ) : (
        /* === MAIN SHOW TITLE STING CARD (zero ghosting, larger badge, cast idle bounce, 0.4s fade out!) === */
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at 50% 45%, #1A3A6E 0%, #0E182B 68%, #070B14 100%)',
          }}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {Array.from({length: 16}).map((_, i) => {
              const angle = i * 22.5 + (frame - titleStart) * 0.28;
              const palette = ['#0077E6', '#FF6B00', '#1FA84F', '#6E1FA8', '#E62E2D'];
              return (
                <polygon
                  key={i}
                  points="960,540 840,-200 1080,-200"
                  fill={palette[i % palette.length]}
                  opacity={0.14}
                  transform={`rotate(${angle}, 960, 540)`}
                />
              );
            })}

            {/* Cast Lineup with gentle alive bounce */}
            <g opacity={interpolate(frame - titleStart, [4, 14], [0, 1], {extrapolateRight: 'clamp'})}>
              <Timmy2D x={470} y={965} scale={0.76} facing={1} viseme="closed" happy blink={isBlinking(frame, 5)} bounceY={idleBob(0.4, 2.5)} leftArmDeg={10} rightArmDeg={-10} />
              <Lexi2D x={700} y={965} scale={0.82} facing={1} viseme="closed" blink={isBlinking(frame, 25)} hipHand bounceY={idleBob(1.2, 2)} />
              <Jack2D x={960} y={970} scale={0.85} facing={1} viseme="closed" blink={isBlinking(frame, 48)} bounceY={idleBob(2.0, 2.2)} shrugArmDeg={12} shrugElbowDeg={-18} rightBrowLiftPx={5} />
              <Bobby2D x={1220} y={965} scale={0.83} facing={-1} viseme="closed" blink={isBlinking(frame, 68)} bounceY={idleBob(2.8, 2.6)} pointArmAngleDeg={-22} />
              <g transform={`translate(1445, ${875 + idleBob(3.2, 3)})`}>
                <defs>
                  <radialGradient id="titleToasterGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#00E5FF" stopOpacity={0.72} />
                    <stop offset="100%" stopColor="#00E5FF" stopOpacity={0} />
                  </radialGradient>
                </defs>
                <circle cx={0} cy={-8} r={105} fill="url(#titleToasterGlow)" />
                <ChromeToaster2D x={0} y={0} scale={0.95} glowing leverDown glowPulse={0.8 + 0.2 * Math.sin(frame * 0.25)} />
              </g>
            </g>

            {/* Title Plaque + Synchronized Episode Badge (NO separate opacity/ghosting!) */}
            {(() => {
              const tLocal = frame - titleStart;
              const slam = spring({
                frame: Math.max(0, tLocal - 36),
                fps,
                config: {damping: 10, stiffness: 220},
              });
              const titleScale = interpolate(slam, [0, 1], [0.22, 1.0]);

              const badgePop = spring({
                frame: Math.max(0, tLocal - 44),
                fps,
                config: {damping: 12, stiffness: 200},
              });
              const badgeScale = tLocal < 44 ? 0 : interpolate(badgePop, [0, 1], [0.5, 1.0]);
              const badgeOpacity = tLocal < 44 ? 0 : 1;

              return (
                <>
                  <g transform={`translate(960, 290) scale(${titleScale})`}>
                    <rect x={-600} y={-140} width={1200} height={225} rx={28} fill="#111111" transform="translate(14, 16)" />
                    <rect x={-600} y={-140} width={1200} height={225} rx={28} fill="#FFD60A" stroke="#111111" strokeWidth={10} />
                    <text
                      x={0}
                      y={18}
                      textAnchor="middle"
                      fill="#111111"
                      fontFamily="Impact, Arial Black, sans-serif"
                      fontSize={132}
                      letterSpacing={5}
                    >
                      ODDBALL AVENUE
                    </text>
                  </g>

                  {badgeOpacity > 0 && (
                    <g transform={`translate(960, 442) scale(${badgeScale})`}>
                      <rect x={-440} y={-44} width={880} height={86} rx={22} fill="#111111" transform="translate(8, 10)" />
                      <rect x={-440} y={-44} width={880} height={86} rx={22} fill="#0077E6" stroke="#111111" strokeWidth={7} />
                      <text
                        x={0}
                        y={13}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontFamily="Arial Black, sans-serif"
                        fontSize={42}
                        letterSpacing={3}
                      >
                        S01E01 • THE TOASTER HEIST
                      </text>
                    </g>
                  )}
                </>
              );
            })()}
          </svg>
        </AbsoluteFill>
      )}

      {/* Smooth 0.4s End Fade-Out */}
      {endFadeOpacity > 0 && (
        <AbsoluteFill style={{backgroundColor: '#000000', opacity: endFadeOpacity}} />
      )}
    </AbsoluteFill>
  );
};
