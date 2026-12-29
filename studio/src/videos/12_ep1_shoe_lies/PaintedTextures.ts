import * as THREE from 'three';

const INK = '#16151A';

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

export function buildDinerTextures() {
  const road = makeTex(512, 1024, (g, w, h) => {
    g.fillStyle = '#5A5F6B';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(18,22,32,0.045)';
      g.beginPath(); g.ellipse((i * 97) % w, (i * 151) % h, 28, 18, 0.3, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#EDEAE2'; g.fillRect(16, 0, 12, h); g.fillRect(w - 28, 0, 12, h);
    g.fillStyle = '#EAB924'; g.fillRect(w / 2 - 14, 0, 9, h); g.fillRect(w / 2 + 5, 0, 9, h);
    g.fillStyle = '#EDEAE2';
    for (let y = 30; y < h; y += 170) { g.fillRect(w * 0.26 - 4, y, 8, 86); g.fillRect(w * 0.74 - 4, y, 8, 86); }
  }, 1, 8);

  const sidewalk = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#CFC9BC'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2A2830'; g.lineWidth = 4;
    for (let y = 0; y <= h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let x = 0; x <= w; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  }, 1, 10);

  const brick = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#A84E3E'; g.fillRect(0, 0, w, h);
    const bh = 32, bw = 64;
    for (let row = 0; row < h / bh; row++) {
      const off = (row % 2) * (bw / 2);
      for (let col = -1; col < w / bw + 1; col++) {
        const x = col * bw + off, y = row * bh;
        g.fillStyle = ((row + col) % 3 === 0) ? '#B25747' : '#9C4435';
        g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
        g.strokeStyle = 'rgba(28,18,22,0.55)'; g.lineWidth = 2.5;
        g.strokeRect(x + 1, y + 1, bw - 2, bh - 2);
      }
    }
  }, 2, 2);

  const dinerWall = makeTex(512, 512, (g, w, h) => {
    // Cream upper wall + teal subway-tile lower wainscot + wide diner window
    g.fillStyle = '#F6EAD5'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#189A84'; g.fillRect(0, h * 0.65, w, h * 0.35);
    g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, h * 0.65); g.lineTo(w, h * 0.65); g.stroke();
    // Wide glass diner windows with retro booths visible
    for (const wx of [34, 274]) {
      g.fillStyle = '#C9E9FA'; g.fillRect(wx, 140, 204, 175);
      g.fillStyle = 'rgba(255,255,255,0.45)';
      g.beginPath(); g.moveTo(wx, 140); g.lineTo(wx + 90, 140); g.lineTo(wx, 240); g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(wx, 140, 204, 175);
    }
  });

  const dinerSign = makeTex(512, 140, (g, w, h) => {
    g.fillStyle = '#E62E2D'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#FFD60A'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('ODD CORNER DINER', w / 2, h / 2 + 2);
  });

  const tanBuilding = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#E6D6B8'; g.fillRect(0, 0, w, h);
    for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) {
      const x = 32 + col * 116, y = 44 + row * 150;
      g.fillStyle = '#4B6482'; g.fillRect(x, y, 76, 104);
      g.fillStyle = '#90B8DC'; g.fillRect(x + 8, y + 8, 28, 86);
      g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(x, y, 76, 104);
    }
  });

  const leather = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#2B2528'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#7A6F74'; g.lineWidth = 2.5; g.setLineDash([8, 6]);
    for (let x = 32; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.setLineDash([]);
  });

  const dash = makeTex(512, 160, (g, w, h) => {
    g.fillStyle = '#22252E'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#6A28C6'; g.fillRect(320, 44, 155, 70);
    g.strokeStyle = '#F2B705'; g.lineWidth = 4; g.strokeRect(320, 44, 155, 70);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('RICHIE VIP', 397, 81);
  });

  const sky = makeTex(64, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0.0, '#4E8FE0'); gr.addColorStop(0.45, '#7BB4F0');
    gr.addColorStop(0.75, '#BADAF7'); gr.addColorStop(1.0, '#DCEBFB');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });

  const glassCrack = makeTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); });

  return {road, sidewalk, brick, dinerWall, dinerSign, tanBuilding, leather, dash, sky, glassCrack};
}
