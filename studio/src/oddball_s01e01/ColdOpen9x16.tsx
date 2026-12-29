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
  ZeroLabBgVertical2D,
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
export const SHORT01_TOTAL_FRAMES = META.totalFrames;

const LINE_MAP: Record<string, LineMeta> = Object.fromEntries(
  META.lines.map((l) => [l.id, l]),
);

function getLineViseme(line: LineMeta | undefined, frame: number): {viseme: Viseme; speaking: boolean} {
  if (!line || frame < line.startFrame || frame > line.endFrame) {
    return {viseme: 'closed', speaking: false};
  }
  const idx = Math.min(line.visemes30fps.length - 1, Math.max(0, frame - line.startFrame));
  return {viseme: (line.visemes30fps[idx] ?? 'closed') as Viseme, speaking: true};
}

function isBlinking(frame: number, offset: number, period = 92): boolean {
  const m = (frame + offset) % period;
  return m >= 0 && m <= 3;
}

/**
 * Native 9:16 Portrait YouTube Short (1080x1920, 30 fps) — Word-Synced VO + Unbroken Prop Continuity:
 * - f0..235: ONLY Jack's towel-wrapped breakfast toaster exists (zero premature duplicate toaster!)
 * - f236 ("it's a trade!")..310: Timmy pulls out Mr. Zero's chrome toaster while Jack sets towel toaster on left console
 * - f412 ("does this cool disco thing!")..468: Timmy clicks lever down -> disco strobes illuminate Bobby & Jack!
 * - f469..540: Lexi smartwatch CU ("Jack, stop improvising.")
 * - f541..598: Lexi points directly at the open Ceiling Vent + blinking Keypad ("There's a vent, a keypad...")
 * - f599..699: Lexi holds smartwatch beside fuming Bobby ("...four seconds before Bobby yells at the camera.")
 * - f700..751: Bobby turns toward camera ("Why are we whispering?!")
 * - f752..826: Bobby points at glowing toaster visible in foreground right ("It's glowing, Jack! IT'S GLOWING!")
 * - f827..858: Bobby ECU straight into phone lens ("AND I AM NOT YELLING AT—")
 * - f856..899: Klaxon Red Alert 4-cast jump shock!
 * - f900..1034: Timmy steady glow CU ("Oh! Good news! It stopped beeping.")
 * - f1035..1106: Toaster OVERCHARGES with cyan surge & lightning ("Bad news... it's really glowing.")
 * - f1107..1242: Vertical ODDBALL AVENUE Title Card + 0.4s fade-out
 */
