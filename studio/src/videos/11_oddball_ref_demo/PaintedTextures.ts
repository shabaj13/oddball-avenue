import * as THREE from 'three';

const INK = '#16151A';

function makeTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.lineCap = 'round';
  g.lineJoin = 'round';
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

/** 5-step smooth toon ramp so 3D balls/pills have soft Ricks-Clips shadow falloff */
export const TOON_RAMP = (() => {
  const d = new Uint8Array([
    102, 110, 134, 255,
    146, 152, 174, 255,
    206, 208, 220, 255,
    244, 242, 240, 255,
    255, 255, 255, 255,
  ]);
  const t = new THREE.DataTexture(d, 5, 1, THREE.RGBAFormat);
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
})();

export function buildPaintedTextures() {
  // 1. Hand-painted stylized road asphalt (brighter slate #5A5F6B so cast shadows pop clean like fRiuArwaa5E)
  const road = makeTex(512, 1024, (g, w, h) => {
    g.fillStyle = '#5A5F6B';
    g.fillRect(0, 0, w, h);
    // Painterly subtle value variation bands
    for (let i = 0; i < 65; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(18,22,32,0.045)';
      g.beginPath();
      g.ellipse((i * 97) % w, (i * 151) % h, 26 + (i % 5) * 14, 18 + (i % 4) * 12, 0.3, 0, Math.PI * 2);
      g.fill();
    }
    // Hand-inked fine asphalt cracks
    g.strokeStyle = 'rgba(20,22,28,0.42)';
    g.lineWidth = 2.2;
    for (const [x0, y0, x1, y1] of [[75, 120, 145, 230], [340, 410, 415, 520], [120, 740, 195, 860], [385, 790, 445, 920]]) {
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo((x0 + x1) * 0.5 + 16, (y0 + y1) * 0.5 - 8);
      g.lineTo(x1, y1);
      g.stroke();
    }
    // Outer white lane edges
    g.fillStyle = '#EDEAE2';
    g.fillRect(16, 0, 12, h);
    g.fillRect(w - 28, 0, 12, h);
    // Double yellow center line
    g.fillStyle = '#EAB924';
    g.fillRect(w / 2 - 14, 0, 9, h);
    g.fillRect(w / 2 + 5, 0, 9, h);
    g.strokeStyle = 'rgba(22,20,24,0.35)';
    g.lineWidth = 1.5;
    g.strokeRect(w / 2 - 14, -2, 9, h + 4);
    g.strokeRect(w / 2 + 5, -2, 9, h + 4);
    // Dashed lane dividers
    g.fillStyle = '#EDEAE2';
    for (let y = 30; y < h; y += 170) {
      g.fillRect(w * 0.26 - 4, y, 8, 86);
      g.fillRect(w * 0.74 - 4, y, 8, 86);
    }
  }, 1, 6);

  // 2. Painted sidewalk slabs with inked joint lines
  const sidewalk = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#CCC6B9';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,250,240,0.08)' : 'rgba(60,55,50,0.06)';
      g.fillRect((i * 83) % w, (i * 127) % h, 54, 42);
    }
    g.strokeStyle = '#2A2830';
    g.lineWidth = 4;
    for (let y = 0; y <= h; y += 128) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    }
    for (let x = 0; x <= w; x += 256) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
    }
  }, 1, 8);

  // 3. Hand-inked terracotta brick facade (like fRiuArwaa5E downtown blocks)
  const brick = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#A84E3E';
    g.fillRect(0, 0, w, h);
    const bh = 32, bw = 64;
    for (let row = 0; row < h / bh; row++) {
      const off = (row % 2) * (bw / 2);
      for (let col = -1; col < w / bw + 1; col++) {
        const x = col * bw + off, y = row * bh;
        const shade = ((row * 7 + col * 13) % 5) - 2;
        g.fillStyle = `rgb(${168 + shade * 7}, ${78 + shade * 4}, ${62 + shade * 3})`;
        g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
        g.strokeStyle = 'rgba(30,20,22,0.55)';
        g.lineWidth = 2.5;
        g.strokeRect(x + 1, y + 1, bw - 2, bh - 2);
      }
    }
  }, 2, 2);

  // 4. Emerald-teal DOT/Oddball facade with crisp dark ink panel seams
  const tealBuilding = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#149B7A';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#0D5E4A';
    g.lineWidth = 4;
    for (let y = 0; y < h; y += 64) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
    }
    for (let x = 0; x < w; x += 128) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
    }
    // Stylized window row
    for (const wx of [44, 196, 348]) {
      for (const wy of [56, 250]) {
        g.fillStyle = '#DDF0FA';
        g.fillRect(wx, wy, 110, 130);
        g.fillStyle = 'rgba(255,255,255,0.45)';
        g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + 60, wy); g.lineTo(wx, wy + 75); g.closePath(); g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 6;
        g.strokeRect(wx, wy, 110, 130);
        g.beginPath(); g.moveTo(wx + 55, wy); g.lineTo(wx + 55, wy + 130); g.moveTo(wx, wy + 65); g.lineTo(wx + 110, wy + 65); g.stroke();
      }
    }
  });

  // 5. Tan plaster apartment block with dark-framed windows
  const tanBuilding = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#E6D6B8';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(40,34,30,0.35)';
    g.lineWidth = 3;
    for (let y = 40; y < h; y += 110) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const x = 32 + col * 116, y = 44 + row * 150;
        g.fillStyle = '#4B6482';
        g.fillRect(x, y, 76, 104);
        g.fillStyle = '#90B8DC';
        g.fillRect(x + 8, y + 8, 28, 86);
        g.strokeStyle = INK;
        g.lineWidth = 5;
        g.strokeRect(x, y, 76, 104);
        g.beginPath(); g.moveTo(x, y + 52); g.lineTo(x + 76, y + 52); g.stroke();
      }
    }
  });

  // 6. Quilted leather interior seat & dashboard texture (matching fRiuArwaa5E cabin!)
  const leather = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#2B2528';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6E6468';
    g.lineWidth = 2.5;
    g.setLineDash([8, 6]);
    for (let x = 32; x < w; x += 64) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
    }
    g.setLineDash([]);
  });

  // 7. Car dashboard cluster + glowing speedometer
  const dash = makeTex(512, 160, (g, w, h) => {
    g.fillStyle = '#22252E';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = INK;
    g.lineWidth = 6;
    g.strokeRect(3, 3, w - 6, h - 6);
    // Two glowing dials
    for (const [cx, num] of [[145, '10'], [255, 'MPH']] as [number, string][]) {
      g.beginPath(); g.arc(cx, 82, 46, 0, Math.PI * 2);
      g.fillStyle = '#0E1726'; g.fill();
      g.lineWidth = 5; g.strokeStyle = '#7AA2C8'; g.stroke();
      g.fillStyle = '#4EE2FF'; g.font = 'bold 28px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(num, cx, 84);
    }
    // Red warning box
    g.fillStyle = '#FF2A3C';
    g.fillRect(340, 44, 130, 70);
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 4;
    g.strokeRect(340, 44, 130, 70);
    g.fillStyle = '#FFFFFF';
    g.font = 'bold 22px sans-serif';
    g.fillText('10X BRAKE', 405, 81);
  });

  // 8. Street counter sign: "DAYS SINCE INCIDENT: 0"
  const counterSign = (days: string) => makeTex(512, 256, (g, w, h) => {
    g.fillStyle = '#127D61';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = INK;
    g.lineWidth = 14;
    g.strokeRect(7, 7, w - 14, h - 14);
    g.fillStyle = '#FFE44D';
    g.font = 'bold 34px sans-serif';
    g.textAlign = 'center';
    g.fillText('DAYS SINCE LAST CRASH', w / 2, 54);
    g.fillStyle = '#11141B';
    g.fillRect(156, 86, 200, 138);
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 5;
    g.strokeRect(156, 86, 200, 138);
    g.fillStyle = days === '0' ? '#FF3B4E' : '#FFFFFF';
    g.font = 'bold 110px monospace';
    g.fillText(days, w / 2, 192);
  });

  // 9. Odd Goods awning sign
  const oddGoods = makeTex(512, 128, (g, w, h) => {
    g.fillStyle = '#F2B705';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = INK;
    g.lineWidth = 12;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = INK;
    g.font = 'bold 64px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('ODD GOODS', w / 2, h / 2 + 2);
  });

  // 10. Sky gradient dome
  const sky = makeTex(64, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0.0, '#4E8FE0');
    gr.addColorStop(0.45, '#7BB4F0');
    gr.addColorStop(0.75, '#BADAF7');
    gr.addColorStop(1.0, '#DCEBFB');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });

  // 11. Glass windshield crack decal for payoff
  const glassCrack = makeTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = 128, cy = 128;
    g.strokeStyle = 'rgba(255,255,255,0.92)';
    g.lineWidth = 4;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.2;
      g.beginPath(); g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a) * 55, cy + Math.sin(a) * 55);
      g.lineTo(cx + Math.cos(a + 0.14) * 115, cy + Math.sin(a + 0.14) * 115);
      g.stroke();
    }
    for (const r of [28, 56, 90]) {
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.lineWidth = 2.5; g.stroke();
    }
  });

  // 12. Green avenue overhead gantry sign ("ODDBALL AVE / EXIT 10")
  const gantry = makeTex(512, 192, (g, w, h) => {
    g.fillStyle = '#187A4B';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#FFFFFF';
    g.lineWidth = 8;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#FFFFFF';
    g.font = 'bold 48px sans-serif';
    g.textAlign = 'center';
    g.fillText('ODDBALL AVE', w / 2, 78);
    g.fillStyle = '#FFE44D';
    g.font = 'bold 34px sans-serif';
    g.fillText('10 MPH ZONE', w / 2, 140);
  });

  return {
    road, sidewalk, brick, tealBuilding, tanBuilding, leather, dash,
    signOne: counterSign('1'), signZero: counterSign('0'), oddGoods, sky, glassCrack, gantry,
  };
}
