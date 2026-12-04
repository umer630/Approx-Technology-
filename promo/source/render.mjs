// node render.mjs <fmt h|v> <cut main|short|poster> <out> [--stills t1,t2,...] [--fps 30]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [fmt, cut, out] = process.argv.slice(2);
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const fps = +(arg('--fps') || 30); const scale = +(arg('--scale') || 1); const stills = arg('--stills');
const [w, h] = fmt === 'h' ? [1920, 1080] : [1080, 1920];
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale })).newPage();
page.on('pageerror', (e) => console.error('pageerror', e));
await page.goto(`http://127.0.0.1:8765/ad.html?fmt=${fmt}&cut=${cut}`, { waitUntil: 'networkidle' });
await page.evaluate(() => window.__ready);
const dur = await page.evaluate(() => window.__duration);
const cuts = await page.evaluate(() => window.__cuts);
console.log(JSON.stringify({ dur, cuts }));
if (stills || cut === 'poster') {
  const ts = cut === 'poster' ? [0] : stills.split(',').map(Number);
  for (const t of ts) { await page.evaluate((t) => window.__render(t), t); await page.screenshot({ path: cut === 'poster' ? out : `${out}-${t}.png`, clip: { x: 0, y: 0, width: w, height: h } }); }
} else {
  const n = Math.round(dur * fps);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', scale > 1 ? '18' : '16', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.__render(t), i / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95, clip: { x: 0, y: 0, width: w, height: h } });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
}
await browser.close();
