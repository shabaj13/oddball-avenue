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
import metaJson from './short02_meta.json';
import {
  Bobby2D,
  ChromeToaster2D,
  CornerDinerBgVertical2D,
  CyanCrumbChip2D,
  DinerBoothTableForeground2D,
  DinerCoffeeMug2D,
  Jack2D,
  Lexi2D,
  MrZero2D,
  RetroVendingMachine2D,
  Richie2D,
  Timmy2D,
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

interface Short02Meta {
  fps: number;
  totalSec: number;
  totalFrames: number;
  beats: {
    outroStartSec: number;
    outroStartFrame: number;
  };
  lines: LineMeta[];
}

const META = metaJson as Short02Meta;
export const SHORT02_TOTAL_FRAMES = META.totalFrames;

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
 * Native 9:16 Portrait YouTube Short #2 ("Two Hours Earlier — Odd Corner Diner"):
 * Connects directly to Short #1 ("The Toaster Heist") using ENV-06 Diner + Richie Rich + Mr. Zero cameo!
 */
export const Short02_Diner9x16: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const outroStart = META.beats.outroStartFrame; // ~1180

  const L1 = LINE_MAP.s2_01_bobby;  // 10..155
  const L2 = LINE_MAP.s2_02_timmy;  // 163..302
  const L3 = LINE_MAP.s2_03_jack;   // 307..398
  const L4 = LINE_MAP.s2_04_timmy;  // 404..543 ("black coat"=436, "glowing crumb chip"=510)
  const L5 = LINE_MAP.s2_05_bobby;  // 555..611
  const L6 = LINE_MAP.s2_06_jack;   // 619..658
  const L7 = LINE_MAP.s2_07_bobby;  // 678..726 ("HE PARKED ACROSS TWO SPACES!!")
  const L8 = LINE_MAP.s2_08_lexi;   // 732..944 ("wired to Pier Zero... loses Wi-Fi")
  const L9 = LINE_MAP.s2_09_richie; // 950..1070 ("NOT THE WI-FI!!")
  const L10 = LINE_MAP.s2_10_jack;  // 1077..1174 ("Alright. Let's go return a toaster...")

  const vBobby = [L1, L5, L7].map((l) => getLineViseme(l, frame)).find((r) => r.speaking) ?? {viseme: 'closed' as Viseme, speaking: false};
  const vTimmy = [L2, L4].map((l) => getLineViseme(l, frame)).find((r) => r.speaking) ?? {viseme: 'closed' as Viseme, speaking: false};
  const vJack = [L3, L6, L10].map((l) => getLineViseme(l, frame)).find((r) => r.speaking) ?? {viseme: 'closed' as Viseme, speaking: false};
  const vLexi = getLineViseme(L8, frame);
  const vRichie = getLineViseme(L9, frame);

  const isOutro = frame >= outroStart;
  const breath = (phase: number, amp = 0.014) => 1 + Math.sin(frame * 0.11 + phase) * amp;
  const idleBob = (phase: number, amp = 2.6) => Math.sin(frame * 0.11 + phase) * amp;

  // Flicker lights right when Timmy shows the glowing crumb chip (f=510..552)
  const flickerDim =
    frame >= 510 && frame <= 552
      ? [0.42, 0.06, 0.48, 0.04, 0.36, 0.08][Math.floor((frame - 510) / 5) % 6]
      : 0;

  const carArrived = frame >= 660;
  const carSlide = interpolate(frame, [660, 678], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const chirpFlash = frame >= 668 && frame <= 678;
  const toasterGlowing = frame >= 475;

  const endFadeOpacity = interpolate(frame, [META.totalFrames - 13, META.totalFrames - 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const renderShotStage = () => {
    // 1) BOBBY SHAKING VENDING MACHINE ("Come on! ... Fall, you tiny foil coward!") — f=0..158
    if (frame < 158) {
      const shaking = (frame >= 8 && frame <= 40) || (frame >= 104 && frame <= 148);
      const vmShakeX = shaking ? Math.sin(frame * 2.7) * 8 : 0;
      const vmShakeDeg = shaking ? Math.sin(frame * 2.3) * 2.2 : 0;
      const push = interpolate(frame, [100, 155], [1.0, 1.12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      return (
        <>
          <CornerDinerBgVertical2D frame={frame} camScale={push} dimFactor={0.04} />
          <RetroVendingMachine2D x={345} y={1255} scale={1.18} shakeX={vmShakeX} shakeDeg={vmShakeDeg} />
          <Bobby2D
            x={705 + (shaking ? Math.sin(frame * 2.7) * 4 : 0)}
            y={1255}
            scale={1.16}
            facing={-1}
            viseme={vBobby.viseme}
            blink={isBlinking(frame, 12)}
            bounceY={vBobby.speaking ? Math.abs(Math.sin(frame * 0.7)) * -9 : 0}
            squashY={breath(0.5)}
            torsoLeanDeg={10}
            pointArmAngleDeg={-12}
            fistArmAngleDeg={-38 + (shaking ? Math.sin(frame * 2.5) * 14 : 0)}
            browPressPx={8}
            angerTicksOpacity={1}
            eyeLookX={4}
          />
        </>
      );
    }

    // 2) TIMMY ENTERS DINER WITH TOASTER ("Hey guys! I got Jack's toaster fixed...") — f=158..304
    if (frame >= 158 && frame < 305) {
      const walkIn = spring({frame: frame - 158, fps, config: {damping: 14, stiffness: 135}});
      const tx = interpolate(walkIn, [0, 1], [980, 865]);
      return (
        <>
          <CornerDinerBgVertical2D frame={frame} camScale={1.04} />
          {/* Jack & Lexi sitting BEHIND the cherry-red diner booth table (legs tucked naturally behind table!) */}
          <Lexi2D x={305} y={1245} scale={0.95} facing={1} viseme="closed" blink={isBlinking(frame, 17)} hipHand={false} smartwatchCheck rightBrowLift={3} eyeLookX={6} />
          <Jack2D x={505} y={1248} scale={0.98} facing={1} viseme="closed" blink={isBlinking(frame, 44)} bounceY={idleBob(1, 1.8)} rightBrowLiftPx={4} eyeLookX={6} />
          <DinerBoothTableForeground2D x={405} y={1145} scale={0.96} />
          <DinerCoffeeMug2D x={495} y={1126} scale={1.05} steamPhase={frame * 0.25} />
          {/* Timmy runs in beside the booth on the open checkered floor */}
          <Timmy2D
            x={tx}
            y={1258}
            scale={0.98}
            facing={-1}
            viseme={vTimmy.viseme}
            blink={isBlinking(frame, 91)}
            happy
            bounceY={Math.abs(Math.sin(frame * 0.45)) * -7}
            squashY={breath(2.1)}
            leftArmDeg={10}
            rightArmDeg={-62}
            eyeLookX={-4}
          />
          <ChromeToaster2D x={tx - 102} y={1048 + Math.abs(Math.sin(frame * 0.45)) * -7} scale={0.82} rotationDeg={-6} towelWrapped />
        </>
      );
    }

    // 3) JACK SOLO CU ("Wait—why did you take my toaster to a sidewalk swap-table?") — f=305..403
    if (frame >= 305 && frame < 404) {
      const p = spring({frame: frame - 305, fps, config: {damping: 15, stiffness: 165}});
      const sc = interpolate(p, [0, 1], [1.75, 1.98]);
      const jy = interpolate(p, [0, 1], [1395, 1455]);
      return (
        <>
          <CornerDinerBgVertical2D frame={frame} camScale={interpolate(p, [0, 1], [1.22, 1.38])} dimFactor={0.24} />
          <Jack2D
            x={540}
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
            shrugArmDeg={28}
            shrugElbowDeg={-58}
            eyeLookX={3}
          />
          <DinerCoffeeMug2D x={540 - 94 * sc} y={jy - 218 * sc + idleBob(1)} scale={0.95 * sc} steamPhase={frame * 0.25} />
        </>
      );
    }

    // 4A) TIMMY + MR. ZERO FLASHBACK THOUGHT BUBBLE ("This polite guy in a black coat...") — f=404..468
    if (frame >= 404 && frame < 469) {
      const pop = spring({frame: Math.max(0, frame - 420), fps, config: {damping: 14, stiffness: 150}});
      return (
        <>
          <CornerDinerBgVertical2D frame={frame} camScale={1.10} dimFactor={0.14} />
          <Timmy2D
            x={320}
            y={1255}
            scale={1.12}
            facing={1}
            viseme={vTimmy.viseme}
            blink={isBlinking(frame, 91)}
            happy
            bounceY={Math.abs(Math.sin(frame * 0.45)) * -7}
            squashY={breath(2.3)}
            leftArmDeg={10}
            rightArmDeg={-58}
            eyeLookX={3}
          />
          <ChromeToaster2D x={435} y={1035} scale={0.84} towelWrapped />
          {/* Comic Flashback Thought Cloud showing Mr. Zero! */}
          <g opacity={pop}>
            <circle cx={465} cy={780} r={18} fill="#FFFFFF" stroke="#111111" strokeWidth={4} />
            <circle cx={525} cy={715} r={28} fill="#FFFFFF" stroke="#111111" strokeWidth={4} />
            <ellipse cx={745} cy={565} rx={240} ry={225} fill="#E6EFF8" stroke="#111111" strokeWidth={6} />
            <MrZero2D x={745} y={740} scale={0.96} facing={-1} viseme="closed" blink={false} handsInPockets rightBrowLift={4} />
          </g>
        </>
      );
    }

    // 4B) TIMMY PULLS OUT GLOWING CYAN CRUMB CHIP + LIGHTS FLICKER! — f=469..552
    if (frame >= 469 && frame < 553) {
      const p = spring({frame: frame - 469, fps, config: {damping: 14, stiffness: 175}});
      const sc = interpolate(p, [0, 1], [1.75, 1.98]);
      const ty = interpolate(p, [0, 1], [1395, 1455]);
      const showChip = frame >= 505;
      return (
        <>
          <CornerDinerBgVertical2D frame={frame} camScale={interpolate(p, [0, 1], [1.22, 1.38])} flickerDim={flickerDim} dimFactor={0.22} />
          <Timmy2D
            x={645}
            y={ty}
            scale={sc}
            facing={-1}
            viseme={vTimmy.viseme}
            blink={isBlinking(frame, 91)}
            happy
            bounceY={Math.abs(Math.sin(frame * 0.45)) * -7}
            squashY={breath(2.3)}
            leftArmDeg={10}
            rightArmDeg={-66}
            eyeLookX={-3}
          />
          <ChromeToaster2D x={645 - 115 * sc} y={ty - 205 * sc} scale={0.92 * sc} glowing glowPulse={0.85} />
          {showChip && (
            <CyanCrumbChip2D x={645 - 115 * sc} y={ty - 270 * sc + Math.sin(frame * 0.4) * 5} scale={1.15 * sc} glowPulse={1} />
          )}
        </>
      );
    }

    // 5) BOBBY FURIOUS OVER HUMMING TOASTER ("WHY IS YOUR TOASTER HUMMING IN D-MINOR?!") — f=553..616
    if (frame >= 553 && frame < 617) {
      return (
        <>
          <CornerDinerBgVertical2D frame={frame} camScale={1.12} dimFactor={0.14} />
          <Bobby2D
            x={335}
            y={1255}
            scale={1.18}
            facing={1}
            viseme={vBobby.viseme}
            blink={false}
            bounceY={Math.abs(Math.sin(frame * 0.7)) * -9}
            squashY={0.96}
            torsoLeanDeg={11}
            pointArmAngleDeg={-8}
            fistArmAngleDeg={-42}
            capJitterDeg={Math.sin(frame * 0.9) * 4}
            browPressPx={8}
            angerTicksOpacity={1}
            eyeLookX={6}
          />
          <Timmy2D x={765} y={1260} scale={1.08} facing={-1} viseme="closed" happy blink={isBlinking(frame, 91)} leftArmDeg={10} rightArmDeg={-64} eyeLookX={-4} />
          <ChromeToaster2D x={645} y={1040} scale={0.95} glowing glowPulse={0.9} />
          {/* D-minor musical notes rising off toaster! */}
          {['♪', '♫', '♪'].map((note, idx) => (
            <text
              key={idx}
              x={615 + idx * 35}
              y={970 - ((frame * 3 + idx * 24) % 75)}
              fill="#00E5FF"
              stroke="#111111"
              strokeWidth={1.8}
              fontFamily="Arial Black, sans-serif"
              fontSize={38}
            >
              {note}
            </text>
          ))}
        </>
      );
    }

    // 6) JACK DEADPAN COFFEE CU ("Yeah, that tracks.") — f=617..659
    if (frame >= 617 && frame < 660) {
      return (
        <>
          <CornerDinerBgVertical2D frame={frame} camScale={1.36} dimFactor={0.24} />
          <Jack2D
            x={540}
            y={1460}
            scale={1.98}
            facing={1}
            strokeScale={0.86}
            viseme={vJack.viseme}
            blink={frame >= 624 && frame <= 628}
            bounceY={idleBob(1, 2)}
            squashY={breath(1.5)}
            headTiltDeg={4}
            rightBrowLiftPx={10}
            shrugArmDeg={26}
            shrugElbowDeg={-54}
            eyeLookX={0}
          />
          <DinerCoffeeMug2D x={540 - 94 * 1.98} y={1460 - 218 * 1.98 + idleBob(1)} scale={0.95 * 1.98} steamPhase={frame * 0.25} />
        </>
      );
    }

    // 7) CAR PULL-UP + BOBBY POINTING AT WINDOW ("HE PARKED ACROSS TWO SPACES!!") — f=660..731
    if (frame >= 660 && frame < 732) {
      return (
        <>
          <CornerDinerBgVertical2D
            frame={frame}
            camScale={1.04}
            showCrookedCar={carArrived}
            carSlideProgress={carSlide}
            chirpFlash={chirpFlash}
          />
          <Bobby2D
            x={305}
            y={1255}
            scale={1.05}
            facing={1}
            viseme={vBobby.viseme}
            blink={false}
            bounceY={vBobby.speaking ? Math.abs(Math.sin(frame * 0.75)) * -10 : 0}
            torsoLeanDeg={10}
            pointArmAngleDeg={-44} // Points cleanly UP-RIGHT directly toward the crooked purple car outside window!
            fistArmAngleDeg={-30}
            browPressPx={8}
            angerTicksOpacity={1}
            eyeLookX={6}
          />
          <Jack2D x={645} y={1250} scale={1.02} facing={1} viseme="closed" blink={isBlinking(frame, 71)} eyeLookX={-2} />
          <Timmy2D x={895} y={1260} scale={0.94} facing={-1} viseme="closed" happy blink={isBlinking(frame, 91)} rightArmDeg={-62} />
          <ChromeToaster2D x={795} y={1075} scale={0.78} glowing glowPulse={0.85} />
        </>
      );
    }

    // 8) LEXI BLUEPRINT WARNING ("Forget his parking. That toaster's wired to Pier Zero...") — f=732..948
    if (frame >= 732 && frame < 949) {
      const isCU = frame >= 785;
      const p = spring({frame: Math.max(0, frame - 785), fps, config: {damping: 16, stiffness: 165}});
      const sc = isCU ? interpolate(p, [0, 1], [1.75, 1.98]) : 1.18;
      const ly = isCU ? interpolate(p, [0, 1], [1395, 1455]) : 1255;
      return (
        <>
          {/* Hide street car behind solo Lexi head in CU so hair silhouette stays clean! */}
          <CornerDinerBgVertical2D frame={frame} camScale={isCU ? 1.32 : 1.10} showCrookedCar={!isCU} dimFactor={isCU ? 0.25 : 0.14} />
          <Lexi2D
            x={isCU ? 540 : 340}
            y={ly}
            scale={sc}
            facing={1}
            viseme={vLexi.viseme}
            blink={isBlinking(frame, 17)}
            hipHand={false}
            smartwatchCheck
            bounceY={idleBob(0.2, 2.2)}
            squashY={breath(0.2)}
            rightBrowLift={5}
            eyeLookX={2}
          />
          {!isCU && (
            <Bobby2D x={745} y={1260} scale={1.16} facing={1} viseme="closed" blink={isBlinking(frame, 43)} torsoLeanDeg={4} eyeLookX={-5} />
          )}
          {frame >= 890 && (
            <g transform="translate(835, 760)">
              <circle cx={0} cy={0} r={75} fill="#111824" stroke="#FF3030" strokeWidth={6} />
              <text x={0} y={-8} textAnchor="middle" fill="#FF3030" fontFamily="Arial Black, sans-serif" fontSize={26}>NO</text>
              <text x={0} y={24} textAnchor="middle" fill="#FFFFFF" fontFamily="Arial Black, sans-serif" fontSize={26}>WI-FI!</text>
            </g>
          )}
        </>
      );
    }

    // 9) RICHIE RICH SUNGLASSES FLIP SHOCK CU ("NOT THE WI-FI!! Do you even know...") — f=949..1076
    if (frame >= 949 && frame < 1077) {
      const p = spring({frame: frame - 949, fps, config: {damping: 13, stiffness: 185}});
      const sc = interpolate(p, [0, 1], [1.75, 2.02]);
      const ry = interpolate(p, [0, 1], [1395, 1465]);
      const isShocked = frame < 995;
      return (
        <>
          <CornerDinerBgVertical2D frame={frame} camScale={1.36} showCrookedCar={false} dimFactor={0.26} />
          <Richie2D
            x={540}
            y={ry}
            scale={sc}
            facing={1}
            viseme={vRichie.viseme}
            shocked={isShocked}
            bounceY={vRichie.speaking ? Math.abs(Math.sin(frame * 0.65)) * -7 : 0}
            squashY={breath(1.1)}
            headTiltDeg={isShocked ? -4 : 3}
          />
        </>
      );
    }

    // 10) CLOSING PAYOFF ("Alright. Let's go return a toaster before Richie cries.") — f=1077..1179
    return (
      <>
        <CornerDinerBgVertical2D frame={frame} camScale={1.0} showCrookedCar />
        <Lexi2D x={145} y={1245} scale={0.84} facing={1} viseme="closed" blink={isBlinking(frame, 17)} hipHand eyeLookX={4} />
        <Bobby2D x={335} y={1252} scale={0.85} facing={1} viseme="closed" blink={isBlinking(frame, 43)} eyeLookX={4} />
        <Jack2D x={535} y={1245} scale={0.88} facing={1} viseme={vJack.viseme} blink={isBlinking(frame, 71)} shrugArmDeg={22} shrugElbowDeg={-45} eyeLookX={4} />
        <Timmy2D x={720} y={1258} scale={0.80} facing={-1} viseme="closed" happy blink={isBlinking(frame, 91)} rightArmDeg={-62} />
        <ChromeToaster2D x={625} y={1085} scale={0.68} glowing glowPulse={0.85} />
        <Richie2D x={925} y={1255} scale={0.87} facing={-1} viseme="closed" shocked={false} headTiltDeg={-4} />
      </>
    );
  };

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('oddball_s01e01/short02_master.wav')} />

      {!isOutro ? (
        <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#2A2F3A'}}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
            {renderShotStage()}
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
              const angle = i * 22.5 + (frame - outroStart) * 0.35;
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

            <g opacity={interpolate(frame - outroStart, [2, 12], [0, 1], {extrapolateRight: 'clamp'})}>
              <Timmy2D x={175} y={1420} scale={0.68} facing={1} viseme="closed" happy blink={false} />
              <Lexi2D x={350} y={1420} scale={0.73} facing={1} viseme="closed" blink={false} hipHand />
              <Jack2D x={540} y={1425} scale={0.76} facing={1} viseme="closed" blink={false} shrugArmDeg={12} shrugElbowDeg={-18} />
              <Bobby2D x={735} y={1420} scale={0.74} facing={-1} viseme="closed" blink={false} pointArmAngleDeg={52} />
              <Richie2D x={915} y={1425} scale={0.75} facing={-1} viseme="closed" />
            </g>

            {(() => {
              const tLocal = frame - outroStart;
              const slam = spring({frame: Math.max(0, tLocal - 10), fps, config: {damping: 10, stiffness: 220}});
              const titleScale = interpolate(slam, [0, 1], [0.25, 1.0]);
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
                  {tLocal >= 16 && (
                    <g transform="translate(540, 682)">
                      <rect x={-405} y={-44} width={810} height={88} rx={22} fill="#111111" transform="translate(8, 10)" />
                      <rect x={-405} y={-44} width={810} height={88} rx={22} fill="#6A28C6" stroke="#111111" strokeWidth={7} />
                      <text x={0} y={14} textAnchor="middle" fill="#FFFFFF" fontFamily="Arial Black, sans-serif" fontSize={36} letterSpacing={2}>
                        WATCH PART 1 • THE TOASTER HEIST!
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
