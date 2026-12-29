// Fresh Ricks-locked 3-character cast for 3s Busy Day Realistic Café test (RULES D1-D5, CAST_SPEC).
// Bright distinct palette (G2): Sam marigold-yellow (unique hero accent), Mia deep teal, Leo coral.

PROPS.coffeeMug = (g, x, y) => {
  // Handle
  g.save();
  g.strokeStyle = FC; g.lineWidth = 7;
  g.beginPath(); g.arc(x + 15, y - 2, 10, -Math.PI * 0.5, Math.PI * 0.5); g.stroke();
  g.strokeStyle = "#f7f3ea"; g.lineWidth = 3.5;
  g.beginPath(); g.arc(x + 15, y - 2, 10, -Math.PI * 0.5, Math.PI * 0.5); g.stroke();
  // Ceramic cup body
  P(g, [[x - 16, y - 20], [x + 16, y - 20], [x + 13, y + 18], [x - 13, y + 18]]);
  fillLine(g, "#f7f3ea", 4.5, FC);
  g.fillStyle = "#c94c4c";
  g.fillRect(x - 14, y - 6, 28, 10);
  // Dark coffee top rim
  ell(g, x, y - 20, 15, 4.5, "#5c341f", 2.5);
  // Two crisp curly steam wisps
  line(g, qc([x - 6, y - 28], [x - 12, y - 42], [x - 4, y - 54]), 3.5, "rgba(255,255,255,0.88)");
  line(g, qc([x + 6, y - 28], [x + 12, y - 40], [x + 4, y - 52]), 3.5, "rgba(255,255,255,0.88)");
  g.restore();
};

const CAST_SPEC = {
  sam: { outfit: "trench", top: "#f2be35", shirt: "#f9f6ee", tie: "#2f6b8a", hat: "cap", hatCol: "#2b5280", shoes: "#232630" },
  mia: { outfit: "hoodie", top: "#1e8a84", print: "#ffd166", hair: "#2b1d1c", hairStyle: "bun", shoes: "#242730" },
  leo: { kid: true, outfit: "hoodie", top: "#e05a4f", print: "#74f2ff", hair: "#3d281f", hairStyle: "spiky", shoes: "#2b3042" },
};

const drawCast = (g, who, x, y, s, opts) => {
  const spec = CAST_SPEC[who] || CAST_SPEC.sam;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  rick(g, spec, opts || {});
  g.restore();
};

export const CAST = CAST_SPEC;
