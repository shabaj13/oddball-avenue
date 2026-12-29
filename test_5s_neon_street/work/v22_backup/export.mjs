// Exports mona_lisa_ricks_kit story from MS Edge into Blender data/ (frames.json, cards/*.webp, tex/*.png)
import { chromium } from 'playwright-core';
import http from 'http';
import fs from 'fs';
import path from 'path';

const [,, outdir = 'data', a = '0', b = ''] = process.argv;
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
if (!br) throw new Error('Could not launch MS Edge or Brave via playwright-core');

const pg = await br.newPage();
pg.on('pageerror', (e) => console.log('PAGEERR:', e.message));
await pg.goto(`http://localhost:${srv.address().port}/export.html`);
await pg.waitForFunction(() => window.ready, null, { timeout: 120000 });

const texNames = await pg.evaluate(() => window.textureNames);
for (const n of texNames) {
  const d = await pg.evaluate((name) => window.texture(name), n);
  fs.writeFileSync(path.join(outdir, 'tex', `${n}.png`), Buffer.from(d.split(',')[1], 'base64'));
}
console.log('exported', texNames.length, 'textures');

const total = await pg.evaluate(() => window.TOTAL);
const f0 = +a;
const f1 = b === '' ? total - 1 : +b;
const frames = [];
for (let f = f0; f <= f1; f++) {
  const r = await pg.evaluate((fr) => window.exportFrame(fr), f);
  for (const [id, d] of r.newCards) {
    fs.writeFileSync(path.join(outdir, 'cards', `c${id}.webp`), Buffer.from(d.split(',')[1], 'base64'));
  }
  delete r.newCards;
  frames.push(r);
  if (f % 100 === 0 || f === f1) console.log(`export frame ${f}/${f1} (${fs.readdirSync(path.join(outdir, 'cards')).length} unique cards)`);
}
fs.writeFileSync(path.join(outdir, 'frames.json'), JSON.stringify(frames));
console.log(`DONE: ${frames.length} frames, ${fs.readdirSync(path.join(outdir, 'cards')).length} unique cards -> ${outdir}`);
await br.close();
srv.close();
