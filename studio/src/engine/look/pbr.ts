import * as THREE from 'three';

export type PBRSet = {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
};

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  repX: number,
  repY: number,
  isLinear: boolean,
): THREE.CanvasTexture {
  if (typeof document === 'undefined') return null as any;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = isLinear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repX, repY);
  return t;
}

/** Weathered asphalt with tar micro-cracks, stone aggregate, and sheen puddles (roughnessMap 0.35..0.92). */
export function pbrAsphalt(repX = 4, repY = 4): PBRSet {
  const map = makeCanvas(1024, 1024, (g, w, h) => {
    const r = seededRand(101);
    g.fillStyle = '#363A44';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 18000; i++) {
      const v = 34 + Math.floor(r() * 48);
      g.fillStyle = `rgb(${v},${v + 2},${v + 8})`;
      g.fillRect(r() * w, r() * h, 1 + r() * 2.6, 1 + r() * 2.6);
    }
    // Subtle dark tire polish lanes + weathered bitumen cracks + fine stone chips
    g.fillStyle = 'rgba(18,20,26,0.24)';
    g.fillRect(0, 180, w, 150);
    g.fillRect(0, 640, w, 150);
    g.strokeStyle = 'rgba(14,15,20,0.68)';
    g.lineWidth = 3;
    for (let c = 0; c < 12; c++) {
      let cx = r() * w;
      let cy = r() * h;
      g.beginPath();
      g.moveTo(cx, cy);
      for (let s = 0; s < 6; s++) {
        cx += (r() - 0.5) * 130;
        cy += (r() - 0.5) * 130;
        g.lineTo(cx, cy);
      }
      g.stroke();
    }
  }, repX, repY, false);

  const roughnessMap = makeCanvas(1024, 1024, (g, w, h) => {
    const r = seededRand(102);
    g.fillStyle = '#D0D0D0'; // matte aggregate base
    g.fillRect(0, 0, w, h);
    // Damp/worn tire sheen bands & glossy tar patches catching sky reflections
    for (let p = 0; p < 22; p++) {
      const px = r() * w;
      const py = r() * h;
      const rad = 60 + r() * 140;
      const gr = g.createRadialGradient(px, py, 8, px, py, rad);
      gr.addColorStop(0, 'rgba(72,72,72,0.88)');
      gr.addColorStop(1, 'rgba(208,208,208,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(px, py, rad, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 6400; i++) {
      const v = 135 + Math.floor(r() * 110);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(r() * w, r() * h, 2, 2);
    }
  }, repX, repY, true);

  const bumpMap = makeCanvas(1024, 1024, (g, w, h) => {
    const r = seededRand(103);
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16000; i++) {
      const v = 64 + Math.floor(r() * 136);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(r() * w, r() * h, 2.2, 2.2);
    }
  }, repX, repY, true);

  return {map, roughnessMap, bumpMap};
}

/** Concrete flagstone sidewalk with recessed expansion joints & edge grit. */
export function pbrSidewalk(repX = 4, repY = 4): PBRSet {
  const map = makeCanvas(512, 512, (g, w, h) => {
    const r = seededRand(201);
    g.fillStyle = '#B8B1A6';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        const shade = Math.floor((r() - 0.5) * 14);
        g.fillStyle = `rgb(${182 + shade},${175 + shade},${164 + shade})`;
        g.fillRect(x * 256 + 4, y * 256 + 4, 248, 248);
      }
    }
    for (let i = 0; i < 4200; i++) {
      const v = 135 + Math.floor(r() * 68);
      g.fillStyle = `rgba(${v},${v - 3},${v - 8},0.35)`;
      g.fillRect(r() * w, r() * h, 2, 2);
    }
    g.strokeStyle = 'rgba(72,68,62,0.55)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(256, 0); g.lineTo(256, h);
    g.moveTo(0, 256); g.lineTo(w, 256);
    g.stroke();
  }, repX, repY, false);

  const roughnessMap = makeCanvas(512, 512, (g, w, h) => {
    const r = seededRand(202);
    g.fillStyle = '#C8C8C8';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2000; i++) {
      const v = 170 + Math.floor(r() * 65);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(r() * w, r() * h, 3, 3);
    }
  }, repX, repY, true);

  const bumpMap = makeCanvas(512, 512, (g, w, h) => {
    const r = seededRand(203);
    g.fillStyle = '#949494';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
      const v = 115 + Math.floor(r() * 50);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(r() * w, r() * h, 2, 2);
    }
    g.strokeStyle = '#303030';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(256, 0); g.lineTo(256, h);
    g.moveTo(0, 256); g.lineTo(w, 256);
    g.stroke();
  }, repX, repY, true);

  return {map, roughnessMap, bumpMap};
}

