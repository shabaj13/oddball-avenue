import * as THREE from 'three';

const INK = '#121118';

function makeTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  g.lineCap = 'round'; g.lineJoin = 'round';
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  return t;
}

export const TOON_RAMP = (() => {
  const d = new Uint8Array([102, 110, 134, 255, 146, 152, 174, 255, 206, 208, 220, 255, 244, 242, 240, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 5, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
})();

export function buildTitanicTextures() {
  // Deep textured ocean waves with dark swells + crisp whitecap crests
  const ocean = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#0F3663';
    g.fillRect(0, 0, w, h);
    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 6; c++) {
        const x = c * 92 + (r % 2) * 46;
        const y = r * 34;
        g.strokeStyle = (r + c) % 3 === 0 ? 'rgba(145,215,255,0.34)' : 'rgba(8,22,46,0.48)';
        g.lineWidth = (r + c) % 3 === 0 ? 4.5 : 6;
        g.beginPath(); g.arc(x, y, 28, 0.22, Math.PI - 0.22); g.stroke();
      }
    }
  }, 18, 18);

  // Starry Atlantic sky gradient
  const sky = makeTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0.0, '#09142B'); gr.addColorStop(0.50, '#162F5B');
    gr.addColorStop(0.82, '#2B4C7E'); gr.addColorStop(1.0, '#4E6590');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255, 248, 215, 0.92)';
    for (let i = 0; i < 80; i++) {
      const sx = (i * 137) % w, sy = (i * 89) % (h * 0.62);
      g.beginPath(); g.arc(sx, sy, (i % 3) + 1.1, 0, Math.PI * 2); g.fill();
    }
  });

  // Ship wood plank deck
  const woodDeck = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#BA8952'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#633F1E'; g.lineWidth = 3.5;
    for (let x = 0; x < w; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  }, 3, 6);

  // Carved double barn door
  const barnDoor = makeTex(512, 256, (g, w, h) => {
    g.fillStyle = '#8B542C'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#24140A'; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12);
    for (const px of [30, 276]) {
      g.fillStyle = '#9E6235'; g.fillRect(px, 28, 206, 200);
      g.strokeStyle = '#24140A'; g.lineWidth = 7; g.strokeRect(px, 28, 206, 200);
    }
    g.fillStyle = '#262932';
    g.fillRect(6, 56, 48, 22); g.fillRect(6, h - 78, 48, 22);
    g.fillStyle = '#F2B705'; g.beginPath(); g.arc(w * 0.5 - 24, h * 0.5, 11, 0, Math.PI * 2); g.fill(); g.stroke();
  });

  // Ship upper black hull with rivets + glowing warm portholes
  const hullPortholes = makeTex(512, 256, (g, w, h) => {
    g.fillStyle = '#181A22'; g.fillRect(0, 0, w, h * 0.65);
    g.fillStyle = '#B8252A'; g.fillRect(0, h * 0.65, w, h * 0.35);
    g.fillStyle = '#F2ECE1'; g.fillRect(0, h * 0.62, w, 10);
    for (let x = 38; x < w; x += 72) {
      g.fillStyle = '#FFE382'; g.beginPath(); g.arc(x, 82, 16, 0, Math.PI * 2); g.fill();
      g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    }
  }, 4, 1);

  // Brass Engine Telegraph ("FULL SPEED")
  const telegraph = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#1A1C22'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#FFF5D6'; g.beginPath(); g.arc(w / 2, h / 2, 104, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#D49A1A'; g.lineWidth = 14; g.stroke();
    g.fillStyle = '#D61F26'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center';
    g.fillText('FULL', w / 2, h / 2 - 12);
    g.fillText('SPEED', w / 2, h / 2 + 28);
  });

  // Glowing Navigation Radar / North Atlantic Map Screen inside Bridge
  const radarMap = makeTex(512, 256, (g, w, h) => {
    g.fillStyle = '#0F2538'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#266B8A'; g.lineWidth = 3;
    for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    // Glowing red warning blip on radar ("ICEBERG!")
    g.fillStyle = '#FF3838'; g.beginPath(); g.arc(w * 0.62, h * 0.36, 24, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#FFFFFF'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center';
    g.fillText('DANGER: ICE', w * 0.5, h * 0.78);
  });

  // Bridge oak bulkhead paneling with ship's clock + brass portholes
  const bridgeWall = makeTex(512, 256, (g, w, h) => {
    g.fillStyle = '#754826'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#382010'; g.lineWidth = 5;
    for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (const px of [96, 416]) {
      g.fillStyle = '#9ED5FA'; g.beginPath(); g.arc(px, 108, 42, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#D49A1A'; g.lineWidth = 10; g.stroke();
    }
    // Ship Clock in center
    g.fillStyle = '#FFF7DF'; g.beginPath(); g.arc(w * 0.5, 92, 34, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#D49A1A'; g.lineWidth = 8; g.stroke();
    g.strokeStyle = '#111116'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(w * 0.5, 92); g.lineTo(w * 0.5, 70); g.moveTo(w * 0.5, 92); g.lineTo(w * 0.5 + 16, 98); g.stroke();
  });

  const leather = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#252126'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#73686E'; g.lineWidth = 2.5; g.setLineDash([8, 6]);
    for (let x = 32; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.setLineDash([]);
  });

  const dash = makeTex(512, 160, (g, w, h) => {
    g.fillStyle = '#1C1E26'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#6A28C6'; g.fillRect(320, 44, 155, 70);
    g.strokeStyle = '#F2B705'; g.lineWidth = 4; g.strokeRect(320, 44, 155, 70);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('RICHIE VIP', 397, 81);
  });

  const glassCrack = makeTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); });

  return {ocean, sky, woodDeck, barnDoor, hullPortholes, telegraph, radarMap, bridgeWall, leather, dash, glassCrack};
}
