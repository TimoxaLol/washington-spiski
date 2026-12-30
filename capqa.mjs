import { chromium } from 'playwright-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve('web');
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.ttf': 'font/ttf', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); const p = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!fs.existsSync(p) || !p.startsWith(ROOT)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ executablePath: process.env.CHROME || chromium.executablePath(), headless: true,
  args: ['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader',...(process.env.GL === 'none' ? [] : [`--use-gl=${process.env.GL || 'angle'}`,`--use-angle=${process.env.ANGLE || 'swiftshader'}`]),'--ignore-gpu-blocklist','--disable-gpu-sandbox','--disable-gpu-watchdog'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.goto(`http://127.0.0.1:${server.address().port}/index.html?qa=1`, { waitUntil: 'load' });
await p.waitForFunction(() => window.__READY__ === true, null, { timeout: 600000 });
const res = await p.evaluate(() => ({ loaded: window.__DBG__.fontLoaded(), fits: window.__DBG__.capsFit(), size: window.__DBG__.CAP_SIZE, stroke: window.__DBG__.CAP_STROKE }));
console.log('FONT 900 Montserrat Cyrillic loaded:', res.loaded, 'size:', res.size, 'stroke:', res.stroke.toFixed(2), 'captions:', res.fits.length);
const fits = res.fits.map(x => x.fit);
console.log('fit min:', Math.min(...fits).toFixed(3), 'max:', Math.max(...fits).toFixed(3), '<1 count:', fits.filter(x => x < 0.999).length);
for (const x of res.fits.filter(x => x.fit < 0.999).slice(0, 30)) console.log(' ', x.fit.toFixed(3), 'lines', x.lines, x.text);
await b.close(); server.close();
