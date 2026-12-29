// Fresh Ricks-locked 3-runner cast for 3s Stadium Hurdle Race (RULES D1-D5, CAST_SPEC).
// Bright distinct palette (G2): Sam marigold-yellow (unique hero), Mia deep teal, Leo coral kid.

const CAST_SPEC = {
  sam: { outfit: "vest", top: "#f2be35", shirt: "#f8f6f0", tie: "#2f6b8a", hat: "cap", hatCol: "#265082", shoes: "#222632" },
  mia: { outfit: "hoodie", top: "#1c8c86", print: "#ffd166", hair: "#2b1d1c", hairStyle: "bun", shoes: "#222632" },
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