/** Weathered clay brick wall with recessed gritty mortar & baked clay sheen variation. */
export function pbrBrick(repX = 3, repY = 2, baseRgb: [number, number, number] = [166, 78, 56]): PBRSet {
  const bh = 52;
  const bw = 112;
  const map = makeCanvas(1024, 1024, (g, w, h) => {
    const r = seededRand(301);
    g.fillStyle = '#9D9386'; // aged sandy mortar
    g.fillRect(0, 0, w, h);
    for (let row = 0; row < h / bh; row++) {
      const y = row * bh + 5;
      const off = (row % 2) * (bw * 0.5);
      for (let col = -1; col <= w / bw; col++) {
        const x = col * bw + off + 5;
        const j = Math.floor((r() - 0.5) * 38);
        const dark = r() > 0.85 ? -18 : 0; // burnt kiln bricks
        const rr = Math.min(240, Math.max(55, baseRgb[0] + j + dark));
        const gg = Math.min(220, Math.max(32, baseRgb[1] + Math.floor((j + dark) * 0.65)));
        const bb = Math.min(200, Math.max(26, baseRgb[2] + Math.floor((j + dark) * 0.45)));
        g.fillStyle = `rgb(${rr},${gg},${bb})`;
        g.fillRect(x, y, bw - 9, bh - 9);
        // Micro-pitting & weathered brick face texture
        for (let k = 0; k < 14; k++) {
          g.fillStyle = k % 2 === 0 ? 'rgba(20,10,5,0.12)' : 'rgba(255,235,210,0.08)';
          g.fillRect(x + r() * (bw - 14), y + r() * (bh - 14), 4 + r() * 8, 2 + r() * 3);
        }
        g.fillStyle = 'rgba(255,245,230,0.10)';
        g.fillRect(x, y, bw - 9, 4);
      }
    }
    // Subtle organic ambient stain gradient near lower edge
    const gr = g.createLinearGradient(0, h * 0.7, 0, h);
    gr.addColorStop(0, 'rgba(30,28,22,0)');
    gr.addColorStop(1, 'rgba(30,28,22,0.16)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  }, repX, repY, false);

  const roughnessMap = makeCanvas(1024, 1024, (g, w, h) => {
    const r = seededRand(302);
    g.fillStyle = '#F5F5F5'; // very rough sandy mortar
    g.fillRect(0, 0, w, h);
    for (let row = 0; row < h / bh; row++) {
      const y = row * bh + 5;
      const off = (row % 2) * (bw * 0.5);
      for (let col = -1; col <= w / bw; col++) {
        const x = col * bw + off + 5;
        const v = 148 + Math.floor(r() * 52);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, bw - 9, bh - 9);
      }
    }
  }, repX, repY, true);

  const bumpMap = makeCanvas(1024, 1024, (g, w, h) => {
    const r = seededRand(303);
    g.fillStyle = '#3A3A3A'; // deep recessed mortar
    g.fillRect(0, 0, w, h);
    for (let row = 0; row < h / bh; row++) {
      const y = row * bh + 5;
      const off = (row % 2) * (bw * 0.5);
      for (let col = -1; col <= w / bw; col++) {
        const x = col * bw + off + 5;
        const v = 190 + Math.floor(r() * 55);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, bw - 9, bh - 9);
        for (let k = 0; k < 8; k++) {
          g.fillStyle = '#888888';
          g.fillRect(x + r() * (bw - 14), y + r() * (bh - 14), 5, 3);
        }
      }
    }
  }, repX, repY, true);

  return {map, roughnessMap, bumpMap};
}

/** Satin-varnished cafe / patio wood planks with woodgrain roughness streaks. */
export function pbrWood(repX = 2, repY = 2, baseHex = '#9E683B'): PBRSet {
  const map = makeCanvas(512, 512, (g, w, h) => {
    const r = seededRand(401);
    g.fillStyle = baseHex;
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      g.fillStyle = `rgba(0,0,0,${(r() * 0.14).toFixed(3)})`;
      g.fillRect(0, y, w, 64);
      g.fillStyle = 'rgba(28,14,4,0.45)';
      g.fillRect(0, y + 61, w, 3);
    }
    for (let i = 0; i < 380; i++) {
      g.strokeStyle = r() > 0.5 ? 'rgba(42,20,6,0.18)' : 'rgba(235,190,140,0.12)';
      g.lineWidth = 1 + r() * 2;
      const y = r() * h;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 14, w * 0.7, y + (r() - 0.5) * 14, w, y);
      g.stroke();
    }
  }, repX, repY, false);

  const roughnessMap = makeCanvas(512, 512, (g, w, h) => {
    const r = seededRand(402);
    g.fillStyle = '#9E9E9E'; // satin varnish (~0.62)
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      const v = 105 + Math.floor(r() * 90);
      g.strokeStyle = `rgb(${v},${v},${v})`;
      g.lineWidth = 1 + r() * 2;
      const y = r() * h;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
  }, repX, repY, true);

  const bumpMap = makeCanvas(512, 512, (g, w, h) => {
    const r = seededRand(403);
    g.fillStyle = '#A0A0A0';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      g.fillStyle = '#383838';
      g.fillRect(0, y + 61, w, 3);
    }
    for (let i = 0; i < 240; i++) {
      const v = 120 + Math.floor(r() * 60);
      g.strokeStyle = `rgb(${v},${v},${v})`;
      g.lineWidth = 1;
      const y = r() * h;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
  }, repX, repY, true);

  return {map, roughnessMap, bumpMap};
}

