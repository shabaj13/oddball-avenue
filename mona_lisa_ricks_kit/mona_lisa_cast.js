// Fresh Ricks-locked cast for "The Man Who Stole the Mona Lisa" (1911)
// Uses ONLY characters/rick.js + characters/rick_ext.js helpers (white round head, thick brush outline, pear body, chunky limbs).

PROPS.key = (g, x, y) => {
  line(g, [[x, y], [x + 4, y - 54]], 10, FC);
  line(g, [[x, y], [x + 4, y - 54]], 5.5, "#e5c158");
  ell(g, x + 5, y - 64, 15, 15, "#e5c158", 4);
  ell(g, x + 5, y - 64, 6, 6, "#3a2a22", 0);
  for (const dy of [-22, -32]) {
    line(g, [[x + 4, y + dy], [x + 20, y + dy - 2]], 6, FC);
    line(g, [[x + 4, y + dy], [x + 20, y + dy - 2]], 3, "#e5c158");
  }
};

PROPS.painting = (g, x, y) => {
  // Held Mona Lisa panel (no big gold museum frame — unhooked straight from the wall pegs!)
  P(g, [[x - 52, y - 68], [x + 52, y - 68], [x + 52, y + 64], [x - 52, y + 64]]);
  fillLine(g, "#5e4326", 5, FC);
  P(g, [[x - 44, y - 60], [x + 44, y - 60], [x + 44, y + 56], [x - 44, y + 56]]);
  fillLine(g, "#6b8068", 3, FC);
  // sky/horizon
  g.fillStyle = "#8aa089";
  g.fillRect(x - 42, y - 58, 84, 58);
  // silhouette shoulders
  ell(g, x, y + 32, 34, 28, "#2b2421", 0);
  // hair & veil
  ell(g, x, y - 16, 23, 28, "#33221a", 2.5);
  // face
  ell(g, x, y - 18, 15, 18, "#efd5b4", 2);
  // enigmatic smile + eyes
  ell(g, x - 5, y - 22, 2.2, 2.2, FC, 0);
  ell(g, x + 5, y - 22, 2.2, 2.2, FC, 0);
  line(g, qc([x - 6, y - 10], [x, y - 6], [x + 6, y - 10]), 2.2, FC);
};

PROPS.smockBulge = (g, x, y) => {
  // Rectangular canvas bulge centered cleanly over Vincenzo's torso when held with L:'hold' or R:'hold'
  P(g, [[x - 56, y - 62], [x + 56, y - 62], [x + 56, y + 66], [x - 56, y + 66]]);
  fillLine(g, "#efe8d6", 5, FC);
  g.setLineDash([7, 6]);
  line(g, [[x - 48, y + 2], [x + 48, y + 2]], 3, "#c0b49a");
  g.setLineDash([]);
  // wood frame edge peeking out top corner
  P(g, [[x - 36, y - 74], [x + 6, y - 74], [x + 6, y - 62], [x - 36, y - 62]]);
  fillLine(g, "#6b4728", 3, FC);
};

const CAST_SPEC = {
  // Lead Thief: Vincenzo (painter's apron, flat cap, bushy moustache)
  vincenzo: { outfit: "apron", top: "#5384b8", pants: "#413731", shoes: "#2c221d", hat: "flatcap", hatCol: "#705946", moustache: "#36251d" },
  // Curator / Museum Security: Richie (rich purple-plum suit, gold tie, dark aviator shades)
  richie: { outfit: "suit", top: "#5a327d", shirt: "#f6f3ee", tie: "#e5c158", trim: "#e5c158", hair: "#211917", hairStyle: "hair", glasses: "aviator" },
  // Friendly Helper: Timmy (spiky ginger hair, green hoodie, wrench/key)
  timmy: { kid: true, outfit: "hoodie", top: "#2fa35a", print: "#f2c14e", shoes: "#3b5b9a", hair: "#d46e2b", hairStyle: "spiky" },
  // Deadpan Narrator: Jack (spiky brown hair, blue/orange zip vibe hoodie, coffee)
  jack: { outfit: "hoodie", top: "#2a5d9e", print: "#ef7e30", shoes: "#26304d", hair: "#3d2a20", hairStyle: "spiky" },
  // Museum Extras (Rule 21: 3+ characters on screen in >= 25% of frames!)
  lady: { outfit: "dress", top: "#b8445c", hair: "#3b2820", hairStyle: "bun", shoes: "#2c221d" },
  gent: { outfit: "suit", top: "#3f635d", shirt: "#f6f1e4", tie: "#c9483b", hat: "bowler", hatCol: "#2b2528", moustache: "#4a382e" },
  gendarme: { outfit: "uniform", hat: "gendarme", moustache: "#2d211b", shoes: "#1e1b20" },
  student: { kid: true, outfit: "school", top: "#f5f0e6", tie: "#c0392b", pants: "#3d5e94", hat: "beanie", hatCol: "#e09f3e", backpack: "#b84a39" },
};

const drawCast = (g, who, x, y, s, opts) => {
  let spec = CAST_SPEC[who] || CAST_SPEC.jack;
  // Allow Richie to push his shades off during panic so his shocked white ring-eyes read clearly!
  if (who === 'richie' && opts && opts.noGlasses) spec = { ...spec, glasses: null };
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  rick(g, spec, opts || {});
  g.restore();
};

export const CAST = CAST_SPEC;
