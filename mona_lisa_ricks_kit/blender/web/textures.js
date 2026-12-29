// Canvas textures for "The Man Who Stole the Mona Lisa" (1911) — exported to data/tex/*.png for Blender EEVEE.
const C = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
};

const signBox = (w, h, bg, border, lines, sub = null, fg = '#1e1612', accent = '#c83e32') => C(w, h, (g) => {
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  // subtle aged paper/metal texture speckles
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(30,20,15,${(i % 5) * 0.012})`;
    g.fillRect((i * 73) % w, (i * 137) % h, 8 + (i % 7), 4 + (i % 4));
  }
  g.strokeStyle = border;
  g.lineWidth = Math.max(10, Math.round(h * 0.065));
  g.strokeRect(10, 10, w - 20, h - 20);
  g.strokeStyle = '#1c1410';
  g.lineWidth = 6;
  g.strokeRect(20, 20, w - 40, h - 40);
  // corner rivets
  for (const [rx, ry] of [[38, 38], [w - 38, 38], [38, h - 38], [w - 38, h - 38]]) {
    g.fillStyle = border;
    g.beginPath(); g.arc(rx, ry, 10, 0, 7); g.fill();
    g.strokeStyle = '#1c1410'; g.lineWidth = 3; g.stroke();
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const fitText = (txt, y, maxPx, col) => {
    let px = maxPx;
    g.font = `900 ${px}px "Arial Black", Impact, sans-serif`;
    while (g.measureText(txt).width > w - 100 && px > 20) {
      px -= 4;
      g.font = `900 ${px}px "Arial Black", Impact, sans-serif`;
    }
    g.fillStyle = col;
    g.fillText(txt, w / 2, y);
  };
  if (lines.length === 1 && !sub) fitText(lines[0], h / 2, Math.round(h * 0.40), fg);
  else if (lines.length === 1 && sub) {
    fitText(lines[0], h * 0.39, Math.round(h * 0.34), fg);
    fitText(sub, h * 0.72, Math.round(h * 0.21), accent);
  } else {
    fitText(lines[0], h * 0.33, Math.round(h * 0.29), fg);
    fitText(lines[1], h * 0.68, Math.round(h * 0.27), accent);
  }
});

const paintMona = (g, w, h, smile = true) => {
  // dreamy Renaissance hills
  const sky = g.createLinearGradient(0, 0, 0, h * 0.56);
  sky.addColorStop(0, '#789b96');
  sky.addColorStop(1, '#c5cfaf');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#5c7259';
  g.beginPath(); g.moveTo(0, h * 0.48); g.quadraticCurveTo(w * 0.28, h * 0.36, w * 0.55, h * 0.47); g.quadraticCurveTo(w * 0.8, h * 0.38, w, h * 0.46); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = '#405040';
  g.beginPath(); g.moveTo(0, h * 0.58); g.quadraticCurveTo(w * 0.35, h * 0.49, w * 0.65, h * 0.56); g.quadraticCurveTo(w * 0.88, h * 0.50, w, h * 0.58); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  // winding path + bridge
  g.strokeStyle = '#9aa88c'; g.lineWidth = 14;
  g.beginPath(); g.moveTo(w * 0.08, h * 0.55); g.quadraticCurveTo(w * 0.5, h * 0.46, w * 0.92, h * 0.54); g.stroke();
  // dark robes
  g.fillStyle = '#2d241f';
  g.beginPath(); g.ellipse(w * 0.5, h * 0.94, w * 0.38, h * 0.36, 0, 0, 7); g.fill();
  g.strokeStyle = '#1c1410'; g.lineWidth = 10; g.stroke();
  // gold collar trim
  g.strokeStyle = '#c8a350'; g.lineWidth = 8;
  g.beginPath(); g.arc(w * 0.5, h * 0.56, w * 0.14, 0.35, Math.PI - 0.35); g.stroke();
  // crossed hands
  g.fillStyle = '#ebd0ad';
  g.beginPath(); g.ellipse(w * 0.5, h * 0.86, w * 0.14, h * 0.055, 0, 0, 7); g.fill();
  g.strokeStyle = '#1c1410'; g.lineWidth = 6; g.stroke();
  // hair & veil
  g.fillStyle = '#312119';
  g.beginPath(); g.ellipse(w * 0.5, h * 0.41, w * 0.21, h * 0.22, 0, 0, 7); g.fill();
  g.strokeStyle = '#1c1410'; g.lineWidth = 8; g.stroke();
  // luminous Ricks-style oval face
  g.fillStyle = '#f5dfc0';
  g.beginPath(); g.ellipse(w * 0.5, h * 0.39, w * 0.145, h * 0.145, 0, 0, 7); g.fill();
  g.strokeStyle = '#1c1410'; g.lineWidth = 6; g.stroke();
  // serene eyes & subtle smile
  g.fillStyle = '#1c1410';
  g.beginPath(); g.ellipse(w * 0.45, h * 0.365, 9, 11, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(w * 0.55, h * 0.365, 9, 11, 0, 0, 7); g.fill();
  if (smile) {
    g.strokeStyle = '#1c1410'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(w * 0.44, h * 0.445); g.quadraticCurveTo(w * 0.5, h * 0.485, w * 0.56, h * 0.44); g.stroke();
  }
  // varnish warm glow
  const vg = g.createRadialGradient(w * 0.45, h * 0.35, 30, w * 0.5, h * 0.5, w * 0.72);
  vg.addColorStop(0, 'rgba(255,244,210,0.08)');
  vg.addColorStop(1, 'rgba(50,34,18,0.28)');
  g.fillStyle = vg; g.fillRect(0, 0, w, h);
};

export const TEXTURES = {
  coin: () => C(256, 256, (g, w, h) => {
    g.fillStyle = '#e0ac3a'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill();
    g.fillStyle = '#a8731c'; g.font = 'bold 150px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', w / 2, h / 2 + 8);
  }),
  parquet: () => C(512, 512, (g, w, h) => {
    g.fillStyle = '#9c6c42'; g.fillRect(0, 0, w, h);
    const cols = ['#b88352', '#a87444', '#c59260', '#966338', '#b07b4b'];
    const tw = 64, th = 32;
    for (let y = 0; y < h; y += th) {
      const off = ((y / th) % 2) * (tw / 2);
      for (let x = -tw; x < w + tw; x += tw) {
        const c = cols[Math.abs(Math.floor(x * 3 + y * 7)) % cols.length];
        g.fillStyle = c; g.fillRect(x + off, y, tw - 2, th - 2);
        g.fillStyle = 'rgba(255,235,205,0.12)'; g.fillRect(x + off + 3, y + 3, tw - 10, 5);
        g.strokeStyle = '#5c3c22'; g.lineWidth = 2; g.strokeRect(x + off, y, tw, th);
      }
    }
  }),
  damask: () => C(512, 512, (g, w, h) => {
    g.fillStyle = '#8b2434'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#a33242'; g.fillStyle = '#731a28'; g.lineWidth = 4;
    for (let y = 0; y <= h; y += 128) {
      for (let x = 0; x <= w; x += 128) {
        g.beginPath(); g.moveTo(x, y - 48); g.lineTo(x + 42, y); g.lineTo(x, y + 48); g.lineTo(x - 42, y); g.closePath();
        g.fill(); g.stroke();
        g.fillStyle = '#b44352';
        g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill();
        g.fillStyle = '#731a28';
      }
    }
    // subtle vertical stripes
    for (let x = 0; x < w; x += 64) {
      g.fillStyle = 'rgba(255,215,170,0.04)'; g.fillRect(x, 0, 12, h);
    }
  }),
  wood_planks: () => C(512, 512, (g, w, h) => {
    const cols = ['#6d482e', '#7c5335', '#5e3d26', '#845938'];
    const pw = 64;
    for (let x = 0; x < w; x += pw) {
      g.fillStyle = cols[(x / pw) % cols.length]; g.fillRect(x, 0, pw, h);
      for (let k = 0; k < 6; k++) {
        g.fillStyle = 'rgba(40,22,12,0.12)'; g.fillRect(x + 6 + k * 9, 0, 3, h);
      }
      g.strokeStyle = '#332014'; g.lineWidth = 3; g.strokeRect(x, 0, pw, h);
    }
  }),
  cobble: () => C(512, 512, (g, w, h) => {
    g.fillStyle = '#9c9282'; g.fillRect(0, 0, w, h);
    const cols = ['#d8ccb6', '#cbbda4', '#e3d7c3', '#bfb29c'];
    for (let y = 0; y < h; y += 32) {
      const off = ((y / 32) % 2) * 24;
      for (let x = -48; x < w + 48; x += 48) {
        g.fillStyle = cols[Math.abs((x * 5 + y * 3) >> 4) % cols.length];
        g.fillRect(x + off + 2, y + 2, 44, 28);
        g.strokeStyle = '#6c6458'; g.lineWidth = 2; g.strokeRect(x + off + 2, y + 2, 44, 28);
      }
    }
  }),
  mona_lisa: () => C(512, 640, (g, w, h) => paintMona(g, w, h, true)),
  bare_pegs: () => C(512, 640, (g, w, h) => {
    g.fillStyle = '#5a3b2a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#40281c'; g.lineWidth = 10; g.strokeRect(20, 20, w - 40, h - 40);
    g.fillStyle = 'rgba(240,220,190,0.09)'; g.fillRect(58, 54, w - 116, h - 108);
    // 4 iron wall pegs
    for (const [px, py] of [[96, 118], [w - 96, 118], [96, h - 118], [w - 96, h - 118]]) {
      g.fillStyle = '#242228'; g.beginPath(); g.arc(px, py, 16, 0, 7); g.fill();
      g.strokeStyle = '#8b8d98'; g.lineWidth = 4; g.stroke();
    }
  }),
  brb_note: () => C(512, 640, (g, w, h) => {
    g.fillStyle = '#5a3b2a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#40281c'; g.lineWidth = 10; g.strokeRect(20, 20, w - 40, h - 40);
    for (const [px, py] of [[96, 118], [w - 96, 118], [96, h - 118], [w - 96, h - 118]]) {
      g.fillStyle = '#242228'; g.beginPath(); g.arc(px, py, 16, 0, 7); g.fill();
    }
    // bright yellow sticky note
    g.save(); g.translate(w / 2, h / 2 - 12); g.rotate(-0.07);
    g.fillStyle = 'rgba(0,0,0,0.32)'; g.fillRect(-142, -132, 296, 286);
    g.fillStyle = '#ffe55c'; g.fillRect(-148, -142, 296, 286);
    g.strokeStyle = '#2b2016'; g.lineWidth = 8; g.strokeRect(-148, -142, 296, 286);
    g.fillStyle = '#2b2016'; g.font = '900 78px "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('BRB', 0, -48);
    g.font = '900 50px "Arial Black", sans-serif'; g.fillStyle = '#b02828';
    g.fillText('PHOTOS?', 0, 38);
    g.restore();
  }),
  alt_art_1: () => C(512, 640, (g, w, h) => {
    g.fillStyle = '#2c5a78'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8c15e'; g.beginPath(); g.arc(w * 0.5, h * 0.34, 90, 0, 7); g.fill();
    g.fillStyle = '#24465c'; g.beginPath(); g.moveTo(0, h * 0.62); g.quadraticCurveTo(w * 0.3, h * 0.45, w * 0.6, h * 0.62); g.quadraticCurveTo(w * 0.85, h * 0.48, w, h * 0.60); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.fillStyle = '#d95b4e'; g.beginPath(); g.ellipse(w * 0.5, h * 0.72, 110, 48, 0, 0, 7); g.fill();
    g.strokeStyle = '#1c1410'; g.lineWidth = 8; g.stroke();
  }),
  alt_art_2: () => C(512, 640, (g, w, h) => {
    g.fillStyle = '#e8d6b2'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#3a6646'; g.fillRect(0, h * 0.62, w, h * 0.38);
    g.fillStyle = '#c84a3c'; g.beginPath(); g.arc(w * 0.42, h * 0.48, 72, 0, 7); g.fill(); g.strokeStyle = '#1c1410'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#f2be42'; g.beginPath(); g.arc(w * 0.62, h * 0.54, 62, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#5382ba'; g.beginPath(); g.ellipse(w * 0.5, h * 0.68, 120, 42, 0, 0, 7); g.fill(); g.stroke();
  }),
  alt_art_3: () => C(512, 640, (g, w, h) => {
    g.fillStyle = '#4e3c6b'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2b850'; g.beginPath(); g.ellipse(w * 0.5, h * 0.30, 62, 62, 0, 0, 7); g.fill(); g.strokeStyle = '#1c1410'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#e8edf2'; g.fillRect(w * 0.34, h * 0.44, w * 0.32, h * 0.42); g.strokeRect(w * 0.34, h * 0.44, w * 0.32, h * 0.42);
    g.fillStyle = '#d14f44'; g.fillRect(w * 0.24, h * 0.52, w * 0.52, 42); g.strokeRect(w * 0.24, h * 0.52, w * 0.52, 42);
  }),
  sign_salon: () => signBox(1024, 280, '#2c2038', '#e5c158', ['SALON CARRÉ'], 'LOUVRE • PARIS • 1911', '#fff5dc', '#f2c14e'),
  sign_security: () => signBox(1024, 320, '#1f5e56', '#f2c14e', ['MUSEUM SECURITY'], '100% UNSTOPPABLE', '#fff7e0', '#6ef5a4'),
  sign_exit: () => signBox(920, 260, '#b82a34', '#f6efe0', ['EXIT'], 'DO NOT STEAL ART', '#ffffff', '#ffe56e'),
  sign_touch: () => signBox(680, 260, '#f5ecda', '#d4a640', ["DON'T TOUCH"], '(SERIOUSLY)', '#241a16', '#b82a34'),
  sign_flash: () => signBox(680, 260, '#28324f', '#f2c14e', ['NO FLASH'], 'THANK YOU', '#ffffff', '#7cc4ff'),
  sign_closet_box: () => signBox(512, 240, '#e8d7b8', '#7a5230', ['SOUVENIRS'], 'PARIS 1911', '#3b2416', '#b82a34'),
};
