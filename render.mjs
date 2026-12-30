// Render a frame range [START, END) to JPEG files with Playwright + SwiftShader WebGL,
// and record per-frame render milliseconds for cost calibration.
// Usage: node render.mjs START END FRAMES_DIR TIMING_FILE
// The frames are later encoded by the C++ pipeline tool (`bin/pipeline encode`), 2-pass x264,
// on the same runner — so encoding runs in parallel across all chunks.
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const START = Number(process.argv[2]);
const END = Number(process.argv[3]);
const FRAMES_DIR = process.argv[4] || 'frames';
const TIMING_FILE = process.argv[5] || 'timing.txt';
if (!Number.isInteger(START) || !Number.isInteger(END) || END <= START) {
  console.error('usage: node render.mjs START END FRAMES_DIR TIMING_FILE');
  process.exit(2);
}
const ROOT = path.resolve('web');
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/favicon.ico') { res.writeHead(204); res.end(); return; }
  const p = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!fs.existsSync(p) || !p.startsWith(ROOT)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch({
  executablePath: process.env.CHROME || chromium.executablePath(),
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader',
    '--use-gl=angle', `--use-angle=${process.env.ANGLE || 'swiftshader'}`, '--ignore-gpu-blocklist',
    '--disable-gpu-sandbox', '--disable-accelerated-2d-canvas', '--disable-gpu-watchdog', '--hide-scrollbars'],
});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
page.on('pageerror', e => errs.push(String(e)));
await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'load' });
try {
  await page.waitForFunction(() => window.__READY__ === true, null, { timeout: 600000 });
} catch (e) {
  throw new Error('startup failed: ' + (errs.join(' | ') || String(e)));
}
if (errs.length) throw new Error('page errors: ' + errs.join(' | '));
// Fail fast if SwiftShader cannot render WebGL (black canvas / lost context).
const lit = await page.evaluate(async () => {
  await window.renderFrame(61);
  const c = document.getElementById('c');
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 60) n++;
  return n;
});
if (lit < 5000) throw new Error('WebGL render blank (lit=' + lit + '): context lost or shader failure');
console.log('WebGL OK, lit pixels:', lit, 'range', START, '..', END - 1);

fs.mkdirSync(FRAMES_DIR, { recursive: true });
const times = [];
const t0 = Date.now();
for (let f = START; f < END; f++) {
  const t = Date.now();
  const data = await page.evaluate(async n => {
    await window.renderFrame(n);
    return document.getElementById('c').toDataURL('image/jpeg', 0.95);
  }, f);
  const buf = Buffer.from(data.split(',')[1], 'base64'); // exact canvas readback, never a stale compositor frame
  fs.writeFileSync(path.join(FRAMES_DIR, String(f - START).padStart(5, '0') + '.jpg'), buf);
  times.push(Date.now() - t);
  if ((f - START) % 25 === 0) console.log(`frame ${f} (${f - START + 1}/${END - START}) ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
if (errs.length) throw new Error('page errors: ' + errs.join(' | '));
if (times.length !== END - START) throw new Error(`rendered ${times.length} frames, expected ${END - START}`);
fs.writeFileSync(TIMING_FILE, `${START} ${times.length}\n${times.join('\n')}\n`);
console.log(`done ${START}..${END - 1}: ${times.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${FRAMES_DIR} (timing ${TIMING_FILE})`);
await browser.close(); server.close();
