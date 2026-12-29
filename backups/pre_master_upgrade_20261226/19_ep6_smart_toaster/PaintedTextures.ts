import * as THREE from 'three';

const INK = '#121118';

function makeTex(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1,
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
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  return t;
}

// Richer, warmer 5-step studio cel ramp so white heads stay crisp & shadows read warm-plum (never muddy gray!)
export const TOON_RAMP = (() => {
  const d = new Uint8Array([174, 170, 188, 255, 206, 202, 214, 255, 234, 230, 236, 255, 250, 248, 246, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 5, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
})();

export function buildDinerTextures() {
  // 1. Glossy Waxed Retro Black-and-Cream Diner Checker Tile Floor (with micro-speckle, grout bevel + PBR maps)
  const checkerFloor = makeTex(512, 512, (g, w, h) => {
    const s = w * 0.25;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const isCream = (x + y) % 2 === 0;
        g.fillStyle = isCream ? '#EFE4CF' : '#232836';
        g.fillRect(x * s, y * s, s, s);
        // Subtle marbled terrazzo flecks
        for (let k = 0; k < 40; k++) {
          const fx = x * s + ((k * 37 + x * 19 + y * 53) % (s - 8)) + 4;
          const fy = y * s + ((k * 71 + y * 29 + x * 13) % (s - 8)) + 4;
          g.fillStyle = isCream ? 'rgba(130,115,96,0.14)' : 'rgba(140,158,196,0.12)';
          g.fillRect(fx, fy, 4, 3);
        }
        // Subtle dark grout bevel
        g.strokeStyle = 'rgba(14,14,22,0.34)';
        g.lineWidth = 4;
        g.strokeRect(x * s + 2, y * s + 2, s - 4, s - 4);
      }
    }
  }, 6, 5);

  const floorRough = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#525252'; // waxed glossy vinyl (~0.32 roughness)
    g.fillRect(0, 0, w, h);
    const s = w * 0.25;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        g.strokeStyle = '#C8C8C8'; // rougher grout lines
        g.lineWidth = 7;
        g.strokeRect(x * s, y * s, s, s);
        // Subtle scuff patches
        for (let k = 0; k < 18; k++) {
          const fx = x * s + ((k * 53 + x * 23) % (s - 12)) + 6;
          const fy = y * s + ((k * 41 + y * 31) % (s - 12)) + 6;
          g.fillStyle = k % 2 ? 'rgba(135,135,135,0.28)' : 'rgba(60,60,60,0.22)';
          g.fillRect(fx, fy, 16, 6);
        }
      }
    }
  }, 6, 5);

  // Retro Speckled Boomerang/Terrazzo Formica Tabletop
  const formicaTex = makeTex(512, 256, (g, w, h) => {
    g.fillStyle = '#F7EFE0';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const px = (i * 97) % w;
      const py = (i * 53) % h;
      g.fillStyle = i % 5 === 0 ? 'rgba(218,162,74,0.24)'
        : i % 3 === 0 ? 'rgba(61,166,168,0.18)'
        : i % 2 === 0 ? 'rgba(210,88,78,0.14)'
        : 'rgba(155,142,126,0.14)';
      g.fillRect(px, py, (i % 4) + 2, 2);
    }
    g.strokeStyle = 'rgba(180,165,145,0.28)';
    g.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const bx = (i * 89 + 20) % w;
      const by = (i * 61 + 25) % h;
      g.beginPath();
      g.arc(bx, by, 10, 0.2, 1.8);
      g.stroke();
    }
  }, 2, 1);

  // Soft Radial Contact Shadow Texture
  const softShadow = makeTex(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.48);
    gr.addColorStop(0, 'rgba(18, 14, 30, 0.62)');
    gr.addColorStop(0.55, 'rgba(18, 14, 30, 0.28)');
    gr.addColorStop(1, 'rgba(18, 14, 30, 0.0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });

  // Soft Vertical Lamp Cone Light Shaft Texture
  const lampCone = makeTex(128, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(255, 224, 156, 0.34)');
    gr.addColorStop(0.45, 'rgba(255, 210, 130, 0.14)');
    gr.addColorStop(1, 'rgba(255, 200, 120, 0.0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in';
    const hg = g.createLinearGradient(0, 0, w, 0);
    hg.addColorStop(0, 'rgba(0,0,0,0)');
    hg.addColorStop(0.5, 'rgba(0,0,0,1)');
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = hg;
    g.fillRect(0, 0, w, h);
  });

  // 2. Warm Walnut Wainscoting with Carved Panel Moldings
  const boothWood = makeTex(512, 256, (g, w, h) => {
    g.fillStyle = '#9E6138';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 128) {
      g.fillStyle = '#864E2A';
      g.fillRect(x + 14, 38, 100, h - 54);
      g.strokeStyle = '#522C16';
      g.lineWidth = 4;
      g.strokeRect(x + 14, 38, 100, h - 54);
    }
    g.fillStyle = '#BA7A4B';
    g.fillRect(0, 0, w, 28);
    g.strokeStyle = '#4B2814';
    g.lineWidth = 4;
    g.strokeRect(0, 0, w, 28);
  }, 2, 1);

  // 3. Glossy Red/Teal & Cream Diner Subway Tile Backsplash Wall (replaces plain beige walls!)
  const dinerSubwayWall = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#FFF6E6';
    g.fillRect(0, 0, w, h);
    const bh = 32;
    const bw = 64;
    g.strokeStyle = '#DDD0BC';
    g.lineWidth = 2.5;
    for (let row = 0; row < h / bh; row++) {
      const y = row * bh;
      const off = (row % 2) * (bw * 0.5);
      for (let col = -1; col <= w / bw; col++) {
        g.strokeRect(col * bw + off, y, bw, bh);
      }
    }
    // Classic 1950s Red + Teal Checker Band across center of backsplash
    const bandY = h - 96;
    for (let cx = 0; cx < w; cx += 32) {
      g.fillStyle = ((cx / 32) % 2 === 0) ? '#D93B3B' : '#FAF3E6';
      g.fillRect(cx, bandY, 32, 32);
      g.fillStyle = ((cx / 32) % 2 === 0) ? '#FAF3E6' : '#2DA8AA';
      g.fillRect(cx, bandY + 32, 32, 32);
    }
    g.fillStyle = '#C8D2DE';
    g.fillRect(0, bandY - 8, w, 8);
    g.fillRect(0, bandY + 64, w, 8);
    g.strokeStyle = INK;
    g.lineWidth = 2.5;
    g.strokeRect(0, bandY - 8, w, 80);
  }, 3, 1);

  // 4. Glowing Neon "ODD DINER" Signboard
  const neonDinerSign = makeTex(512, 256, (g, w, h) => {
    g.fillStyle = '#181A28';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#FF4F7B';
    g.lineWidth = 10;
    g.strokeRect(16, 16, w - 32, h - 32);
    g.strokeStyle = '#58E8FF';
    g.lineWidth = 4.5;
    g.strokeRect(28, 28, w - 56, h - 56);
    g.fillStyle = '#FFD94A';
    g.font = 'bold 68px sans-serif';
    g.textAlign = 'center';
    g.fillText('ODD DINER', w * 0.5, 122);
    g.fillStyle = '#72F7FF';
    g.font = 'bold 32px sans-serif';
    g.fillText('★ OPEN 24 HOURS ★', w * 0.5, 184);
  });

  // 5. Chrome-Framed Wall Menu Board
  const menuBoard = makeTex(512, 256, (g, w, h) => {
    g.fillStyle = '#1B2725';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#D8E0EA';
    g.lineWidth = 12;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#FFE066';
    g.font = 'bold 33px sans-serif';
    g.fillText('ODD DINER MENU', 34, 52);
    g.fillStyle = '#FFFFFF';
    g.font = 'bold 24px monospace';
    g.fillText('TRIPLE BURGER ..... $18', 34, 98);
    g.fillText('PANCAKE TOWER ..... $14', 34, 134);
    g.fillStyle = '#FF7070';
    g.fillText('RICHIE VIP MENU . $9000', 34, 174);
    g.fillStyle = '#7CE8FF';
    g.fillText('TAP WATER .......... $0', 34, 214);
  });

  // 6. Vintage Retro Diner Wall Posters & Working Analog Clock
  const posterShake = makeTex(256, 320, (g, w, h) => {
    g.fillStyle = '#FFE8B8';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#D62828';
    g.lineWidth = 10;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#D62828';
    g.font = 'bold 34px sans-serif';
    g.textAlign = 'center';
    g.fillText('BERRY', w * 0.5, 58);
    g.fillText('SHAKES', w * 0.5, 96);
    g.fillStyle = '#FF9EBB';
    g.beginPath(); g.moveTo(92, 128); g.lineTo(164, 128); g.lineTo(150, 244); g.lineTo(106, 244); g.closePath(); g.fill();
    g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#2678B8';
    g.font = 'bold 36px sans-serif';
    g.fillText('ONLY 50¢', w * 0.5, 286);
  });

  const dinerClock = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#FFF9EE';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#D93B3B';
    g.lineWidth = 18;
    g.beginPath(); g.arc(128, 128, 112, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#1D1E26';
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      g.beginPath(); g.arc(128 + Math.sin(a) * 86, 128 - Math.cos(a) * 86, 6, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = '#1D1E26'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 66); g.stroke();
    g.beginPath(); g.moveTo(128, 128); g.lineTo(176, 148); g.stroke();
  });

  // 7. Continuous 2-Part Curling Thermal Receipt (top half = itemized food, bottom half = $9,042 TOTAL!)
  const receiptTopTex = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#FDFBF4';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#D5D2C7';
    g.lineWidth = 4;
    g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = '#18181D';
    g.font = 'bold 24px monospace';
    g.textAlign = 'center';
    g.fillText('ODD DINER', w * 0.5, 36);
    g.fillText('VIP CHECK #01', w * 0.5, 66);
    g.textAlign = 'left';
    g.font = 'bold 18px monospace';
    g.fillText('MOZZ STICKS x40 . $4800', 14, 112);
    g.fillText('MEGA BURGERS x18  $2100', 14, 152);
    g.fillText('PANCAKE TOWER x8  $1200', 14, 192);
    g.fillText('MILKSHAKES x12 ... $420', 14, 232);
  });

  const receiptBottomTex = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#FDFBF4';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#D5D2C7';
    g.lineWidth = 4;
    g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = '#18181D';
    g.font = 'bold 18px monospace';
    g.fillText('GOLD NAPKINS ..... $380', 14, 42);
    g.fillText('VIP GRATUITY ..... $142', 14, 82);
    g.strokeStyle = '#18181D';
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(14, 108); g.lineTo(w - 14, 108); g.stroke();
    g.fillStyle = '#D61F26';
    g.font = 'bold 30px monospace';
    g.fillText('TOTAL: $9,042', 12, 158);
    g.fillStyle = '#18181D';
    g.font = 'bold 18px monospace';
    g.fillText('NO REFUNDS!', 66, 212);
  });

  // 8. Gingham Basket Liner (red & white checks for Mozzarella Sticks basket)
  const ginghamLiner = makeTex(128, 128, (g, w, h) => {
    const s = 32;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        g.fillStyle = (x + y) % 2 === 0 ? '#FFFFFF' : '#E23B3B';
        g.fillRect(x * s, y * s, s, s);
      }
    }
  }, 2, 2);

  // 9. Card Terminal Screens + Mr. Zero Tablet
  const terminalVip = makeTex(256, 160, (g, w, h) => {
    g.fillStyle = '#0D3624';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3FE088';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#6BFFAD';
    g.font = 'bold 30px monospace';
    g.textAlign = 'center';
    g.fillText('TAP VIP CARD', w * 0.5, 68);
    g.fillStyle = '#FFE46B';
    g.fillText('$9,042.50', w * 0.5, 116);
  });

  const terminalDeclined = makeTex(256, 160, (g, w, h) => {
    g.fillStyle = '#520B10';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#FF3846';
    g.lineWidth = 8;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#FF5C67';
    g.font = 'bold 34px monospace';
    g.textAlign = 'center';
    g.fillText('DECLINED!!', w * 0.5, 72);
    g.fillStyle = '#FFFFFF';
    g.font = 'bold 24px monospace';
    g.fillText('TRUST FROZEN', w * 0.5, 118);
  });

  const tabletZero = makeTex(256, 192, (g, w, h) => {
    g.fillStyle = '#111622';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#F2B705';
    g.lineWidth = 6;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#FF4D58';
    g.font = 'bold 26px monospace';
    g.textAlign = 'center';
    g.fillText('FUNDS LOCKED', w * 0.5, 66);
    g.fillStyle = '#63E2FF';
    g.font = 'bold 20px monospace';
    g.fillText('PARKING FINE:', w * 0.5, 114);
    g.fillStyle = '#FFD95A';
    g.fillText('$999,999.00', w * 0.5, 148);
  });

  // 10. Rich Warm Terracotta Brick Townhouse Facade across the street (calmer depth behind characters!)
  const brickFacadeTex = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#9C4D3E';
    g.fillRect(0, 0, w, h);
    // Crisp cartoon mortar lines + subtle varied brick hues
    for (let y = 0; y < h; y += 24) {
      const off = ((y / 24) % 2) * 28;
      for (let x = -28; x < w + 28; x += 56) {
        const shade = ((x * 13 + y * 29) & 15) - 7;
        g.fillStyle = `rgb(${152 + shade * 2}, ${74 + shade}, ${60 + shade})`;
        g.fillRect(x + off + 2, y + 2, 52, 20);
      }
    }
    // Warm upstairs apartment windows with cream stone lintels + glowing cozy interiors
    for (const wx of [68, 292]) {
      g.fillStyle = '#EADDC6';
      g.fillRect(wx - 10, 56, 172, 168);
      g.fillStyle = '#FFE499';
      g.fillRect(wx, 68, 152, 144);
      g.strokeStyle = INK; g.lineWidth = 5;
      g.strokeRect(wx, 68, 152, 144);
      g.beginPath(); g.moveTo(wx + 76, 68); g.lineTo(wx + 76, 212); g.stroke();
      g.beginPath(); g.moveTo(wx, 140); g.lineTo(wx + 152, 140); g.stroke();
    }
    // Ground-floor wide storefront display window
    g.fillStyle = '#F2EFE6';
    g.fillRect(36, 286, w - 72, 194);
    g.fillStyle = '#7ED0F5';
    g.fillRect(50, 298, w - 100, 170);
    g.strokeStyle = INK; g.lineWidth = 6;
    g.strokeRect(50, 298, w - 100, 170);
  });

  const awningStripeTex = makeTex(256, 128, (g, w, h) => {
    for (let x = 0; x < w; x += 32) {
      g.fillStyle = ((x / 32) % 2 === 0) ? '#E03232' : '#FAF7EF';
      g.fillRect(x, 0, 32, h);
    }
    g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(0, 0, w, h);
  });

  const asphaltRoad = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#2B303A';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#F5C443';
    g.fillRect(w * 0.45, 22, w * 0.10, 92);
    g.fillRect(w * 0.45, 148, w * 0.10, 92);
  }, 4, 2);

  const leatherSeat = makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#C83B32';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(18,17,24,0.24)';
    g.lineWidth = 3;
    for (let x = 22; x < w; x += 26) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
    }
  });

  const dashGauge = makeTex(256, 96, (g, w, h) => {
    g.fillStyle = '#181A22';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#53D4FF';
    g.beginPath(); g.arc(64, 48, 28, 0, Math.PI * 2); g.fill();
  });

  return {
    checkerFloor,
    floorRough,
    formicaTex,
    softShadow,
    lampCone,
    boothWood,
    dinerSubwayWall,
    neonDinerSign,
    menuBoard,
    posterShake,
    dinerClock,
    receiptTopTex,
    receiptBottomTex,
    ginghamLiner,
    terminalVip,
    terminalDeclined,
    tabletZero,
    brickFacadeTex,
    awningStripeTex,
    asphaltRoad,
    leatherSeat,
    dashGauge,
  };
}
