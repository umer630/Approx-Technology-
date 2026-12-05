// node render.mjs <h|v> <out.mp4|prefix> [--stills t1,t2] [--fps 30] [--from t --to t]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [fmt, out] = process.argv.slice(2);
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const fps = +(arg('--fps') || 30), stills = arg('--stills');
const [w, h] = fmt === 'h' ? [1920, 1080] : [1080, 1920];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-vsync'] });
const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
page.on('pageerror', (e) => console.error('pageerror', e.message)); page.on('console', (m) => { if (m.type() === 'error') console.error('console', m.text()); });
await page.goto(`http://127.0.0.1:8766/film.html?fmt=${fmt}${process.env.NOSUB ? "&nosub=1" : ""}`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
const dur = await page.evaluate(() => window.__duration);
const frame = async (t) => { await page.evaluate((t) => window.__render(t), t); };
if (stills) {
  for (const t of stills.split(',').map(Number)) { const t0 = Date.now(); await frame(t); await page.screenshot({ path: `${out}-${t}.png` }); console.log('still', t, Date.now() - t0, 'ms'); }
} else {
  const from = +(arg('--from') || 0), to = +(arg('--to') || dur); const n0 = Math.round(from * fps), n1 = Math.round(to * fps);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = n0; i < n1; i++) {
    await frame(i / fps);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((i - n0) % 90 === 0) console.log(`frame ${i - n0}/${n1 - n0} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
}
await browser.close();
