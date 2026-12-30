// node /tmp/opencode/one.mjs OUTDIR f1 f2 ...   (run from pirate_flag/)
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
const outdir = process.argv[2]; const frames = process.argv.slice(3).map(Number);
fs.mkdirSync(outdir, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME || chromium.executablePath(), headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', `--use-gl=angle`, `--use-angle=${process.env.ANGLE || 'swiftshader'}`,
    '--ignore-gpu-blocklist', '--disable-gpu-sandbox', '--disable-accelerated-2d-canvas', '--disable-gpu-watchdog', '--hide-scrollbars', ...(process.env.LOCAL_GL ? ['--disable-gpu-compositing'] : [])],
});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE ERR:', m.text()); });
page.on('pageerror', e => console.log('PAGE ERR:', String(e)));
const t0 = Date.now();
await page.goto(`http://127.0.0.1:${port}/index.html?qa=1`, { waitUntil: 'load' });
try { await page.waitForFunction(() => window.__READY__ === true, null, { timeout: 300000 }); }
catch (e) { console.log('STARTUP FAILED', String(e)); await browser.close(); server.close(); process.exit(1); }
console.log('ready in', ((Date.now() - t0) / 1000).toFixed(1), 's');
for (const f of frames) {
  const t1 = Date.now();
  const data = await page.evaluate(async n => { await window.renderFrame(n); return document.getElementById('c').toDataURL('image/png'); }, f);
  fs.writeFileSync(path.join(outdir, `f${String(f).padStart(4, '0')}.png`), Buffer.from(data.split(',')[1], 'base64'));
  console.log('frame', f, ((Date.now() - t1) / 1000).toFixed(1), 's');
}
await browser.close(); server.close();
