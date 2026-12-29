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

export function buildParisTextures() {
  // Paris cobblestone avenue + crisp gold divider
  const road = makeTex(512, 1024, (g, w, h) => {
    g.fillStyle = '#565B68';
    g.fillRect(0, 0, w, h);
    for (let r = 0; r < 32; r++) {
      for (let c = 0; c < 12; c++) {
        const x = c * 44 + (r % 2) * 20;
        const y = r * 32;
        g.fillStyle = (r + c) % 3 === 0 ? '#606675' : '#4E5360';
        g.fillRect(x + 2, y + 2, 38, 26);
      }
    }
    g.fillStyle = '#EDEAE2'; g.fillRect(16, 0, 12, h); g.fillRect(w - 28, 0, 12, h);
    g.fillStyle = '#EAB924'; g.fillRect(w / 2 - 12, 0, 8, h); g.fillRect(w / 2 + 4, 0, 8, h);
  }, 1, 8);

  // Cream Haussmann plaza paving tiles + subtle herringbone joints
  const plaza = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#E0D6C1'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 4; c++) {
        g.fillStyle = (r + c) % 2 === 0 ? '#DBD0B9' : '#E5DCC8';
        g.fillRect(c * 128 + 3, r * 64 + 3, 122, 58);
      }
    }
    g.strokeStyle = '#4B464F'; g.lineWidth = 3.5;
    for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let x = 0; x <= w; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  }, 4, 8);

  // Haussmann limestone facade with shutters, balconies & warm shopfronts
  const parisFacade = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#ECE0C6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#C9BA9B';
    for (let y = 0; y < h; y += 128) g.fillRect(0, y, w, 6);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const x = 30 + col * 118, y = 32 + row * 160;
        g.fillStyle = '#3B5674'; g.fillRect(x, y, 74, 114);
        g.fillStyle = '#87B5DC'; g.fillRect(x + 8, y + 8, 26, 98);
        g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(x, y, 74, 114);
        g.fillStyle = '#1E2028'; g.fillRect(x - 6, y + 84, 86, 26);
      }
    }
  });

  // Detailed Gift Shop Front Wall: Oak window displaying mini Eiffel Towers + French door!
  const giftShopWall = makeTex(512, 512, (g, w, h) => {
    g.fillStyle = '#F2E6CF'; g.fillRect(0, 0, w, h);
    // Wainscoting navy panelling
    g.fillStyle = '#183C6E'; g.fillRect(0, h * 0.68, w, h * 0.32);
    g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(0, h * 0.68); g.lineTo(w, h * 0.68); g.stroke();
    // Souvenir display window (left)
    g.fillStyle = '#B7DCF5'; g.fillRect(36, 175, 250, 170);
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.beginPath(); g.moveTo(36, 175); g.lineTo(130, 175); g.lineTo(36, 280); g.closePath(); g.fill();
    // Mini Eiffel Tower souvenirs inside window
    for (const sx of [95, 160, 225]) {
      g.fillStyle = '#7E6551';
      g.beginPath(); g.moveTo(sx, 245); g.lineTo(sx - 18, 335); g.lineTo(sx + 18, 335); g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    }
    g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(36, 175, 250, 170);
    // Oak shop door (right)
    g.fillStyle = '#6B4226'; g.fillRect(330, 175, 140, 325);
    g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(330, 175, 140, 325);
    g.fillStyle = '#B7DCF5'; g.fillRect(352, 200, 96, 120); g.strokeRect(352, 200, 96, 120);
    g.fillStyle = '#F2B705'; g.beginPath(); g.arc(350, 360, 9, 0, Math.PI * 2); g.fill(); g.stroke();
  });

  // Striped awning texture
  const awningStripe = makeTex(256, 128, (g, w, h) => {
    for (let x = 0; x < w; x += 32) {
      g.fillStyle = (x / 32) % 2 === 0 ? '#D61F26' : '#FFF7E8';
      g.fillRect(x, 0, 32, h);
    }
    g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(2, 2, w - 4, h - 4);
  });

  const giftShopSign = makeTex(512, 140, (g, w, h) => {
    g.fillStyle = '#183C6E'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#F2B705'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 50px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('PARIS GIFT SHOP', w / 2, h / 2 + 2);
  });

  const forSaleTag = makeTex(512, 256, (g, w, h) => {
    g.fillStyle = '#FFF4C2'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#111116'; g.lineWidth = 12; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#D61F26'; g.font = 'bold 74px sans-serif'; g.textAlign = 'center';
    g.fillText('FOR SALE', w / 2, 102);
    g.fillStyle = '#111116'; g.font = 'bold 44px sans-serif';
    g.fillText('7,000 TONS IRON', w / 2, 178);
  });

  const soldTag = makeTex(512, 256, (g, w, h) => {
    g.fillStyle = '#D61F26'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 104px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('SOLD!', w / 2, h / 2);
  });

  const cashBill = makeTex(256, 128, (g, w, h) => {
    g.fillStyle = '#53B85B'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#184A1E'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#184A1E'; g.font = 'bold 64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('$', w / 2, h / 2 + 2);
  });

  const leather = makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#252126'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#73686E'; g.lineWidth = 2.5; g.setLineDash([8, 6]);
    for (let x = 32; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.setLineDash([]);
  });

  const dash = makeTex(512, 160, (g, w, h) => {
    g.fillStyle = '#1C1E26'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#D61F26'; g.fillRect(310, 44, 165, 70);
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 4; g.strokeRect(310, 44, 165, 70);
    g.fillStyle = '#FFFFFF'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('MINISTRY', 392, 81);
  });

  const sky = makeTex(64, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0.0, '#4E8FE0'); gr.addColorStop(0.45, '#7EB6F2');
    gr.addColorStop(0.78, '#BFE0FA'); gr.addColorStop(1.0, '#E6F1FC');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });

  const glassCrack = makeTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); });

  return {road, plaza, parisFacade, giftShopWall, awningStripe, giftShopSign, forSaleTag, soldTag, cashBill, leather, dash, sky, glassCrack};
}
