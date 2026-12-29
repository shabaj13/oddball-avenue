import * as THREE from 'three';

function makeTex(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1,
  isLinear = false,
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
  t.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  return t;
}

export const TOON_RAMP = (() => {
  const d = new Uint8Array([148, 152, 168, 255, 186, 188, 200, 255, 224, 224, 232, 255, 248, 246, 244, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 5, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
})();

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildVineTextures() {
  // 1. Polished Speckled Supermarket Terrazzo Tile
  const terrazzoTile = makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(11);
    g.fillStyle = '#ECE8DF';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1100; i++) {
      const cols = ['#C9C2B5', '#D6CDB9', '#A8A298', '#FAF7F0', '#9EA8B0'];
      g.fillStyle = cols[Math.floor(rnd() * cols.length)];
      g.beginPath();
      g.arc(rnd() * w, rnd() * h, 1.2 + rnd() * 2.8, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = 'rgba(70,66,58,0.28)';
    g.lineWidth = 3;
    for (let p = 0; p <= w; p += 128) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
    }
  }, 5, 6);

  // 2. Real Weathered Multi-Tone Brick + Mortar Bump (plus Upper Windowed Townhouse Facade!)
  const brickDiff = makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(22);
    g.fillStyle = '#B8B0A4';
    g.fillRect(0, 0, w, h);
    const bh = 28;
    const bw = 64;
    for (let row = 0; row < h / bh; row++) {
      const y = row * bh + 2;
      const off = (row % 2) * (bw * 0.5);
      for (let col = -1; col <= w / bw; col++) {
        const x = col * bw + off + 2;
        const shade = Math.floor(rnd() * 34 - 17);
        const r = Math.min(255, Math.max(80, 166 + shade));
        const gr = Math.min(255, Math.max(40, 74 + Math.floor(shade * 0.5)));
        const b = Math.min(255, Math.max(35, 58 + Math.floor(shade * 0.4)));
        g.fillStyle = `rgb(${r},${gr},${b})`;
        g.fillRect(x, y, bw - 4, bh - 4);
        g.fillStyle = 'rgba(20,10,8,0.11)';
        for (let k = 0; k < 5; k++) {
          g.fillRect(x + rnd() * (bw - 8), y + rnd() * (bh - 8), 4, 3);
        }
      }
    }
  }, 3, 2);

  const brickBump = makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(23);
    g.fillStyle = '#383838';
    g.fillRect(0, 0, w, h);
    const bh = 28;
    const bw = 64;
    for (let row = 0; row < h / bh; row++) {
      const y = row * bh + 2;
      const off = (row % 2) * (bw * 0.5);
      for (let col = -1; col <= w / bw; col++) {
        const x = col * bw + off + 2;
        const v = 195 + Math.floor(rnd() * 40);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, bw - 4, bh - 4);
      }
    }
  }, 3, 2, true);

  // Detailed Windowed Townhouse Upper Brick Wall (stone lintels, sash panes, shutters, warm lit rooms inside!)
  const townhouseBrickDiff = makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(29);
    g.fillStyle = '#B8B0A4';
    g.fillRect(0, 0, w, h);
    for (let row = 0; row < h / 24; row++) {
      const y = row * 24 + 2;
      const off = (row % 2) * 28;
      for (let col = -1; col <= w / 56; col++) {
        const x = col * 56 + off + 2;
        const sh = Math.floor(rnd() * 28 - 14);
        g.fillStyle = `rgb(${164 + sh},${76 + Math.floor(sh * 0.5)},${60 + Math.floor(sh * 0.4)})`;
        g.fillRect(x, y, 52, 20);
      }
    }
    // Decorative horizontal stone trim band
    g.fillStyle = '#DDD5C7';
    g.fillRect(0, 240, w, 22);
    g.fillStyle = '#C3B9A8';
    g.fillRect(0, 258, w, 4);
    // Two Detailed Recessed Apartment Windows on Upper Half + Stone Sills + Shutters
    for (const wx of [76, 304]) {
      g.fillStyle = '#DDD5C7'; // header lintel
      g.fillRect(wx - 10, 44, 152, 22);
      g.fillRect(wx - 12, 208, 156, 16); // sill
      g.fillStyle = '#2F463B'; // wooden exterior shutters
      g.fillRect(wx - 34, 66, 26, 142);
      g.fillRect(wx + 140, 66, 26, 142);
      g.fillStyle = '#232C36'; // window interior shadow + warm room lamp reflection
      g.fillRect(wx, 66, 132, 142);
      const rg = g.createRadialGradient(wx + 66, 138, 10, wx + 66, 138, 72);
      rg.addColorStop(0, '#FFE4A3');
      rg.addColorStop(1, '#3D4C5E');
      g.fillStyle = rg;
      g.fillRect(wx + 6, 72, 120, 130);
      g.fillStyle = '#F2EFE6'; // crisp sash muntins
      g.fillRect(wx + 63, 66, 6, 142);
      g.fillRect(wx, 134, 132, 6);
    }
  });

  // 3. Detailed Grocery Product Strip (printed colorful cereal boxes & cans for aisle shelves!)
  const groceryShelfArt = makeTex(512, 128, (g, w, h) => {
    const brands = [
      ['#D62828', '#FFE066', 'CRUNCH'],
      ['#2678B8', '#FFFFFF', 'ODD Os'],
      ['#2A9D8F', '#F4D03F', 'CHIPS!'],
      ['#E76F51', '#FFF8E7', 'SOUP'],
      ['#6A28C6', '#FFCA3A', 'SNACKS'],
      ['#388E3C', '#FFFFFF', 'CRISPS'],
    ];
    const bw = Math.floor(w / 6);
    brands.forEach(([bg, fg, lbl], i) => {
      const x = i * bw;
      g.fillStyle = bg;
      g.fillRect(x + 3, 6, bw - 6, h - 12);
      g.fillStyle = fg;
      g.fillRect(x + 10, 26, bw - 20, 46);
      g.fillStyle = '#181A20';
      g.font = 'bold 15px sans-serif';
      g.textAlign = 'center';
      g.fillText(lbl, x + bw * 0.5, 55);
      g.fillStyle = '#FFFFFF';
      g.font = 'bold 12px monospace';
      g.fillText('$3.99', x + bw * 0.5, 102);
    });
  }, 2, 1);

  // 4. Realistic Dense Oak Leaf Canopy + Deep Bark Texture & Bump Maps (NO plain sphere blobs!)
  const foliageDiff = makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(91);
    g.fillStyle = '#2B5420';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      const cols = ['#386B29', '#4A8236', '#5A9642', '#26491C', '#6BA84E'];
      g.fillStyle = cols[Math.floor(rnd() * cols.length)];
      g.beginPath();
      g.ellipse(rnd() * w, rnd() * h, 8 + rnd() * 14, 5 + rnd() * 9, rnd() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  }, 2, 2);

  const foliageBump = makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(92);
    g.fillStyle = '#555555';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      const v = 90 + Math.floor(rnd() * 155);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.beginPath();
      g.ellipse(rnd() * w, rnd() * h, 8 + rnd() * 14, 5 + rnd() * 9, rnd() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  }, 2, 2, true);

  // 5. Realistic Wet Aggregate Asphalt Road + Micro Bump
  const asphaltDiff = makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(33);
    g.fillStyle = '#2D3139';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3600; i++) {
      const v = 34 + Math.floor(rnd() * 44);
      g.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      g.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
    g.strokeStyle = 'rgba(18,20,24,0.45)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(40, 90); g.lineTo(155, 165); g.lineTo(290, 152); g.lineTo(440, 230);
    g.stroke();
  }, 4, 3);

  const asphaltBump = makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(34);
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) {
      const v = 80 + Math.floor(rnd() * 120);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
  }, 4, 3, true);

  // 6. Concrete Sidewalk Slabs + Expansion Joints
  const sidewalkDiff = makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(44);
    g.fillStyle = '#CAC5BA';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      const v = 165 + Math.floor(rnd() * 45);
      g.fillStyle = `rgb(${v},${v - 3},${v - 8})`;
      g.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
    g.strokeStyle = 'rgba(65,62,56,0.48)';
    g.lineWidth = 4;
    for (let p = 0; p <= w; p += 128) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke();
    }
  }, 4, 3);

  // 7. Realistic Polished Granite Countertop (Kitchen Zone 3)
  const graniteDiff = makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(55);
    g.fillStyle = '#ECE9E3';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3800; i++) {
      const pick = rnd();
      g.fillStyle = pick < 0.35 ? 'rgba(60,64,72,0.55)'
        : pick < 0.7 ? 'rgba(138,136,130,0.45)'
        : 'rgba(255,255,255,0.75)';
      g.beginPath();
      g.arc(rnd() * w, rnd() * h, 0.8 + rnd() * 2.5, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = 'rgba(110,108,104,0.22)';
    g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0, 140); g.bezierCurveTo(160, 220, 320, 90, 512, 260); g.stroke();
  }, 2, 1);

  // 8. Real Stained Cedar Wood Grain + Plank Grooves + Bump Map
  const woodDiff = makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(66);
    g.fillStyle = '#9E683B';
    g.fillRect(0, 0, w, h);
    const pw = 64;
    for (let col = 0; col < w / pw; col++) {
      const tone = Math.floor(rnd() * 24 - 12);
      g.fillStyle = `rgb(${156 + tone},${102 + Math.floor(tone * 0.7)},${58 + Math.floor(tone * 0.5)})`;
      g.fillRect(col * pw + 2, 0, pw - 4, h);
      g.strokeStyle = 'rgba(54,30,12,0.24)';
      g.lineWidth = 1.5;
      for (let s = 0; s < 16; s++) {
        const gx = col * pw + 6 + rnd() * (pw - 12);
        g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx + (rnd() - 0.5) * 6, h); g.stroke();
      }
      g.fillStyle = '#4B2B15';
      g.fillRect(col * pw, 0, 3, h);
    }
  }, 3, 1);

  const woodBump = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#C8C8C8';
    g.fillRect(0, 0, w, h);
    for (let col = 0; col < 8; col++) {
      g.fillStyle = '#383838';
      g.fillRect(col * 64, 0, 4, h);
    }
  }, 3, 1, true);

  // 9. Carved Limestone Fountain Texture + Flagstone Plaza + Grass
  const stonePlazaDiff = makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(77);
    g.fillStyle = '#837F78';
    g.fillRect(0, 0, w, h);
    const cw = w / 6, ch = h / 6;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const off = (r % 2) * (cw * 0.45);
        const v = 165 + Math.floor(rnd() * 34 - 17);
        g.fillStyle = `rgb(${v},${v - 6},${v - 14})`;
        g.fillRect((c * cw + off) % w + 3, r * ch + 3, cw - 6, ch - 6);
      }
    }
  }, 4, 4);

  const stonePlazaBump = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#454545';
    g.fillRect(0, 0, w, h);
    const cw = w / 6, ch = h / 6;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const off = (r % 2) * (cw * 0.45);
        g.fillStyle = '#DFDFDF';
        g.fillRect((c * cw + off) % w + 3, r * ch + 3, cw - 6, ch - 6);
      }
    }
  }, 4, 4, true);

  const limestoneTex = makeTex(256, 256, (g, w, h) => {
    const rnd = seededRand(79);
    g.fillStyle = '#D9D3C7';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      const v = 188 + Math.floor(rnd() * 44 - 22);
      g.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
      g.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
  }, 2, 2);

  const grassDiff = makeTex(512, 512, (g, w, h) => {
    const rnd = seededRand(88);
    g.fillStyle = '#4E8C3B';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3800; i++) {
      const pick = rnd();
      g.fillStyle = pick < 0.35 ? '#3D752D' : pick < 0.72 ? '#5CA146' : '#73B854';
      g.fillRect(rnd() * w, rnd() * h, 2, 7);
    }
  }, 6, 6);

  const whiteSubwayTile = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#F7F5EE';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#CFCBC0';
    g.lineWidth = 3;
    const bh = 32, bw = 64;
    for (let r = 0; r < h / bh; r++) {
      const off = (r % 2) * 32;
      for (let c = -1; c <= w / bw; c++) {
        g.strokeRect(c * bw + off, r * bh, bw, bh);
      }
    }
  }, 3, 2);

  const freeSampleSign = makeTex(256, 160, (g, w, h) => {
    g.fillStyle = '#FFFDF5'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#D92B2B'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#D92B2B'; g.font = 'bold 28px sans-serif'; g.textAlign = 'center';
    g.fillText('FREE SAMPLES', w * 0.5, 62);
    g.fillStyle = '#181A20'; g.font = 'bold 24px sans-serif';
    g.fillText('TAKE ONE ONLY!', w * 0.5, 114);
  });

  const aisleSign = makeTex(256, 128, (g, w, h) => {
    g.fillStyle = '#184E3B'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#F4D03F'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#F4D03F'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center';
    g.fillText('AISLE 4', w * 0.5, 52);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 24px sans-serif';
    g.fillText('SNACKS & CHEESE', w * 0.5, 96);
  });

  const busMapSign = makeTex(256, 320, (g, w, h) => {
    g.fillStyle = '#F4F7FA'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0077E6'; g.fillRect(0, 0, w, 64);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 28px sans-serif'; g.textAlign = 'center';
    g.fillText('METRO BUS 42', w * 0.5, 42);
    g.strokeStyle = '#E62E2D'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(45, 100); g.lineTo(120, 175); g.lineTo(205, 150); g.lineTo(215, 270); g.stroke();
    g.fillStyle = '#181A20';
    for (const [dx, dy] of [[45, 100], [120, 175], [205, 150], [215, 270]]) {
      g.beginPath(); g.arc(dx, dy, 10, 0, Math.PI * 2); g.fill();
    }
  });

  const phoneVenmoZero = makeTex(256, 384, (g, w, h) => {
    g.fillStyle = '#10141D'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1C85E8'; g.fillRect(16, 20, w - 32, 68);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center';
    g.fillText('PAYBALANCE', w * 0.5, 64);
    g.fillStyle = '#FF3E4D'; g.font = 'bold 54px monospace';
    g.fillText('$0.00', w * 0.5, 188);
    g.fillStyle = '#B8C4D4'; g.font = 'bold 22px sans-serif';
    g.fillText('PENDING FROM:', w * 0.5, 245);
    g.fillStyle = '#FFD147'; g.font = 'bold 26px sans-serif';
    g.fillText('RICHIE RICH ($0)', w * 0.5, 286);
    g.fillStyle = '#E62E2D'; g.fillRect(36, 316, w - 72, 42);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 22px sans-serif';
    g.fillText('DECLINED / SCAM', w * 0.5, 344);
  });

  const pizzaBoxTex = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#F7F3E8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#D92B2B'; g.lineWidth = 14; g.strokeRect(12, 12, w - 24, h - 24);
    g.fillStyle = '#D92B2B'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center';
    g.fillText('ODDBALL', w * 0.5, 108);
    g.fillStyle = '#1E823C'; g.font = 'bold 42px sans-serif';
    g.fillText('PIZZA!', w * 0.5, 162);
  });

  const awningStripeTex = makeTex(256, 128, (g, w, h) => {
    for (let x = 0; x < w; x += 32) {
      g.fillStyle = ((x / 32) % 2 === 0) ? '#265888' : '#F4EFE4';
      g.fillRect(x, 0, 32, h);
    }
  });

  const leatherSeat = makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#382B26'; g.fillRect(0, 0, w, h);
  });

  const dashGauge = makeTex(256, 96, (g, w, h) => {
    g.fillStyle = '#181A22'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#53D4FF';
    g.beginPath(); g.arc(64, 48, 28, 0, Math.PI * 2); g.fill();
  });

  return {
    terrazzoTile,
    brickDiff,
    brickBump,
    townhouseBrickDiff,
    groceryShelfArt,
    foliageDiff,
    foliageBump,
    asphaltDiff,
    asphaltBump,
    sidewalkDiff,
    graniteDiff,
    woodDiff,
    woodBump,
    stonePlazaDiff,
    stonePlazaBump,
    limestoneTex,
    grassDiff,
    whiteSubwayTile,
    freeSampleSign,
    aisleSign,
    busMapSign,
    phoneVenmoZero,
    pizzaBoxTex,
    awningStripeTex,
    leatherSeat,
    dashGauge,
  };
}
