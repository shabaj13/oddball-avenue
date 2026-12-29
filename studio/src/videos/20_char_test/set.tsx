import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Cast3D} from '../../engine/chars/Cast3D';
import {GESTURES, type GestureName, type PerfExpr} from '../../engine/chars/performance';
import type {CastWho} from '../../engine/chars/profiles';

export const AUDIO = {
  voice: '',
  bed: '',
  amb: '',
  duck: 0,
  room: 0,
};

function makeReceiptTex(): THREE.CanvasTexture | undefined {
  if (typeof document === 'undefined') return undefined;
  const c = document.createElement('canvas'); c.width = 256; c.height = 420;
  const g = c.getContext('2d')!;
  g.fillStyle = '#FCFBF4'; g.fillRect(0, 0, 256, 420);
  g.strokeStyle = '#1D1D22'; g.lineWidth = 4; g.strokeRect(8, 8, 240, 404);
  g.fillStyle = '#18181D'; g.font = 'bold 28px monospace'; g.textAlign = 'center';
  g.fillText('TOAST RECEIPT', 128, 64);
  g.fillStyle = '#D61F26'; g.font = 'bold 34px monospace';
  g.fillText('$17.98', 128, 220);
  g.fillStyle = '#0D7A52'; g.font = 'bold 22px monospace';
  g.fillText('TAX-DEDUCTIBLE!', 128, 320);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function makePhoneTex(): THREE.CanvasTexture | undefined {
  if (typeof document === 'undefined') return undefined;
  const c = document.createElement('canvas'); c.width = 256; c.height = 420;
  const g = c.getContext('2d')!;
  g.fillStyle = '#140812'; g.fillRect(0, 0, 256, 420);
  g.strokeStyle = '#FF3B4D'; g.lineWidth = 10; g.strokeRect(10, 10, 236, 400);
  g.fillStyle = '#FF4D58'; g.font = 'bold 38px monospace'; g.textAlign = 'center';
  g.fillText('ALERT!', 128, 120);
  g.fillStyle = '#FFD60A'; g.font = 'bold 30px monospace';
  g.fillText('RENEWAL', 128, 210);
  g.fillText('FAILED!!', 128, 260);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function makeMonaTex(): THREE.CanvasTexture | undefined {
  if (typeof document === 'undefined') return undefined;
  const c = document.createElement('canvas'); c.width = 256; c.height = 360;
  const g = c.getContext('2d')!;
  const bg = g.createLinearGradient(0, 0, 0, 360);
  bg.addColorStop(0, '#7B8F6C'); bg.addColorStop(0.55, '#596343'); bg.addColorStop(1, '#3A3022');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 360);
  // Distant hazy Tuscan hills & winding river
  g.fillStyle = '#4A573B'; g.beginPath(); g.moveTo(0, 180); g.quadraticCurveTo(64, 145, 130, 175); g.quadraticCurveTo(195, 140, 256, 170); g.lineTo(256, 250); g.lineTo(0, 250); g.fill();
  g.strokeStyle = '#97A894'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 195); g.quadraticCurveTo(120, 175, 220, 190); g.stroke();
  // Dark robe shoulders
  g.fillStyle = '#2A1E15';
  g.beginPath(); g.ellipse(128, 305, 86, 110, 0, Math.PI, Math.PI * 2); g.lineTo(214, 360); g.lineTo(42, 360); g.fill();
  // Crossed hands
  g.fillStyle = '#D9B18A'; g.beginPath(); g.ellipse(124, 315, 38, 16, -0.06, 0, Math.PI * 2); g.fill();
  // Hair veil
  g.fillStyle = '#261810'; g.beginPath(); g.ellipse(128, 142, 54, 68, 0, 0, Math.PI * 2); g.fill();
  // Iconic serene face
  g.fillStyle = '#E6C29D'; g.beginPath(); g.ellipse(128, 144, 38, 48, 0, 0, Math.PI * 2); g.fill();
  // Eyes & mysterious slight smile!
  g.fillStyle = '#241812';
  g.beginPath(); g.arc(114, 138, 4.5, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(142, 138, 4.5, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#5E3826'; g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(114, 165); g.quadraticCurveTo(128, 173, 144, 163); g.stroke();
  // Subtle museum varnish sheen border
  g.strokeStyle = '#1D140E'; g.lineWidth = 8; g.strokeRect(4, 4, 248, 352);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function useSetData() {
  return useMemo(() => ({receiptTex: makeReceiptTex(), phoneTex: makePhoneTex(), monaTex: makeMonaTex()}), []);
}

type FrameShot = {
  who: CastWho;
  rotY: number;
  expr: PerfExpr;
  gesture: GestureName;
  mouth?: number;
  sweat?: boolean;
  shadesLift?: number;
  headTilt?: [number, number, number];
  torsoTilt?: [number, number, number];
  gaze?: [number, number];
  coffee?: boolean;
  goldCard?: boolean;
  receipt?: boolean;
  phone?: boolean;
  toast?: boolean;
  mona?: boolean;
  smockBulge?: boolean;
};

const SHOTS: Record<number, FrameShot> = {
  // BOBBY BROWN — Turnaround (Front, 3/4, Side, Back)
  2: {who: 'bobby', rotY: 0,               expr: 'angry',      gesture: 'idle'},
  3: {who: 'bobby', rotY: Math.PI * 0.25,  expr: 'angry',      gesture: 'idle'},
  4: {who: 'bobby', rotY: Math.PI * 0.5,   expr: 'angry',      gesture: 'idle'},
  5: {who: 'bobby', rotY: Math.PI,         expr: 'angry',      gesture: 'idle'},
  // BOBBY — Expressions & Gestures
  6: {who: 'bobby', rotY: -0.15, expr: 'angry',      gesture: 'pointLeft',   mouth: 0.7, torsoTilt: [0.10, -0.08, 0]},
  7: {who: 'bobby', rotY: 0.0,   expr: 'frustrated', gesture: 'handsOnHips', mouth: 0.4, sweat: true},
  8: {who: 'bobby', rotY: 0.0,   expr: 'shocked',    gesture: 'shockRecoil', sweat: true, torsoTilt: [-0.10, 0, 0]},
  9: {who: 'bobby', rotY: 0.0,   expr: 'sad',        gesture: 'shrug',       headTilt: [0.06, 0, 0.08]},

  // JACK MILLER — Turnaround
  10: {who: 'jack', rotY: 0,              expr: 'neutral', gesture: 'idle'},
  11: {who: 'jack', rotY: Math.PI * 0.25, expr: 'neutral', gesture: 'idle'},
  12: {who: 'jack', rotY: Math.PI * 0.5,  expr: 'neutral', gesture: 'idle'},
  13: {who: 'jack', rotY: Math.PI,        expr: 'neutral', gesture: 'idle'},
  // JACK — Expressions & Gestures
  14: {who: 'jack', rotY: 0.05, expr: 'deadpan',    gesture: 'holdRight', coffee: true, gaze: [0.6, 0]},
  15: {who: 'jack', rotY: 0.0,  expr: 'suspicious', gesture: 'shrug',     gaze: [-0.5, 0], headTilt: [0.03, 0, -0.06]},
  16: {who: 'jack', rotY: 0.0,  expr: 'smug',       gesture: 'holdRight', coffee: true, mouth: 0.65},
  17: {who: 'jack', rotY: 0.0,  expr: 'surprised',  gesture: 'leanBack',  torsoTilt: [-0.12, 0, 0]},

  // RICHIE RICH — Turnaround
  18: {who: 'richie', rotY: 0,              expr: 'smug', gesture: 'idle'},
  19: {who: 'richie', rotY: Math.PI * 0.25, expr: 'smug', gesture: 'idle'},
  20: {who: 'richie', rotY: Math.PI * 0.5,  expr: 'smug', gesture: 'idle'},
  21: {who: 'richie', rotY: Math.PI,        expr: 'smug', gesture: 'idle'},
  // RICHIE — Expressions & Gestures (notice shadesLift=1.0 on SHOCKED!)
  22: {who: 'richie', rotY: -0.08, expr: 'smug',      gesture: 'showReceipt', receipt: true, goldCard: true, mouth: 0.45},
  23: {who: 'richie', rotY: 0.05,  expr: 'confused',  gesture: 'holdPhone',   phone: true, sweat: true, shadesLift: -0.35},
  24: {who: 'richie', rotY: 0.0,   expr: 'shocked',   gesture: 'shockRecoil', sweat: true, shadesLift: 1.0, torsoTilt: [-0.12, 0, 0]},
  25: {who: 'richie', rotY: 0.0,   expr: 'laughing',  gesture: 'point',       goldCard: true},

  // TIMMY — Turnaround
  26: {who: 'timmy', rotY: 0,              expr: 'happy', gesture: 'idle'},
  27: {who: 'timmy', rotY: Math.PI * 0.25, expr: 'happy', gesture: 'idle'},
  28: {who: 'timmy', rotY: Math.PI * 0.5,  expr: 'happy', gesture: 'idle'},
  29: {who: 'timmy', rotY: Math.PI,        expr: 'happy', gesture: 'idle'},
  // TIMMY — Expressions & Gestures
  30: {who: 'timmy', rotY: 0.0,  expr: 'excited',  gesture: 'showObject', toast: true},
  31: {who: 'timmy', rotY: 0.0,  expr: 'happy',    gesture: 'wave',       mouth: 0.5},
  32: {who: 'timmy', rotY: 0.0,  expr: 'confused', gesture: 'lookAround', headTilt: [0, 0.22, 0.08]},
  33: {who: 'timmy', rotY: 0.0,  expr: 'laughing', gesture: 'celebrate',  toast: true},

  // Close-Up Expression & Lip-Sync Checks
  34: {who: 'bobby',  rotY: 0, expr: 'rage',    gesture: 'raiseBoth', mouth: 0.85, sweat: true},
  35: {who: 'richie', rotY: 0, expr: 'shocked', gesture: 'shockRecoil', sweat: true, shadesLift: 1.0},
  36: {who: 'jack',   rotY: 0, expr: 'deadpan', gesture: 'holdRight', gaze: [0.7, 0], mouth: 0.55, coffee: true},

  // VINCENZO (1911) — Standalone Historical Character Turnaround & Expressions
  38: {who: 'vincenzo', rotY: 0,               expr: 'neutral',    gesture: 'idle'},
  39: {who: 'vincenzo', rotY: Math.PI * 0.25,  expr: 'neutral',    gesture: 'idle'},
  40: {who: 'vincenzo', rotY: Math.PI * 0.5,   expr: 'neutral',    gesture: 'idle'},
  41: {who: 'vincenzo', rotY: Math.PI,         expr: 'neutral',    gesture: 'idle'},
  42: {who: 'vincenzo', rotY: -0.10,           expr: 'smug',       gesture: 'showObject', mona: true, mouth: 0.4},
  43: {who: 'vincenzo', rotY: 0.08,            expr: 'nervous',    gesture: 'holdRight',  smockBulge: true, sweat: true, gaze: [0.6, 0]},
  44: {who: 'vincenzo', rotY: 0.0,             expr: 'shocked',    gesture: 'shockRecoil', sweat: true},
  45: {who: 'vincenzo', rotY: 0.0,             expr: 'suspicious', gesture: 'shrug',      gaze: [-0.6, 0], mouth: 0.55},
};

export const SetBefore: React.FC<{d: ReturnType<typeof useSetData>; f: number}> = () => (
  <group>
    <color attach="background" args={['#F4F2EC']} />
    <hemisphereLight args={['#FFFFFF', '#D8D4CC', 0.95]} />
    <directionalLight position={[-3.5, 5.0, 5.0]} intensity={1.85} color="#FFF8EC" />
    <directionalLight position={[3.0, 3.0, -3.0]} intensity={0.65} color="#DCE8FF" />
    {/* Clean studio floor + subtle horizontal head-height reference gridlines on lineup */}
    <mesh position={[0, 0, 0]} rotation={[-Math.PI * 0.5, 0, 0]} receiveShadow>
      <planeGeometry args={[16, 12]} />
      <meshStandardMaterial color="#EAE6DE" roughness={0.92} />
    </mesh>
    <mesh position={[0, 2.2, -1.6]}>
      <planeGeometry args={[16, 5.2]} />
      <meshBasicMaterial color="#F6F4EF" />
    </mesh>
    {[0.5, 1.0, 1.25, 1.5, 1.75].map((y) => (
      <mesh key={y} position={[0, y, -1.55]}>
        <planeGeometry args={[12, 0.008]} />
        <meshBasicMaterial color="#CFCBC2" />
      </mesh>
    ))}
  </group>
);

export const SetAfter: React.FC<{d: ReturnType<typeof useSetData>; f: number; st: any; cam: THREE.Vector3; vel: any; tod: any}> = ({d, f}) => {
  const fi = Math.round(f);
  // Frame 0: SILHOUETTE LINEUP — Frame 1: FULL-COLOR LINEUP
  if (fi <= 1) {
    const sil = fi === 0;
    const lineup: {who: CastWho; x: number; expr: PerfExpr}[] = [
      {who: 'timmy',  x: -1.16, expr: 'happy'},
      {who: 'bobby',  x: -0.38, expr: 'angry'},
      {who: 'jack',   x:  0.38, expr: 'neutral'},
      {who: 'richie', x:  1.18, expr: 'smug'},
    ];
    return (
      <group>
        {lineup.map((c) => (
          <Cast3D
            key={c.who}
            who={c.who}
            position={[c.x, 0, 0]}
            expr={c.expr}
            silhouetteMode={sil}
            limbs={GESTURES.idle}
          />
        ))}
      </group>
    );
  }

  // Frame 37: Character-to-Character Interaction Test!
  if (fi === 37) {
    return (
      <group>
        <Cast3D who="timmy"  position={[-1.18, 0, -0.05]} rotation={[0, 0.25, 0]} expr="excited" limbs={GESTURES.celebrate} charcoalToastInRight={true} />
        <Cast3D who="jack"   position={[-0.40, 0, -0.20]} rotation={[0, 0.08, 0]} expr="deadpan" gaze={[0.65, 0]} coffeeInRight={true} limbs={GESTURES.holdRight} headTilt={[0.04, 0.08, -0.05]} />
        <Cast3D who="bobby"  position={[ 0.34, 0,  0.08]} rotation={[0, 0.42, 0]} expr="rage"    mouthOpen={0.8} sweat={true} torsoTilt={[0.14, 0.10, 0]} limbs={GESTURES.point} />
        <Cast3D who="richie" position={[ 1.18, 0, -0.05]} rotation={[0, -0.35, 0]} expr="smug"   receiptInLeft={true} receiptTex={d.receiptTex} goldCardInRight={true} limbs={GESTURES.showReceipt} torsoTilt={[-0.06, -0.08, 0]} />
      </group>
    );
  }

  const s = SHOTS[fi] ?? SHOTS[2];
  return (
    <group>
      <Cast3D
        who={s.who}
        position={[0, 0, 0]}
        rotation={[0, s.rotY, 0]}
        expr={s.expr}
        gaze={s.gaze}
        mouthOpen={s.mouth ?? 0}
        sweat={s.sweat}
        shadesLift={s.shadesLift}
        headTilt={s.headTilt}
        torsoTilt={s.torsoTilt}
        coffeeInRight={s.coffee}
        goldCardInRight={s.goldCard}
        receiptInLeft={s.receipt}
        receiptTex={d.receiptTex}
        phoneInLeft={s.phone}
        phoneTex={d.phoneTex}
        charcoalToastInRight={s.toast}
        monaLisaInRight={s.mona}
        monaTex={d.monaTex}
        smockBulge={s.smockBulge}
        billboardHead={false}
        limbs={GESTURES[s.gesture]}
      />
    </group>
  );
};
