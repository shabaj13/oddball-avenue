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
  // Warm waxed French herringbone oak parquet floor — 5 hand-painted oak tones + worn scuff streaks + seam grime
  const parquetFloor = mk(512, 512, (g, w, h) => {
    g.fillStyle = '#52341D'; // deep seam dirt base
    g.fillRect(0, 0, w, h);
    const cols = ['#B98452', '#A66F40', '#C6915E', '#8C5930', '#9B6538'];
    const pw = 64, ph = 24;
    for (let y = 0; y < h; y += ph) {
      const row = Math.floor(y / ph);
      for (let x = -pw; x < w + pw; x += pw) {
        const ox = row % 2 === 0 ? 0 : pw * 0.5;
        const hash = (Math.floor(x / pw) * 7 + row * 13 + 99) & 255;
        g.fillStyle = cols[hash % cols.length];
        g.fillRect(x + ox + 1, y + 1, pw - 2, ph - 2);
        // Worn lighter center scuff
        g.fillStyle = 'rgba(255,232,196,0.08)';
        g.fillRect(x + ox + 8, y + 4, pw - 16, 6);
        // Brush grain & dark corner plank dirt
        g.strokeStyle = 'rgba(56,30,12,0.22)';
        g.lineWidth = 1.6;
        g.beginPath(); g.moveTo(x + ox + 4, y + 7); g.lineTo(x + ox + pw - 8, y + 8); g.stroke();
        g.beginPath(); g.moveTo(x + ox + 8, y + 16); g.lineTo(x + ox + pw - 4, y + 17); g.stroke();
        g.fillStyle = 'rgba(30,16,8,0.12)';
        g.fillRect(x + ox + 1, y + ph - 4, pw - 2, 3);
      }
    }
    // Subtle mottled foot-traffic wear patina
    for (let i = 0; i < 60; i++) {
      const px = (i * 97) % w, py = (i * 151) % h;
      g.fillStyle = i % 2 === 0 ? 'rgba(42,24,12,0.05)' : 'rgba(255,232,190,0.04)';
      g.beginPath(); g.arc(px, py, 24 + (i % 28), 0, Math.PI * 2); g.fill();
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

  // Classic Louvre deep crimson damask wall — 4 painted tones + corner/base dirt grime + worn edge scuffs
  const galleryWall = mk(512, 512, (g, w, h) => {
    const wg = g.createLinearGradient(0, 0, 0, h);
    wg.addColorStop(0.0, '#441118'); // ceiling corner dirt shadow
    wg.addColorStop(0.14, '#6A1F28');
    wg.addColorStop(0.76, '#74232E');
    wg.addColorStop(0.92, '#4E161E'); // lower baseboard grime
    wg.addColorStop(1.0, '#2E0C10');
    g.fillStyle = wg;
    g.fillRect(0, 0, w, h);

    // Subtle multi-tone brush mottling
    for (let i = 0; i < 90; i++) {
      const mx = (i * 73) % w, my = (i * 119) % h;
      g.fillStyle = i % 3 === 0 ? 'rgba(150,48,58,0.09)' : 'rgba(32,6,10,0.09)';
      g.beginPath(); g.ellipse(mx, my, 42, 24, 0.3, 0, Math.PI * 2); g.fill();
    }
    // Painted diamond damask motif (4th tone)
    g.fillStyle = 'rgba(142,42,54,0.42)';
    for (let y = 0; y < h - 32; y += 64) {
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
    // Left/right vertical corner seam grime
    const lgr = g.createLinearGradient(0, 0, 52, 0);
    lgr.addColorStop(0, 'rgba(20,4,6,0.45)'); lgr.addColorStop(1, 'rgba(20,4,6,0)');
    g.fillStyle = lgr; g.fillRect(0, 0, 52, h);
    const rgr = g.createLinearGradient(w - 52, 0, w, 0);
    rgr.addColorStop(0, 'rgba(20,4,6,0)'); rgr.addColorStop(1, 'rgba(20,4,6,0.45)');
    g.fillStyle = rgr; g.fillRect(w - 52, 0, 52, h);
    // Worn cream plaster wainscot strip along bottom edge
    g.fillStyle = '#D6CCB6'; g.fillRect(0, h - 22, w, 22);
    g.fillStyle = 'rgba(42,28,16,0.28)'; g.fillRect(0, h - 8, w, 8);
  }, 3, 1);

  // Coffered Louvre plaster ceiling — 4 warm ivory/ochre tones + recessed grime
  const ceilingCoffer = mk(512, 512, (g, w, h) => {
    g.fillStyle = '#CFC3AC'; g.fillRect(0, 0, w, h);
    const cell = 128;
    for (let y = 0; y < h; y += cell) {
      for (let x = 0; x < w; x += cell) {
        g.fillStyle = '#9E8F78'; g.fillRect(x + 12, y + 12, cell - 24, cell - 24);
        g.fillStyle = '#B8AA92'; g.fillRect(x + 22, y + 22, cell - 44, cell - 44);
        g.fillStyle = '#E5DAC4'; g.fillRect(x + 30, y + 30, cell - 60, cell - 60);
        g.strokeStyle = '#C9A243'; g.lineWidth = 4; g.strokeRect(x + 20, y + 20, cell - 40, cell - 40);
      }
    }
  }, 4, 2);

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

  // Bare dust-outline backing with 4 iron mounting pegs ONLY (shown right after unhook, BEFORE sticky note punchline!)
  const bareBacking = mk(512, 720, (g, w, h) => {
    g.fillStyle = '#501820'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,245,220,0.22)'; g.lineWidth = 10; g.setLineDash([18, 12]);
    g.strokeRect(36, 36, w - 72, h - 72);
    g.setLineDash([]);
    g.fillStyle = '#CBD5E1';
    for (const [px, py] of [[68, 68], [w - 68, 68], [68, h - 68], [w - 68, h - 68]]) {
      g.beginPath(); g.arc(px, py, 14, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#1E293B'; g.lineWidth = 4; g.stroke();
    }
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

  // Closet wooden plank wall — 4 painted dark walnut tones + worn edges + heavy corner dirt
  const closetWood = mk(256, 256, (g, w, h) => {
    const tones = ['#5E412B', '#4E3522', '#6C4C33', '#422C1B'];
    for (let x = 0; x < w; x += 42) {
      g.fillStyle = tones[(x / 42) % tones.length];
      g.fillRect(x, 0, 40, h);
      // Worn lighter highlight edge on left lip
      g.fillStyle = 'rgba(235,205,165,0.10)'; g.fillRect(x + 1, 0, 3, h);
      // Dark plank seam grime
      g.fillStyle = '#24160C'; g.fillRect(x + 40, 0, 2, h);
    }
    // Vertical corner & floor dust gradient
    const vgr = g.createLinearGradient(0, 0, 0, h);
    vgr.addColorStop(0.0, 'rgba(18,10,5,0.45)');
    vgr.addColorStop(0.18, 'rgba(18,10,5,0)');
    vgr.addColorStop(0.80, 'rgba(18,10,5,0)');
    vgr.addColorStop(1.0, 'rgba(14,8,4,0.58)');
    g.fillStyle = vgr; g.fillRect(0, 0, w, h);
  }, 2, 1);

  return {parquetFloor, parquetRough, galleryWall, ceilingCoffer, monaLisa, bareBacking, emptyBacking, louvrePlaque, securitySign, altArt1, altArt2, softShadow, closetWood};
}
