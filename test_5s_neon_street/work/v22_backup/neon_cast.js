// Fresh Ricks-locked 3-character cast for 5s Neon Street Look Test (Rules D1-D5, D10)
// Original palette: hero yellow slicker (unique accent hue!), teal jacket friend, coral hoodie friend.

PROPS.umbrella = (g, x, y) => {
  // Held bright coral-pink rain umbrella raised cleanly above head (fully readable silhouette!)
  line(g, [[x, y], [x + 12, y - 220]], 9, FC);
  line(g, [[x, y], [x + 12, y - 220]], 4.5, "#d8a842");
  P(g, [...qc([x - 102, y - 196], [x + 12, y - 314], [x + 126, y - 196], 20), ...qc([x + 126, y - 196], [x + 12, y - 222], [x - 102, y - 196], 14)]);
  fillLine(g, "#ff5c7c", 6, FC);
  line(g, qc([x - 42, y - 210], [x + 12, y - 294], [x + 12, y - 216]), 3.5, FC);
  line(g, qc([x + 62, y - 210], [x + 12, y - 294], [x + 12, y - 216]), 3.5, FC);
};

PROPS.noodleCup = (g, x, y) => {
  P(g, [[x - 18, y - 24], [x + 18, y - 24], [x + 14, y + 20], [x - 14, y + 20]]);
  fillLine(g, "#f7f3ea", 4, FC);
  g.fillStyle = "#e84a5f";
  g.fillRect(x - 16, y - 10, 32, 12);
  line(g, [[x + 4, y - 24], [x + 22, y - 50]], 4, "#d9a05b");
  line(g, [[x - 2, y - 24], [x + 14, y - 52]], 4, "#d9a05b");
};

const CAST_SPEC = {
  // Hero Sam — unique yellow slicker raincoat + flat cap!
  sam: { outfit: "trench", top: "#f2be35", shirt: "#f7f4ec", tie: "#2f6b8a", hat: "cap", hatCol: "#2b5280", shoes: "#1f242e" },
  // Mia — emerald-teal jacket waving from noodle shop
  mia: { outfit: "hoodie", top: "#1f8a85", print: "#ffd166", hair: "#2b1d1c", hairStyle: "bun", shoes: "#22242c" },
  // Leo — coral hoodie reacting & pointing at flickering neon sign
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
