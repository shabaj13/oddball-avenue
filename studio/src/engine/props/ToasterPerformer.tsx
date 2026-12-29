/**
 * Oddball Avenue — Smart Toaster Prop Performer System
 *
 * Treats hero props as cartoon comedy performers with:
 *   - Animated LCD faces & status messages (`idle`, `fee`, `angry`, `expired`, `overheat`, `dead`)
 *   - Blinking indicator LEDs synced to emotional state
 *   - Physical button press dip feedback (`BagelBtn` glow pulse)
 *   - Progressive rattle, hop & rejection tilt physics
 *   - Escalating cartoon smoke emission
 */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CartoonSmokePlume, ScreenAlertPulse} from '../fx/VfxLayer';

export type ToasterMood = 'idle' | 'fee' | 'angry' | 'expired' | 'overheat' | 'dead';

const _lcdCache = new Map<string, THREE.CanvasTexture>();

function makeToasterLcd(mood: ToasterMood, blinkPhase: number): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const key = `toaster_lcd_${mood}_${blinkPhase}`;
  const hit = _lcdCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.lineCap = 'round';
  g.lineJoin = 'round';

  const isAlert = mood === 'expired' || mood === 'angry' || mood === 'overheat';
  g.fillStyle = mood === 'dead' ? '#121318' : isAlert ? '#22060A' : '#071F19';
  g.fillRect(0, 0, 512, 256);
  const borderCol = mood === 'dead' ? '#475569' : isAlert ? (blinkPhase ? '#FF3B4D' : '#FFD60A') : '#34D399';
  g.strokeStyle = borderCol;
  g.lineWidth = 12;
  g.strokeRect(10, 10, 492, 236);

  // Subtle CRT scanlines
  g.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 0; y < 256; y += 8) g.fillRect(0, y, 512, 2);

  g.textAlign = 'center';
  if (mood === 'fee' || mood === 'idle') {
    // Expressive smug robo-eyes above price line!
    const eyeCol = '#34D399';
    g.fillStyle = eyeCol;
    if (blinkPhase === 1) {
      g.fillRect(156, 56, 52, 8);
      g.fillRect(304, 56, 52, 8);
    } else {
      g.beginPath(); g.arc(182, 58, 16, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(330, 58, 16, 0, Math.PI * 2); g.fill();
      // Smug tiny grin
      g.strokeStyle = eyeCol; g.lineWidth = 6;
      g.beginPath(); g.moveTo(232, 66); g.quadraticCurveTo(256, 78, 280, 58); g.stroke();
    }
    g.fillStyle = '#34D399'; g.font = 'bold 34px monospace';
    g.fillText('SMART TOAST PRO', 256, 126);
    g.fillStyle = '#FDE047'; g.font = 'bold 48px monospace';
    g.fillText('FEE: $4.99', 256, 182);
    g.fillStyle = '#E2E8F0'; g.font = 'bold 24px monospace';
    g.fillText('BURN TIER: ACTIVE', 256, 224);
  } else if (mood === 'expired' || mood === 'angry') {
    // Angry slanted LED eyes + EXPIRED warning!
    g.strokeStyle = '#FF3B4D'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(150, 36); g.lineTo(205, 52); g.stroke();
    g.beginPath(); g.moveTo(362, 36); g.lineTo(307, 52); g.stroke();
    g.fillStyle = blinkPhase ? '#FF3B4D' : '#FFD60A'; g.font = 'bold 42px monospace';
    g.fillText('SUBSCRIPTION', 256, 108);
    g.fillStyle = '#FFD60A'; g.font = 'bold 54px monospace';
    g.fillText('EXPIRED!!', 256, 166);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 28px monospace';
    g.fillText('REJECTING CRUMBS', 256, 218);
  } else if (mood === 'overheat') {
    g.fillStyle = '#FF6B6B'; g.font = 'bold 46px monospace';
    g.fillText('OVERHEAT 999°F', 256, 98);
    // Progress danger bar
    g.fillStyle = '#3F1218'; g.fillRect(64, 130, 384, 34);
    g.fillStyle = blinkPhase ? '#FF3B4D' : '#FF9F1C';
    g.fillRect(68, 134, 376, 26);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 28px monospace';
    g.fillText('PAY $9.99 TO COOL', 256, 212);
  } else {
    // Dead X-eyes screen
    g.strokeStyle = '#94A3B8'; g.lineWidth = 10;
    for (const cx of [186, 326]) {
      g.beginPath(); g.moveTo(cx - 24, 62); g.lineTo(cx + 24, 110); g.stroke();
      g.beginPath(); g.moveTo(cx + 24, 62); g.lineTo(cx - 24, 110); g.stroke();
    }
    g.fillStyle = '#94A3B8'; g.font = 'bold 36px monospace';
    g.fillText('OUT OF CRUMBS', 256, 184);
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  _lcdCache.set(key, t);
  return t;
}

export const ToasterPerformer: React.FC<{
  pos: [number, number, number];
  t: number;
  mood: ToasterMood;
  /** Optional model element (passes GlbAsset from scene to avoid circular loader deps) */
  model: React.ReactNode;
  /** Time of Bagel button highlight press (optional) */
  bagelCueT?: number;
  /** Rattle intensity 0..1 */
  rattle?: number;
  /** Smoke intensity 0..1 */
  smokeLevel?: number;
}> = ({pos, t, mood, model, bagelCueT, rattle = 0, smokeLevel = 0}) => {
  const isAlert = mood === 'expired' || mood === 'angry' || mood === 'overheat';
  const blinkPhase = isAlert ? (Math.floor(t * 4.5) % 2) : (Math.sin(t * 1.4) > 0.94 ? 1 : 0);
  const lcdTex = useMemo(() => makeToasterLcd(mood, blinkPhase), [mood, blinkPhase]);

  const shakeX = rattle * Math.sin(t * 62) * 0.015;
  const shakeZ = rattle * Math.cos(t * 49) * 0.008;
  const tiltZ = rattle * Math.sin(t * 31) * 0.045;
  const hopY = rattle > 0.65 ? Math.abs(Math.sin(t * 14)) * 0.018 * rattle : 0;

  const bagelActive = bagelCueT !== undefined && t >= bagelCueT && t < bagelCueT + 1.8;

  return (
    <group position={[pos[0] + shakeX, pos[1] + hopY, pos[2] + shakeZ]} rotation={[0, 0, tiltZ]}>
      {model}
      {lcdTex && (
        <mesh position={[0, 0.202, 0.171]}>
          <planeGeometry args={[0.365, 0.185]} />
          <meshBasicMaterial map={lcdTex} />
        </mesh>
      )}
      <ScreenAlertPulse pos={[0, 0.202, 0.182]} t={t} active={isAlert} color="#FF3B4D" size={[0.56, 0.34]} rate={14} />
      <ScreenAlertPulse pos={[-0.08, 0.072, 0.178]} t={t} active={bagelActive} color="#F59E0B" size={[0.18, 0.18]} rate={10} />
      {/* Status LED synced to mood */}
      <mesh position={[0.176, 0.314, 0.156]}>
        <sphereGeometry args={[0.016, 12, 10]} />
        <meshBasicMaterial color={isAlert ? (blinkPhase ? '#FF2A2A' : '#FFD60A') : '#34D399'} />
      </mesh>
      {/* Dynamic practical screen glow */}
      <pointLight
        position={[0, 0.22, 0.34]}
        color={isAlert ? '#FF3B4D' : '#34D399'}
        intensity={isAlert ? 0.90 + blinkPhase * 0.28 : 0.48}
        distance={1.6}
        decay={2.0}
      />
      {smokeLevel > 0.05 && (
        <CartoonSmokePlume
          origin={[0, 0.36, 0.0]}
          t={t}
          count={Math.max(8, Math.round(14 * smokeLevel))}
          height={0.62 + smokeLevel * 0.45}
          spread={0.18 + smokeLevel * 0.16}
          baseScale={0.14 + smokeLevel * 0.12}
          speed={0.55 + smokeLevel * 0.35}
          tintHot="#E5DFD5"
          tintCool="#5C6375"
          opacity={Math.min(0.86, 0.45 + smokeLevel * 0.42)}
        />
      )}
    </group>
  );
};
