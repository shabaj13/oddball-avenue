// Oddball v2.4.0 Exporter: hash-named split body+face cards, full cache manifest, and blend-strip pose sheet!
import { chromium } from 'playwright-core';
import crypto from 'crypto';
import http from 'http';
import fs from 'fs';
import path from 'path';

const KIT_VERSION = '2.4.0';
const rawArgs = process.argv.slice(2);
const poseSheetMode = rawArgs.includes('--pose-sheet');
const posArgs = rawArgs.filter((x) => !x.startsWith('--'));
const [outdir = 'data', a = '0', b = ''] = posArgs;
fs.mkdirSync(path.join(outdir, 'cards'), { recursive: true });
fs.mkdirSync(path.join(outdir, 'tex'), { recursive: true });

const root = path.resolve('web');
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.webp': 'image/webp' };
const srv = http.createServer((q, s) => {
  const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  const ext = path.extname(p).toLowerCase();
  s.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(s);
}).listen(0);
await new Promise((r) => srv.on('listening', r));

let br;
for (const opt of [
  { channel: 'msedge' },
  { executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' },
  { executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe' },
]) {
  try { br = await chromium.launch({ ...opt, headless: true }); break; } catch (e) {}
}
if (!br) throw new Error('Could not launch browser via playwright-core');
const browserVersion = br.version();

const pg = await br.newPage();
pg.on('pageerror', (e) => console.log('PAGEERR:', e.message));
await pg.goto(`http://localhost:${srv.address().port}/export.html`);
await pg.waitForFunction(() => window.ready, null, { timeout: 120000 });

const toonHash = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'toon.js'))).digest('hex').slice(0, 12);
const palette = await pg.evaluate(() => window.castPalette());

const makeHashName = (kind, key) =>
  crypto.createHash('sha256').update(`${KIT_VERSION}|${browserVersion}|${toonHash}|${kind}|${key}`).digest('hex').slice(0, 12);

if (poseSheetMode) {
  for (const who of ['sam', 'leo']) {
    const res = await pg.evaluate((w) => window.exportPoseSheet(w), who);
    const buf = Buffer.from(res.dataUrl.split(',')[1], 'base64');
    const outPath = path.join(outdir, `pose_sheet_${who}_v24.png`);
    fs.writeFileSync(outPath, buf);
    const sha = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);
    console.log(`POSE SHEET ${who}: ${res.arms} arms x ${res.exprs} exprs + ${res.blends} blend strips -> ${outPath} (sha256:${sha})`);
  }
  await br.close();
  srv.close();
  process.exit(0);
}

const t0 = Date.now();
const texNames = await pg.evaluate(() => window.textureNames);
for (const n of texNames) {
  const d = await pg.evaluate((name) => window.texture(name), n);
  fs.writeFileSync(path.join(outdir, 'tex', `${n}.png`), Buffer.from(d.split(',')[1], 'base64'));
}

const total = await pg.evaluate(() => window.TOTAL);
const f0 = +a;
const f1 = b === '' ? total - 1 : +b;
const frames = [];
const idToFile = new Map();
let placements = 0, uniqueBody = 0, uniqueFace = 0;

for (let f = f0; f <= f1; f++) {
  const r = await pg.evaluate((fr) => window.exportFrame(fr), f);
  for (const nc of r.newCards) {
    const h = makeHashName(nc.kind, nc.key);
    const fname = `${nc.kind}_${h}.webp`;
    idToFile.set(nc.id, fname);
    fs.writeFileSync(path.join(outdir, 'cards', fname), Buffer.from(nc.dataUrl.split(',')[1], 'base64'));
    if (nc.kind === 'body') uniqueBody++;
    else uniqueFace++;
  }
  for (const act of r.actors) {
    act.bodyFile = idToFile.get(act.bodyId);
    act.faceFile = act.faceId ? idToFile.get(act.faceId) : null;
  }
  placements += r.actors.length;
  delete r.newCards;
  frames.push(r);
  if (f % 50 === 0 || f === f1) console.log(`export frame ${f}/${f1} (body:${uniqueBody} face:${uniqueFace} / ${placements} placements)`);
}

fs.writeFileSync(path.join(outdir, 'frames.json'), JSON.stringify(frames));
const elapsedS = +((Date.now() - t0) / 1000).toFixed(2);
const totalUnique = uniqueBody + uniqueFace;
const manifest = {
  kit_version: KIT_VERSION,
  browser_version: browserVersion,
  toon_js_sha256_12: toonHash,
  export_scale: 1.87,
  cast_palette: palette,
  frames: frames.length,
  placements,
  unique_body_cards: uniqueBody,
  body_cache_hit_rate_pct: placements ? +(((placements - uniqueBody) / placements) * 100).toFixed(1) : 0,
  unique_face_cards: uniqueFace,
  face_cache_hit_rate_pct: placements ? +(((placements - uniqueFace) / placements) * 100).toFixed(1) : 0,
  total_unique_cards: totalUnique,
  combined_cache_hit_rate_pct: placements ? +((((placements * 2) - totalUnique) / (placements * 2)) * 100).toFixed(1) : 0,
  export_seconds: elapsedS,
  sec_per_unique_card: totalUnique ? +(elapsedS / totalUnique).toFixed(4) : 0,
};
fs.writeFileSync(path.join(outdir, 'cache_manifest.json'), JSON.stringify(manifest, null, 2));
console.log('CACHE STATS v2.4.0:', JSON.stringify(manifest));
await br.close();
srv.close();
