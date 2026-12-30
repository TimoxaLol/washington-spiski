// Render sample frames to PNG for visual QA, run the geometry audit across all shots,
// and in-page pixel checks (replaces qa_check.py + caption pixel check of caption_check.py):
//   * luminance: no preview frame (before the choice screen) may be black or visually flat
//   * captions: if a caption is active on a frame, the caption band must contain its gold/white glyphs
import { chromium } from 'playwright-core';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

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
    ...(process.env.GL === 'none' ? [] : [`--use-gl=${process.env.GL || 'angle'}`, `--use-angle=${process.env.ANGLE || 'swiftshader'}`]),
    '--ignore-gpu-blocklist', '--disable-gpu-sandbox', '--disable-accelerated-2d-canvas', '--disable-gpu-watchdog', '--hide-scrollbars',
    ...(process.env.LOCAL_GL ? ['--disable-gpu-compositing'] : [])],
});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
const errs = [];
page.on('console', m => { if (m.type() === 'error') { errs.push(m.text()); console.log('CONSOLE ERR:', m.text()); } });
page.on('pageerror', e => { errs.push(String(e)); console.log('PAGE ERR:', String(e)); });
await page.goto(`http://127.0.0.1:${port}/index.html?qa=1`, { waitUntil: 'load' });
try { await page.waitForFunction(() => window.__READY__ === true, null, { timeout: 600000 }); }
catch (e) { throw new Error('startup failed: ' + (errs.join(' | ') || String(e))); }
fs.mkdirSync('preview', { recursive: true });
const meta = await page.evaluate(() => ({ choiceStart: window.__DBG__.CHOICE_START ?? window.__DBG__.TOTAL, caps: window.__DBG__.CAPS }));
const frames = [20, 80, 150, 250, 330, 400, 480, 560, 640, 720, 800, 900, 980, 1050, 1120, 1200, 1280, 1380, 1460, 1540, 1620, 1700, 1780, 1860, 1940, 2020, 2120, 2220, 2300, 2380, 2460, 2560, 2660, 2760, 2860, 2960, 3060, 3140, 3220, 3340, 3420, 3500, 3600, 3700];
const problems = [];
let checkedCaps = 0;
for (const f of frames) {
  const r = await page.evaluate(async n => {
    await window.renderFrame(n);
    const c = document.getElementById('c');
    const W = c.width, H = c.height;
    const g = c.getContext('2d');
    // luminance of the upper frame band (same crop as the old qa_check.py: 0..1500 of 1920)
    const top = g.getImageData(0, 0, W, Math.round(H * 1500 / 1920)).data;
    let sum = 0, sum2 = 0;
    const cnt = top.length / 4;
    for (let i = 0; i < top.length; i += 4) {
      const v = (top[i] + top[i + 1] + top[i + 2]) / 3;
      sum += v; sum2 += v * v;
    }
    const mean = sum / cnt, std = Math.sqrt(Math.max(0, sum2 / cnt - mean * mean));
    // caption band y in [1480, 1740) of 1920: count white and gold glyph pixels
    const y0 = Math.round(H * 1480 / 1920), y1 = Math.round(H * 1740 / 1920);
    const band = g.getImageData(0, y0, W, y1 - y0).data;
    let gold = 0, white = 0;
    for (let i = 0; i < band.length; i += 4) {
      const R = band[i], G = band[i + 1], B = band[i + 2];
      if (R > 225 && G > 170 && G < 235 && B > 40 && B < 160) gold++;
      else if (R > 230 && G > 230 && B > 215) white++;
    }
    return { url: c.toDataURL('image/png'), mean, std, gold, white };
  }, f);
  const name = f >= meta.choiceStart ? `f${String(f).padStart(4, '0')}_choice` : `f${String(f).padStart(4, '0')}`;
  fs.writeFileSync(`preview/${name}.png`, Buffer.from(r.url.split(',')[1], 'base64'));
  if (f < meta.choiceStart) {
    if (r.mean < 8 || r.std < 12) problems.push(`DULL frame ${f}: mean=${r.mean.toFixed(1)} std=${r.std.toFixed(1)}`);
    const cap = meta.caps.find(c => c.start <= f && f < c.end);
    if (cap) {
      checkedCaps++;
      if (!(r.white + r.gold > 600)) problems.push(`CAPTION MISSING frame ${f} "${cap.text}": white=${r.white} gold=${r.gold}`);
    }
  }
  const a = await page.evaluate(n => window.__AUDIT__(n), f);
  if (a.issues.length) console.log('AUDIT', f, a.shot, a.issues.join(' | '));
}
const all = await page.evaluate(() => {
  const out = [];
  for (const s of window.__DBG__.SHOTS) { const f = Math.floor((s.s + s.e) / 2); out.push({ f, ...window.__AUDIT__(f) }); }
  return out;
});
console.log('SHOT AUDIT:', JSON.stringify(all));
if (errs.length) throw new Error('page errors: ' + errs.join(' | '));
console.log(`LUMINANCE/CAPTION CHECK OK: ${frames.length} frames, caption band verified on ${checkedCaps} frames`);
if (problems.length) { console.log('PROBLEMS:\n' + problems.join('\n')); throw new Error(problems.length + ' preview frame problems'); }
await browser.close(); server.close();
