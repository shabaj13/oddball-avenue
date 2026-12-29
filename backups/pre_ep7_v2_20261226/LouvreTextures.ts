import * as THREE from 'three';

function mk(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeatX > 1 || repeatY > 1) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  return t;
}

export function buildLouvreTextures() {
  // Warm waxed French herringbone oak parquet floor (color + roughness/bump)
  const parquetFloor = mk(512, 512, (g, w, h) => {
    g.fillStyle = '#9E6B3F';
    g.fillRect(0, 0, w, h);
    const cols = ['#B57E4C', '#9E683B', '#C48E5A', '#8E5B32', '#AE7744'];
    const pw = 64, ph = 24;
    for (let y = 0; y < h; y += ph) {
      const row = Math.floor(y / ph);
      for (let x = -pw; x < w + pw; x += pw) {
        const ox = row % 2 === 0 ? 0 : pw * 0.5;
        const c = cols[(Math.floor(x / pw) * 7 + row * 13 + 99) % cols.length];
        g.fillStyle = c;
        g.fillRect(x + ox, y, pw - 2, ph - 2);
        // Subtle wood grain lines
        g.strokeStyle = 'rgba(72,40,18,0.18)';
        g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(x + ox + 4, y + 7); g.lineTo(x + ox + pw - 8, y + 8); g.stroke();
        g.beginPath(); g.moveTo(x + ox + 8, y + 15); g.lineTo(x + ox + pw - 4, y + 16); g.stroke();
      }
    }
  }, 4, 3);

  const parquetRough = mk(256, 256, (g, w, h) => {
    g.fillStyle = '#686868';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      for (let x = 0; x < w; x += 32) {
        const v = 88 + ((x * 3 + y * 5) % 45);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x + 1, y + 1, 30, 14);
      }
    }
  }, 4, 3);

  // Classic Louvre deep crimson damask wall texture
  const galleryWall = mk(512, 512, (g, w, h) => {
    g.fillStyle = '#6A1F28';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(130,38,48,0.45)';
    for (let y = 0; y < h; y += 64) {
      for (let x = 0; x < w; x += 64) {
        const ox = ((y / 64) % 2) * 32;
        g.beginPath();
        g.moveTo(x + ox, y + 12);
        g.lineTo(x + ox + 22, y + 32);
        g.lineTo(x + ox, y + 52);
        g.lineTo(x + ox - 22, y + 32);
        g.closePath();
        g.fill();
      }
    }
    // Cream plaster wainscot stripe along bottom edge
    g.fillStyle = '#EAE0CC';
    g.fillRect(0, h - 18, w, 18);
  }, 3, 1);

  // Iconic painted Mona Lisa canvas (warm Tuscan landscape, veil, serene smile)
  const monaLisa = mk(512, 720, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#7E9571'); bg.addColorStop(0.55, '#596342'); bg.addColorStop(1, '#3A2E20');
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    // Hazy sky & winding river hills
    g.fillStyle = '#4B593B';
    g.beginPath(); g.moveTo(0, 360); g.quadraticCurveTo(120, 290, 256, 345); g.quadraticCurveTo(390, 280, 512, 340); g.lineTo(512, 500); g.lineTo(0, 500); g.fill();
    g.strokeStyle = '#9BAE97'; g.lineWidth = 14;
    g.beginPath(); g.moveTo(50, 390); g.quadraticCurveTo(220, 340, 460, 385); g.stroke();
    // Dark velvet robe + sleeves
    g.fillStyle = '#281C13';
    g.beginPath(); g.ellipse(256, 610, 174, 224, 0, Math.PI, Math.PI * 2); g.lineTo(430, 720); g.lineTo(82, 720); g.fill();
    // Gold neckline trim
    g.strokeStyle = '#8F6F3A'; g.lineWidth = 8;
    g.beginPath(); g.ellipse(256, 405, 84, 34, 0, 0, Math.PI); g.stroke();
    // Crossed hands resting calmly
    g.fillStyle = '#D9B18A';
    g.beginPath(); g.ellipse(248, 635, 76, 30, -0.05, 0, Math.PI * 2); g.fill();
    // Neck & shoulder glow
    g.fillStyle = '#E1BC95'; g.fillRect(220, 338, 72, 74);
    // Flowing dark hair veil
    g.fillStyle = '#24160E';
    g.beginPath(); g.ellipse(256, 274, 108, 138, 0, 0, Math.PI * 2); g.fill();
    // Face oval
    g.fillStyle = '#E8C49E';
    g.beginPath(); g.ellipse(256, 278, 76, 98, 0, 0, Math.PI * 2); g.fill();
    // Soft eyes looking at viewer
    g.fillStyle = '#241812';
    g.beginPath(); g.ellipse(226, 266, 10, 8, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(286, 266, 10, 8, 0, 0, Math.PI * 2); g.fill();
    // Iconic enigmatic slight smile
    g.strokeStyle = '#6B3E2B'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(226, 326); g.quadraticCurveTo(256, 340, 286, 322); g.stroke();
    // Subtle aged museum craquelure border vignette
    g.strokeStyle = 'rgba(28,18,10,0.65)'; g.lineWidth = 18; g.strokeRect(0, 0, w, h);
  });

  // Empty wall backing behind stolen frame ("BRB — PHOTOS?" sticky note + dust outline)
  const emptyBacking = mk(512, 720, (g, w, h) => {
    g.fillStyle = '#501820'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,245,220,0.18)'; g.lineWidth = 10; g.setLineDash([18, 12]);
    g.strokeRect(36, 36, w - 72, h - 72);
    g.setLineDash([]);
    // Four iron wall mounting pegs
    g.fillStyle = '#CBD5E1';
    for (const [px, py] of [[68, 68], [w - 68, 68], [68, h - 68], [w - 68, h - 68]]) {
      g.beginPath(); g.arc(px, py, 14, 0, Math.PI * 2); g.fill();
    }
    // Yellow sticky note dead center!
    g.save();
    g.translate(w * 0.5, h * 0.52);
    g.rotate(-0.07);
    g.fillStyle = '#FDE047';
    g.fillRect(-130, -100, 260, 200);
    g.strokeStyle = '#1D1A12'; g.lineWidth = 6; g.strokeRect(-130, -100, 260, 200);
    g.fillStyle = '#1D1A12'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center';
    g.fillText('BRB —', 0, -18);
    g.fillStyle = '#B91C1C'; g.font = 'bold 46px sans-serif';
    g.fillText('PHOTOS?', 0, 48);
    g.restore();
  });

  // Gold Louvre Plaque ("SALON CARRÉ — 1911")
  const louvrePlaque = mk(512, 160, (g, w, h) => {
    g.fillStyle = '#1B1815'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#EAB308'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#FACC15'; g.font = 'bold 46px serif'; g.textAlign = 'center';
    g.fillText('SALON CARRÉ', w * 0.5, 76);
    g.fillStyle = '#E5DEC9'; g.font = 'bold 26px sans-serif';
    g.fillText('LOUVRE • PARIS • 1911', w * 0.5, 122);
  });

  // Comedic "SECURITY: 100%" badge beside Curator Richie
  const securitySign = mk(512, 220, (g, w, h) => {
    g.fillStyle = '#0F172A'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#34D399'; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#34D399'; g.font = 'bold 38px monospace'; g.textAlign = 'center';
    g.fillText('MUSEUM SECURITY', w * 0.5, 78);
    g.fillStyle = '#FDE047'; g.font = 'bold 74px monospace';
    g.fillText('100% SAFE', w * 0.5, 164);
  });

  // Secondary classical gallery paintings (background richness)
  const altArt1 = mk(256, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#3D6287'); gr.addColorStop(0.6, '#C4B38C'); gr.addColorStop(1, '#3D4F35');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#E9E2D0'; g.beginPath(); g.arc(190, 74, 28, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2F3D2A'; g.beginPath(); g.moveTo(0, 230); g.lineTo(120, 160); g.lineTo(256, 220); g.lineTo(256, 320); g.lineTo(0, 320); g.fill();
  });

  const altArt2 = mk(256, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#6B4230'); gr.addColorStop(1, '#261812');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#D9B88C'; g.beginPath(); g.arc(128, 126, 42, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9E2A2B'; g.beginPath(); g.ellipse(128, 250, 76, 90, 0, Math.PI, Math.PI * 2); g.lineTo(204, 320); g.lineTo(52, 320); g.fill();
  });

  // Soft radial floor shadow quad
  const softShadow = mk(128, 128, (g, w, h) => {
    const r = g.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.48);
    r.addColorStop(0, 'rgba(18,12,8,0.55)');
    r.addColorStop(0.55, 'rgba(18,12,8,0.22)');
    r.addColorStop(1, 'rgba(18,12,8,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });

  // Closet wooden plank wall texture
  const closetWood = mk(256, 256, (g, w, h) => {
    g.fillStyle = '#5A3E2A'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 42) {
      g.fillStyle = x % 84 === 0 ? '#654630' : '#523724';
      g.fillRect(x, 0, 40, h);
      g.fillStyle = '#2B1B10'; g.fillRect(x + 40, 0, 2, h);
    }
  }, 2, 1);

  return {parquetFloor, parquetRough, galleryWall, monaLisa, emptyBacking, louvrePlaque, securitySign, altArt1, altArt2, softShadow, closetWood};
}