/** Sun-dappled oak foliage clusters + leaf relief bump. */
export function pbrFoliage(repX = 2, repY = 2): PBRSet {
  const map = makeCanvas(1024, 1024, (g, w, h) => {
    const r = seededRand(501);
    g.fillStyle = '#1E4619';
    g.fillRect(0, 0, w, h);
    const tones = ['#1D4217', '#2B5B23', '#3E7A30', '#54963D', '#6CAF4B', '#83C35A'];
    for (let i = 0; i < 2200; i++) {
      g.fillStyle = tones[Math.floor(r() * tones.length)];
      g.save();
      g.translate(r() * w, r() * h);
      g.rotate(r() * Math.PI * 2);
      g.beginPath();
      g.ellipse(0, 0, 12 + r() * 18, 6 + r() * 9, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }, repX, repY, false);

  const roughnessMap = makeCanvas(1024, 1024, (g, w, h) => {
    const r = seededRand(502);
    g.fillStyle = '#B8B8B8';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1000; i++) {
      const v = 128 + Math.floor(r() * 90);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.beginPath();
      g.arc(r() * w, r() * h, 10 + r() * 14, 0, Math.PI * 2);
      g.fill();
    }
  }, repX, repY, true);

  const bumpMap = makeCanvas(1024, 1024, (g, w, h) => {
    const r = seededRand(503);
    g.fillStyle = '#404040';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      const v = 125 + Math.floor(r() * 125);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.beginPath();
      g.arc(r() * w, r() * h, 10 + r() * 14, 0, Math.PI * 2);
      g.fill();
    }
  }, repX, repY, true);

  return {map, roughnessMap, bumpMap};
}

/** Polished speckled terrazzo tile (glossy stone aggregate + matte grout lines). */
export function pbrTerrazzo(repX = 4, repY = 4): PBRSet {
  const map = makeCanvas(512, 512, (g, w, h) => {
    const r = seededRand(601);
    g.fillStyle = '#EDE8DE';
    g.fillRect(0, 0, w, h);
    const chips = ['#C6BFB1', '#D6CDB9', '#9EA7AE', '#FCF9F2', '#B59B7C'];
    for (let i = 0; i < 1200; i++) {
      g.fillStyle = chips[Math.floor(r() * chips.length)];
      g.beginPath();
      g.arc(r() * w, r() * h, 1.2 + r() * 3.0, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = 'rgba(72,68,60,0.34)';
    g.lineWidth = 3;
    for (let p = 0; p <= w; p += 128) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
    }
  }, repX, repY, false);

  const roughnessMap = makeCanvas(512, 512, (g, w, h) => {
    g.fillStyle = '#484848'; // glossy polished floor (~0.28)
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#E6E6E6'; // matte grout lines (~0.90)
    g.lineWidth = 4;
    for (let p = 0; p <= w; p += 128) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
    }
  }, repX, repY, true);

  const bumpMap = makeCanvas(512, 512, (g, w, h) => {
    g.fillStyle = '#C0C0C0';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#505050';
    g.lineWidth = 4;
    for (let p = 0; p <= w; p += 128) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
    }
  }, repX, repY, true);

  return {map, roughnessMap, bumpMap};
}