export const ColdOpen9x16: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const klaxonStart = META.beats.klaxonStartFrame; // 856
  const titleStart = META.beats.titleStartFrame;   // 1107

  const L1 = LINE_MAP.co_01_jack;  // 42..196
  const L2 = LINE_MAP.co_02_timmy; // 206..457 ("trade"=243, "Look"=282, "does this cool disco thing"=412..457)
  const L4 = LINE_MAP.co_04_lexi;  // 469..693 ("vent"=554, "keypad"=572, "four seconds"=621)
  const L3 = LINE_MAP.co_03_bobby; // 704..823 ("whispering"=716, "It's glowing"=752..823)
  const L5 = LINE_MAP.co_05_bobby; // 827..859 ("AND I AM NOT YELLING AT—")
  const L6 = LINE_MAP.co_06_timmy; // 900..1100 ("stopped beeping"=986..1000, "Bad news"=1037..1100)

  const vJack = getLineViseme(L1, frame);
  const vTimmy2 = getLineViseme(L2, frame);
  const vTimmy6 = getLineViseme(L6, frame);
  const vTimmy = vTimmy2.speaking ? vTimmy2 : vTimmy6;
  const vBobby3 = getLineViseme(L3, frame);
  const vBobby5 = getLineViseme(L5, frame);
  const vBobby = vBobby3.speaking ? vBobby3 : vBobby5;
  const vLexi = getLineViseme(L4, frame);

  const isTitleCard = frame >= titleStart;

  const breath = (phase: number, amp = 0.014) => 1 + Math.sin(frame * 0.11 + phase) * amp;
  const idleBob = (phase: number, amp = 2.6) => Math.sin(frame * 0.11 + phase) * amp;

  const isKlaxonShock = frame >= klaxonStart && frame < L6.startFrame - 4;
  const jumpPop = isKlaxonShock
    ? -Math.max(0, Math.sin(((frame - klaxonStart) / 14) * Math.PI)) * 46
    : 0;

  const klaxonActive = frame >= klaxonStart && frame < L6.startFrame + 35;
  const klaxonPulse = klaxonActive
    ? 0.22 + 0.20 * Math.max(0, Math.sin((frame - klaxonStart) * 0.46))
    : 0;

  // Prop Continuity State!
  const jackHoldingTowelToaster = frame < 285;
  const towelToasterOnConsole = frame >= 285; // Rests visibly ON TOP of left lab console (x=335, y=855)!
  const timmyHasNewToaster = frame >= 236;    // Only appears when Timmy says "it's a trade!" (f=236)
  const leverDown = frame >= 412;             // Timmy clicks lever ON "does this cool disco thing!" (f=412)
  const isOvercharging = frame >= 1037;       // Surge begins RIGHT on "Bad news... it's really glowing."

  const glowIntensity = isOvercharging
    ? 1.0 + 0.25 * Math.sin(frame * 0.65)
    : frame >= klaxonStart
    ? 0.72
    : leverDown
    ? 0.65 + 0.30 * Math.sin(frame * 0.48)
    : 0.18;

  const discoColor =
    leverDown && frame < L6.startFrame
      ? ['#00E5FF', '#FF3DF2', '#FFD60A', '#00FF9D'][Math.floor((frame - 412) / 5) % 4]
      : '#00E5FF';

  const timmyBounce = vTimmy.speaking ? Math.abs(Math.sin(frame * 0.45)) * -8 : idleBob(2, 2.2);
  const bobbyBounce = vBobby.speaking ? Math.abs(Math.sin(frame * 0.7)) * -10 : idleBob(0.7, 2.5);
  const bobbyCapJitter = vBobby.speaking ? Math.sin(frame * 0.95) * 4 : 0;

  const endFadeOpacity = interpolate(frame, [META.totalFrames - 13, META.totalFrames - 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderShotStage = () => {
    // 1) SOLO CLOSE-UP: JACK ("...to return a toaster?") — f=130..205
    if (frame >= 130 && frame < L2.startFrame) {
      const p = spring({frame: frame - 130, fps, config: {damping: 15, stiffness: 165}});
      const sc = interpolate(p, [0, 1], [1.75, 1.98]);
      const jy = interpolate(p, [0, 1], [1395, 1455]);
      return (
        <>
          <ZeroLabBgVertical2D frame={frame} camScale={interpolate(p, [0, 1], [1.22, 1.38])} dimFactor={0.28} />
          <Jack2D
            x={560}
            y={jy}
            scale={sc}
            facing={1}
            strokeScale={0.86}
            viseme={vJack.viseme}
            blink={isBlinking(frame, 71)}
            bounceY={idleBob(1.5, 2.5)}
            squashY={breath(1.5)}
            torsoLeanDeg={-3}
            headTiltDeg={-5}
            rightBrowLiftPx={9}
            shrugArmDeg={30}
            shrugElbowDeg={-62}
            rightArmDeg={8}
            eyeLookX={-2}
          />
          <ChromeToaster2D
            x={560 - 96 * sc}
            y={jy - 235 * sc + idleBob(1)}
            scale={0.78 * sc}
            rotationDeg={-10}
            towelWrapped
          />
        </>
      );
    }

    // 2) SYMMETRIC 2-SHOT: JACK & TIMMY TOASTER SWAP ("Well, technically it's a trade! Look—Mr. Zero...") — f=206..365
    if (frame >= L2.startFrame && frame < 365) {
      const p = spring({frame: frame - L2.startFrame, fps, config: {damping: 15, stiffness: 145}});
      const sc = interpolate(p, [0, 1], [1.14, 1.22]);
      const timmyReveal = spring({frame: Math.max(0, frame - 236), fps, config: {damping: 12, stiffness: 180}});
      const toasterLiftY = interpolate(timmyReveal, [0, 1], [65, 0]);
      return (
        <>
          <ZeroLabBgVertical2D frame={frame} camScale={1.12} dimFactor={0.14} />
          {/* Towel toaster rests visibly ON TOP of left console surface once Jack sets it down at f=285 */}
          {towelToasterOnConsole && (
            <ChromeToaster2D x={335} y={865} scale={0.62} rotationDeg={0} towelWrapped />
          )}

          <Jack2D
            x={325}
            y={1248}
            scale={sc}
            facing={1}
            strokeScale={0.88}
            viseme="closed"
            blink={isBlinking(frame, 71)}
            bounceY={idleBob(1.5, 2)}
            squashY={breath(1.5)}
            headTiltDeg={5}
            rightBrowLiftPx={6}
            shrugArmDeg={jackHoldingTowelToaster ? 28 : 16}
            shrugElbowDeg={jackHoldingTowelToaster ? -56 : -24}
            eyeLookX={6}
          />
          {jackHoldingTowelToaster && (
            <ChromeToaster2D
              x={325 - 92 * sc}
              y={1248 - 222 * sc + idleBob(1)}
              scale={0.74 * sc}
              rotationDeg={-6}
              towelWrapped
            />
          )}

          <Timmy2D
            x={755}
            y={1255}
            scale={sc * 0.94}
            facing={-1}
            viseme={vTimmy.viseme}
            blink={isBlinking(frame, 91)}
            happy
            bounceY={timmyBounce}
            squashY={breath(2.3)}
            torsoLeanDeg={-4}
            leftArmDeg={10}
            rightArmDeg={timmyHasNewToaster ? -66 + Math.sin(frame * 0.25) * 5 : 10}
            headTiltDeg={4}
            eyeLookX={-4}
          />
          {timmyHasNewToaster && (
            <g transform={`translate(${755 - 108 * sc}, ${1255 - 205 * sc + timmyBounce + toasterLiftY})`}>
              <ChromeToaster2D
                x={0}
                y={0}
                scale={0.86 * sc * Math.max(0.2, timmyReveal)}
                rotationDeg={-4}
                glowing={false}
                leverDown={false}
              />
            </g>
          )}
        </>
      );
    }

    // 3) HERO CLOSE-UP: TIMMY CLICKS LEVER & DISCO STROBE LIGHTS UP! ("...does this cool disco thing!") — f=365..468
    if (frame >= 365 && frame < L4.startFrame) {
      const p = spring({frame: frame - 365, fps, config: {damping: 14, stiffness: 175}});
      const sc = interpolate(p, [0, 1], [1.75, 1.98]);
      const ty = interpolate(p, [0, 1], [1395, 1455]);
      return (
        <>
          <ZeroLabBgVertical2D frame={frame} camScale={interpolate(p, [0, 1], [1.22, 1.38])} dimFactor={0.28} />
          {/* Ambient disco color wash over the room when lever clicks at f=412! */}
          {leverDown && (
            <rect x={0} y={0} width={1080} height={1920} fill={discoColor} opacity={0.14} />
          )}
          <Timmy2D
            x={675}
            y={ty}
            scale={sc}
            facing={-1}
            viseme={vTimmy.viseme}
            blink={isBlinking(frame, 91)}
            happy
            bounceY={timmyBounce}
            squashY={breath(2.3)}
            torsoLeanDeg={-4}
            leftArmDeg={10}
            rightArmDeg={-68 + Math.sin(frame * 0.3) * 6}
            headTiltDeg={4}
            eyeLookX={-3}
          />
          <g transform={`translate(${675 - 115 * sc}, ${ty - 205 * sc + timmyBounce})`}>
            {leverDown && <circle cx={0} cy={-8} r={220 * glowIntensity} fill="url(#toasterGlowGrad9x16)" />}
            <ChromeToaster2D
              x={0}
              y={0}
              scale={0.96 * sc}
              rotationDeg={Math.sin(frame * 0.25) * 6}
              glowing={leverDown}
              glowColor={discoColor}
              leverDown={leverDown}
              glowPulse={glowIntensity}
            />
            {leverDown && [0, 1, 2, 3].map((idx) => {
              const ang = frame * 0.18 + idx * 1.57;
              const rx = Math.cos(ang) * 95;
              const ry = Math.sin(ang) * 68 - 10;
              return (
                <polygon
                  key={idx}
                  points="0,-11 3,-3 11,0 3,3 0,11 -3,3 -11,0 -3,-3"
                  fill={discoColor}
                  stroke="#111111"
                  strokeWidth={2}
                  transform={`translate(${rx}, ${ry}) scale(${0.8 + 0.35 * Math.sin(frame * 0.4 + idx)})`}
                />
              );
            })}
          </g>
        </>
      );
    }

    // 4) LEXI SMARTWATCH CU ("Jack, stop improvising.") — f=469..541
    if (frame >= L4.startFrame && frame < 542) {
      const p = spring({frame: frame - L4.startFrame, fps, config: {damping: 16, stiffness: 165}});
      const sc = interpolate(p, [0, 1], [1.75, 1.98]);
      const ly = interpolate(p, [0, 1], [1395, 1455]);
      return (
        <>
          <ZeroLabBgVertical2D frame={frame} camScale={interpolate(p, [0, 1], [1.22, 1.38])} dimFactor={0.28} />
          <Lexi2D
            x={540}
            y={ly}
            scale={sc}
            facing={1}
            viseme={vLexi.viseme}
            blink={isBlinking(frame, 17)}
            hipHand={false}
            smartwatchCheck
            bounceY={idleBob(0.2, 2.2)}
            squashY={breath(0.2)}
            headTiltDeg={Math.sin(frame * 0.14) * 3}
            rightBrowLift={5}
            eyeLookX={2}
          />
        </>
      );
    }

    // 5) LEXI SHOWING VENT & KEYPAD ("There's a vent, a keypad,") — f=542..598
    // All 4 stay visible while callout rings spotlight the Vent (top-left) and blinking Keypad (mid-left)!
    if (frame >= 542 && frame < 599) {
      const pulse = 0.55 + 0.45 * Math.sin(frame * 0.5);
      return (
        <>
          <ZeroLabBgVertical2D frame={frame} camScale={1.04} dimFactor={0.04} />
          {towelToasterOnConsole && <ChromeToaster2D x={315} y={880} scale={0.50} towelWrapped />}
          {/* Callout glow rings around the Vent (x=145,y=230) and Keypad (x=169,y=795) as Lexi names them! */}
          {frame >= 550 && frame < 572 && (
            <ellipse cx={145} cy={230} rx={115} ry={78} fill="none" stroke="#FFD60A" strokeWidth={6} opacity={pulse} />
          )}
          {frame >= 570 && (
            <circle cx={169} cy={796} r={52} fill="none" stroke="#00E676" strokeWidth={6} opacity={pulse} />
          )}
          <Lexi2D
            x={215}
            y={1245}
            scale={0.92}
            facing={1}
            viseme={vLexi.viseme}
            blink={isBlinking(frame, 17)}
            hipHand={false}
            smartwatchCheck
            bounceY={idleBob(0.2, 2)}
            squashY={breath(0.2)}
            headTiltDeg={-4}
            rightBrowLift={5}
            eyeLookX={-3}
          />
          <Bobby2D x={445} y={1258} scale={0.90} facing={1} viseme="closed" blink={isBlinking(frame, 43)} eyeLookX={-4} />
          <Jack2D x={685} y={1248} scale={0.92} facing={1} viseme="closed" blink={isBlinking(frame, 71)} eyeLookX={-4} />
          <Timmy2D x={910} y={1260} scale={0.85} facing={-1} viseme="closed" happy blink={isBlinking(frame, 91)} rightArmDeg={-62} eyeLookX={-4} />
          <g transform={`translate(822, ${1080 + idleBob(2, 2)})`}>
            <circle cx={0} cy={-6} r={115} fill="url(#toasterGlowGrad9x16)" />
            <ChromeToaster2D x={0} y={0} scale={0.76} glowing glowColor={discoColor} leverDown glowPulse={glowIntensity} />
          </g>
        </>
      );
    }

    // 6) 2-SHOT: LEXI HOLDING SMARTWATCH & BOBBY WINDING UP ("...four seconds before Bobby yells at the camera.") — f=599..699
    if (frame >= 599 && frame < 700) {
      const p = spring({frame: frame - 599, fps, config: {damping: 15, stiffness: 160}});
      const sc = interpolate(p, [0, 1], [1.18, 1.28]);
      const windup = interpolate(frame, [635, 699], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      return (
        <>
          <ZeroLabBgVertical2D frame={frame} camScale={1.16} dimFactor={0.18} />
          {/* Subtle disco glow on right edge from Timmy's toaster */}
          <rect x={0} y={0} width={1080} height={1920} fill={discoColor} opacity={0.07} />
          <Lexi2D
            x={330}
            y={1255}
            scale={sc}
            facing={1}
            viseme={vLexi.viseme}
            blink={isBlinking(frame, 17)}
            hipHand={false}
            smartwatchCheck // Lexi keeps checking her smartwatch countdown!
            bounceY={idleBob(0.2, 2.2)}
            squashY={breath(0.2)}
            headTiltDeg={-3}
            rightBrowLift={5}
            eyeLookX={6}
          />
          <Bobby2D
            x={735}
            y={1260}
            scale={sc}
            facing={1}
            strokeScale={0.88}
            viseme="closed"
            blink={isBlinking(frame, 43)}
            bounceY={windup * Math.sin(frame * 1.4) * 3}
            squashY={1 - windup * 0.04}
            torsoLeanDeg={4 + windup * 5}
            pointArmAngleDeg={56}
            fistArmAngleDeg={12 - windup * 28}
            browPressPx={6 + windup * 2}
            angerTicksOpacity={windup}
            eyeLookX={windup > 0.5 ? 0 : 3}
          />
        </>
      );
    }

    // 7) BOBBY 4TH-WALL TURN -> TIMMY HOLDING GLOWING TOASTER BESIDE BOBBY -> ECU LENS SLAM! — f=700..858
    if (frame >= 700 && frame < klaxonStart) {
      const isECU = frame >= L5.startFrame;        // 827..858 ("AND I AM NOT YELLING AT—")
      const isPointingGlow = frame >= 752 && !isECU; // 752..826 ("It's glowing, Jack! IT'S GLOWING!")
      const p = spring({frame: frame - 700, fps, config: {damping: 14, stiffness: 185}});
      const sc = isECU ? 2.28 : isPointingGlow ? 1.24 : interpolate(p, [0, 1], [1.75, 1.98]);
      const by = isECU ? 1560 : isPointingGlow ? 1255 : interpolate(p, [0, 1], [1395, 1455]);
      const bx = isPointingGlow ? 335 : 540;
      const shakeX = isECU ? Math.sin(frame * 3.1) * 7 : 0;
      const shakeY = isECU ? Math.cos(frame * 2.7) * 5 : 0;

      return (
        <>
          <ZeroLabBgVertical2D frame={frame} camScale={isECU ? 1.50 : isPointingGlow ? 1.15 : 1.32} dimFactor={isECU ? 0.34 : 0.22} />
          {isPointingGlow && <rect x={0} y={0} width={1080} height={1920} fill={discoColor} opacity={0.14} />}
          <Bobby2D
            x={bx + shakeX}
            y={by + shakeY}
            scale={sc}
            facing={1}
            strokeScale={0.86}
            viseme={vBobby.viseme}
            blink={false}
            bounceY={isECU ? 0 : bobbyBounce}
            squashY={0.96}
            torsoLeanDeg={isPointingGlow ? 8 : 2}
            pointArmAngleDeg={isPointingGlow ? -14 : 54}
            fistArmAngleDeg={-42 + Math.sin(frame * 0.9) * 16}
            stringSwingDeg={Math.sin(frame * 0.25) * 9}
            capJitterDeg={bobbyCapJitter}
            browPressPx={7}
            angerTicksOpacity={1}
            eyeLookX={isPointingGlow ? 5 : 0}
          />
          {/* Timmy physically holds the glowing toaster beside Bobby (zero floating prop!) */}
          {isPointingGlow && (
            <>
              <Timmy2D
                x={775}
                y={1260}
                scale={1.16}
                facing={-1}
                viseme="closed"
                happy
                blink={isBlinking(frame, 91)}
                bounceY={idleBob(2, 2.5)}
                leftArmDeg={10}
                rightArmDeg={-66}
                eyeLookX={-4}
              />
              <g transform={`translate(645, ${1010 + idleBob(2, 2.5)})`}>
                <circle cx={0} cy={-8} r={165 * glowIntensity} fill="url(#toasterGlowGrad9x16)" />
                <ChromeToaster2D
                  x={0}
                  y={0}
                  scale={1.04}
                  rotationDeg={Math.sin(frame * 0.35) * 7}
                  glowing
                  glowColor={discoColor}
                  leverDown
                  glowPulse={glowIntensity}
                />
              </g>
            </>
          )}
        </>
      );
    }

    // 8) TIMMY CU: STEADY GLOW ("Oh! Good news! It stopped beeping.") -> OVERCHARGE SURGE ("Bad news... it's really glowing.") — f=900..1071
    if (frame >= L6.startFrame && frame < 1072) {
      const p = spring({frame: frame - L6.startFrame, fps, config: {damping: 14, stiffness: 175}});
      const sc = interpolate(p, [0, 1], [1.75, 1.98]);
      const ty = interpolate(p, [0, 1], [1395, 1455]);
      const surgeRadius = isOvercharging ? interpolate(frame, [1037, 1072], [220, 420], {extrapolateRight: 'clamp'}) : 195;
      return (
        <>
          <ZeroLabBgVertical2D
            frame={frame}
            camScale={interpolate(p, [0, 1], [1.22, 1.38])}
            klaxonActive={klaxonActive}
            klaxonPulse={klaxonPulse}
            dimFactor={0.28}
          />
          {isOvercharging && <rect x={0} y={0} width={1080} height={1920} fill="#00E5FF" opacity={0.18} />}
          <Timmy2D
            x={675}
            y={ty}
            scale={sc}
            facing={-1}
            viseme={vTimmy.viseme}
            blink={isBlinking(frame, 91)}
            happy={!isOvercharging}
            shocked={false}
            bounceY={timmyBounce}
            squashY={breath(2.3)}
            torsoLeanDeg={-4}
            leftArmDeg={10}
            rightArmDeg={-66 + Math.sin(frame * 0.25) * 5}
            headTiltDeg={isOvercharging ? -5 : 4}
            eyeLookX={-3}
          />
          <g transform={`translate(${675 - 115 * sc}, ${ty - 205 * sc + timmyBounce})`}>
            <circle cx={0} cy={-8} r={surgeRadius} fill="url(#toasterGlowGrad9x16)" />
            <ChromeToaster2D
              x={0}
              y={0}
              scale={0.96 * sc}
              rotationDeg={isOvercharging ? Math.sin(frame * 1.6) * 8 : -4}
              glowing
              glowColor="#00E5FF"
              leverDown
              glowPulse={glowIntensity}
            />
            {isOvercharging && [0, 1, 2, 3, 4].map((idx) => {
              const ang = frame * 0.28 + idx * 1.25;
              const rx = Math.cos(ang) * 125;
              const ry = Math.sin(ang) * 95 - 10;
              return (
                <polygon
                  key={idx}
                  points="0,-14 4,-4 14,0 4,4 0,14 -4,4 -14,0 -4,-4"
                  fill="#FFFFFF"
                  stroke="#00E5FF"
                  strokeWidth={2.5}
                  transform={`translate(${rx}, ${ry}) scale(${0.9 + 0.4 * Math.sin(frame * 0.7 + idx)})`}
                />
              );
            })}
          </g>
        </>
      );
    }

    // 9) WIDE 4-CAST STAGGERED PORTRAIT GROUP (f=0..129, Klaxon Shock 856..899, Final Blinding Surge 1072..1106)
    const lexiDrop = spring({frame: Math.max(0, frame - 5), fps, config: {damping: 12, stiffness: 150}});
    const timmyDrop = spring({frame: Math.max(0, frame - 14), fps, config: {damping: 10, stiffness: 135}});
    const bobbyDrop = spring({frame: Math.max(0, frame - 22), fps, config: {damping: 11, stiffness: 145}});

    const lexiX = frame < 26 ? interpolate(lexiDrop, [0, 1], [140, 175]) : 175;
    const lexiY = frame < 26 ? interpolate(lexiDrop, [0, 1], [290, 1245]) : 1245;

    const bobbyX = frame < 42 ? interpolate(bobbyDrop, [0, 1], [150, 415]) : 415;
    const bobbyY = frame < 42 ? interpolate(bobbyDrop, [0, 1], [285, 1258]) : 1258;

    const jackX = 665;
    const jackY = 1248;

    const timmyX = frame < 36 ? interpolate(timmyDrop, [0, 1], [170, 905]) : 905;
    const timmyY = frame < 36 ? interpolate(timmyDrop, [0, 1], [295, 1265]) : 1265;

    const shakeX = isKlaxonShock && frame < klaxonStart + 16 ? Math.sin(frame * 2.8) * 10 : 0;
    const shakeY = isKlaxonShock && frame < klaxonStart + 16 ? Math.cos(frame * 2.5) * 6 : 0;
    const finalSurge = frame >= 1072;

    return (
      <g transform={`translate(${shakeX}, ${shakeY})`}>
        <ZeroLabBgVertical2D
          frame={frame}
          ventOpenDeg={frame < 55 ? interpolate(frame, [0, 8, 42, 55], [0, -72, -72, 0], {extrapolateRight: 'clamp'}) : 0}
          klaxonActive={klaxonActive}
          klaxonPulse={klaxonPulse}
          dimFactor={finalSurge ? 0.08 : 0}
        />

        {towelToasterOnConsole && (
          <ChromeToaster2D x={295} y={878} scale={0.50} towelWrapped />
        )}

        {timmyHasNewToaster && (
          <ellipse cx={835} cy={1268} rx={165 + 40 * glowIntensity} ry={34} fill={discoColor} opacity={0.28 * glowIntensity} />
        )}

        <Lexi2D
          x={lexiX}
          y={lexiY + jumpPop * 0.8}
          scale={0.89}
          facing={1}
          viseme={vLexi.viseme}
          blink={isBlinking(frame, 17)}
          shocked={isKlaxonShock || finalSurge}
          hipHand
          bounceY={idleBob(0.2, 2)}
          squashY={frame >= 20 && frame <= 26 ? 0.9 : breath(0.2)}
          rightBrowLift={vLexi.speaking ? 5 : 0}
          eyeLookX={finalSurge ? 6 : 2}
        />

        <Bobby2D
          x={bobbyX}
          y={bobbyY + jumpPop}
          scale={0.90}
          facing={1}
          viseme="closed"
          blink={isBlinking(frame, 43)}
          shocked={isKlaxonShock || finalSurge}
          bounceY={idleBob(0.7, 2.2)}
          squashY={breath(0.9)}
          torsoLeanDeg={3}
          pointArmAngleDeg={56}
          fistArmAngleDeg={12}
          browPressPx={5}
          eyeLookX={frame >= L2.startFrame ? 6 : 4}
        />

        <Jack2D
          x={jackX}
          y={jackY + jumpPop * 0.75}
          scale={0.92}
          facing={1}
          viseme={vJack.viseme}
          blink={isBlinking(frame, 71)}
          shocked={isKlaxonShock || finalSurge}
          bounceY={idleBob(1.5, 2.2)}
          squashY={breath(1.5)}
          torsoLeanDeg={vJack.speaking ? -3 : 0}
          headTiltDeg={vJack.speaking ? -4 : 0}
          rightBrowLiftPx={vJack.speaking ? 8 : 4}
          shrugArmDeg={jackHoldingTowelToaster ? 30 : 12}
          shrugElbowDeg={jackHoldingTowelToaster ? -62 : -20}
          rightArmDeg={8}
          eyeLookX={finalSurge ? 6 : -2}
        />
        {jackHoldingTowelToaster && (
          <ChromeToaster2D
            x={jackX - 88}
            y={jackY - 216 + idleBob(1) + jumpPop * 0.75}
            scale={0.68}
            rotationDeg={vJack.speaking ? -10 : -4}
            towelWrapped
          />
        )}

        <Timmy2D
          x={timmyX}
          y={timmyY + jumpPop * 1.15}
          scale={0.84}
          facing={-1}
          viseme={vTimmy.viseme}
          blink={isBlinking(frame, 91)}
          shocked={isKlaxonShock}
          happy={frame >= L2.startFrame && !isKlaxonShock}
          bounceY={timmyBounce}
          squashY={breath(2.3)}
          leftArmDeg={10}
          rightArmDeg={timmyHasNewToaster ? -64 : 10}
          eyeLookX={-3}
        />

        {timmyHasNewToaster && (
          <g transform={`translate(${timmyX - 88}, ${timmyY - 184 + timmyBounce + jumpPop * 1.15})`}>
            <circle cx={0} cy={-8} r={(finalSurge ? 320 : 145) * glowIntensity} fill="url(#toasterGlowGrad9x16)" />
            <ChromeToaster2D
              x={0}
              y={0}
              scale={0.78}
              rotationDeg={-4}
              glowing={leverDown}
              glowColor={discoColor}
              leverDown={leverDown}
              glowPulse={glowIntensity}
            />
          </g>
        )}

        {/* Blinding Cyan Flash Bloom right before Title Card whip (1085..1106) */}
        {frame >= 1085 && (
          <rect
            x={0}
            y={0}
            width={1080}
            height={1920}
            fill="#80F5FF"
            opacity={interpolate(frame, [1085, 1106], [0, 0.75], {extrapolateRight: 'clamp'})}
          />
        )}
      </g>
    );
  };

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('oddball_s01e01/cold_open_master.wav')} />

      {!isTitleCard ? (
        <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#131922'}}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
            <defs>
              <radialGradient id="toasterGlowGrad9x16" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={discoColor} stopOpacity={0.85 * Math.min(1, glowIntensity)} />
                <stop offset="55%" stopColor={discoColor} stopOpacity={0.34 * Math.min(1, glowIntensity)} />
                <stop offset="100%" stopColor={discoColor} stopOpacity={0} />
              </radialGradient>
              <radialGradient id="klaxonAlertGrad9x16" cx="50%" cy="15%" r="85%">
                <stop offset="0%" stopColor="#FF2424" stopOpacity={klaxonPulse * 1.15} />
                <stop offset="70%" stopColor="#A60000" stopOpacity={klaxonPulse * 0.45} />
                <stop offset="100%" stopColor="#350000" stopOpacity={0} />
              </radialGradient>
            </defs>

            {renderShotStage()}

            {klaxonActive && (
              <>
                <rect x={0} y={0} width={1080} height={1920} fill="url(#klaxonAlertGrad9x16)" />
                <circle
                  cx={540}
                  cy={85}
                  r={26}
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
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at 50% 40%, #1A3A6E 0%, #0E182B 68%, #070B14 100%)',
          }}
        >
          <svg width={1080} height={1920} viewBox="0 0 1080 1920">
            {Array.from({length: 16}).map((_, i) => {
              const angle = i * 22.5 + (frame - titleStart) * 0.28;
              const palette = ['#0077E6', '#FF6B00', '#1FA84F', '#6E1FA8', '#E62E2D'];
              return (
                <polygon
                  key={i}
                  points="540,760 400,-500 680,-500"
                  fill={palette[i % palette.length]}
                  opacity={0.14}
                  transform={`rotate(${angle}, 540, 760)`}
                />
              );
            })}

            <g opacity={interpolate(frame - titleStart, [4, 14], [0, 1], {extrapolateRight: 'clamp'})}>
              <Timmy2D x={200} y={1420} scale={0.72} facing={1} viseme="closed" happy blink={isBlinking(frame, 5)} bounceY={idleBob(0.4, 2.5)} leftArmDeg={10} rightArmDeg={-10} />
              <Lexi2D x={385} y={1420} scale={0.77} facing={1} viseme="closed" blink={isBlinking(frame, 25)} hipHand bounceY={idleBob(1.2, 2)} />
              <Jack2D x={590} y={1425} scale={0.80} facing={1} viseme="closed" blink={isBlinking(frame, 48)} bounceY={idleBob(2.0, 2.2)} shrugArmDeg={12} shrugElbowDeg={-18} rightBrowLiftPx={5} />
              <Bobby2D x={815} y={1420} scale={0.78} facing={-1} viseme="closed" blink={isBlinking(frame, 68)} bounceY={idleBob(2.8, 2.6)} pointArmAngleDeg={52} />
              <g transform={`translate(935, ${1265 + idleBob(3.2, 3)})`}>
                <defs>
                  <radialGradient id="titleToasterGlow9x16" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#00E5FF" stopOpacity={0.78} />
                    <stop offset="100%" stopColor="#00E5FF" stopOpacity={0} />
                  </radialGradient>
                </defs>
                <circle cx={0} cy={-8} r={85} fill="url(#titleToasterGlow9x16)" />
                <ChromeToaster2D x={0} y={0} scale={0.80} glowing leverDown glowPulse={0.85 + 0.15 * Math.sin(frame * 0.25)} />
              </g>
            </g>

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

              return (
                <>
                  <g transform={`translate(540, 495) scale(${titleScale})`}>
                    <rect x={-420} y={-145} width={840} height={240} rx={32} fill="#111111" transform="translate(12, 14)" />
                    <rect x={-420} y={-145} width={840} height={240} rx={32} fill="#FFD60A" stroke="#111111" strokeWidth={10} />
                    <text x={0} y={-34} textAnchor="middle" fill="#111111" fontFamily="Impact, Arial Black, sans-serif" fontSize={110} letterSpacing={5}>
                      ODDBALL
                    </text>
                    <text x={0} y={62} textAnchor="middle" fill="#0077E6" stroke="#111111" strokeWidth={4} paintOrder="stroke" fontFamily="Impact, Arial Black, sans-serif" fontSize={100} letterSpacing={6}>
                      AVENUE
                    </text>
                  </g>

                  {tLocal >= 44 && (
                    <g transform={`translate(540, 682) scale(${badgeScale})`}>
                      <rect x={-390} y={-44} width={780} height={88} rx={22} fill="#111111" transform="translate(8, 10)" />
                      <rect x={-390} y={-44} width={780} height={88} rx={22} fill="#E62E2D" stroke="#111111" strokeWidth={7} />
                      <text x={0} y={14} textAnchor="middle" fill="#FFFFFF" fontFamily="Arial Black, sans-serif" fontSize={40} letterSpacing={2.5}>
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

      {endFadeOpacity > 0 && (
        <AbsoluteFill style={{backgroundColor: '#000000', opacity: endFadeOpacity}} />
      )}
    </AbsoluteFill>
  );
};
