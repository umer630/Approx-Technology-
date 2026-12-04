import path from 'node:path'; import fs from 'node:fs'; import os from 'node:os';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const REPO = '/home/user/umer630/approx-ai'; const OUT = process.argv[2];
process.env.APPROX_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'approx-ad2-'));
process.env.APPROX_ENV = 'test'; process.env.APPROX_DEV_PROVIDER = '1';
const { startFakeSupabase } = await import(REPO + '/backend/test/fake-supabase.js');
const supabase = await startFakeSupabase();
Object.assign(process.env, { SUPABASE_URL: supabase.url, SUPABASE_PUBLISHABLE_KEY: supabase.publishableKey, SUPABASE_SECRET_KEY: supabase.secretKey });
const { createServer } = await import(REPO + '/backend/src/server.js');
const app = createServer(); await new Promise((r) => app.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${app.address().port}`;
const email = 'ayesha.khan@approxdemo.app', password = 'ApproxAd42x';
await fetch(BASE + '/api/auth/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password, name: 'Ayesha Khan' }) });
supabase.confirm(email);
const browser = await chromium.launch();
const ids = {};
const shot = async (p, name) => { await p.waitForTimeout(900); await p.screenshot({ path: path.join(OUT, name + '.png') }); console.log('shot', name); };
const call = (p, url, method = 'GET', body) => p.evaluate(async ([u, m, b]) => { const { api } = await import('/js/api.js'); return api(u, { method: m, body: b }); }, [url, method, body]);
let seeded = false;
for (const [tag, vp, dsf] of [['desk', { width: 1600, height: 900 }, 2], ['mob', { width: 430, height: 932 }, 3]]) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('pageerror', String(e)));
  await p.goto(BASE + '/#/login', { waitUntil: 'networkidle' });
  await p.locator('input[type=email]').fill(email); await p.locator('input[type=password]').first().fill(password);
  await p.getByRole('button', { name: 'Sign in' }).first().click();
  await p.waitForSelector('#prompt', { timeout: 20000 });
  if (!seeded) {
    seeded = true;
    try {
      const f = await call(p, '/api/doc-folders', 'POST', { name: 'Launch' }); ids.folder = f.folder?.id;
      const content = '# Product Launch Plan\n\n## Goals\n- Introduce the new workspace to our team\n- Collect feedback in the first two weeks\n\n## Timeline\n| Week | Milestone |\n|---|---|\n| 1 | Internal preview |\n| 2 | Team onboarding |\n| 3 | Public launch |\n\n## Owners\n- Design: Sara\n- Engineering: Bilal\n- Marketing: Ayesha\n';
      const d = await call(p, '/api/docs', 'POST', { title: 'Product Launch Plan', format: 'doc', content, folder_id: ids.folder }); ids.doc = d.doc.id;
      await call(p, '/api/docs', 'POST', { title: 'Meeting Notes — Monday', format: 'doc', content: '# Meeting Notes\n\n- Review launch checklist\n- Confirm onboarding schedule\n' });
      await call(p, '/api/docs', 'POST', { title: 'Q1 Budget', format: 'sheet' });
    } catch (e) { console.log('doc seed', e.message); }
    try { const a = await call(p, '/api/workspace/artifacts', 'POST', { title: 'Launch Checklist', kind: 'markdown', content: '# Launch Checklist\n\n- [x] Final copy reviewed\n- [x] Screens captured\n- [ ] Publish announcement\n- [ ] Share with the team\n' }); ids.art = a.artifact?.id; } catch (e) { console.log('art seed', e.message); }
    try { const pr = await call(p, '/api/projects', 'POST', { name: 'landing-page', kind: 'coeprox' }); ids.code = pr.project.id;
      const t = await call(p, '/api/coeprox/templates'); console.log('templates', t.templates.map((x) => x.id + ':' + x.name).join(', '));
      await call(p, `/api/coeprox/${ids.code}/scaffold`, 'POST', { template: t.templates[0].id }); } catch (e) { console.log('code seed', e.message); }
    try { await call(p, '/api/projects', 'POST', { name: 'Approx Launch', kind: 'chat', instructions: 'Keep answers short and practical.' }); } catch (e) { console.log('proj seed', e.message); }
    console.log('ids', JSON.stringify(ids));
  }
  const go = async (r) => { await p.goto(BASE + '/' + r, { waitUntil: 'networkidle' }); };
  await go('#/'); await shot(p, `${tag}-chat`);
  try { await p.getByLabel('Add files and tools').first().click(); await shot(p, `${tag}-plus`); await p.keyboard.press('Escape'); } catch (e) { console.log('plus', e.message); }
  await go('#/'); try { await p.evaluate(async () => { const m = await import('/js/app.js'); await m.openModelPicker(); }); await shot(p, `${tag}-models`); await p.keyboard.press('Escape'); } catch (e) { console.log('model', e.message); }
  await go('#/docs'); await shot(p, `${tag}-docs`);
  if (ids.doc) { await go(`#/docs/${ids.doc}`); await shot(p, `${tag}-doc`); }
  await go('#/code'); await shot(p, `${tag}-code`);
  if (ids.code) { await go(`#/code/${ids.code}`); await shot(p, `${tag}-codeproj`);
    try { const items = p.locator('.list-item, .file-item, [data-path]'); console.log('file items', await items.count()); await p.getByText('src/server.js').first().click(); await shot(p, `${tag}-codefile`); await p.locator('textarea.code').scrollIntoViewIfNeeded(); await p.evaluate(() => { const t = document.querySelector('textarea.code'); t.style.height = t.scrollHeight + 'px'; t.scrollIntoView({ block: 'center' }); }); await shot(p, `${tag}-codeedit`); } catch (e) { console.log('file', e.message); } }
  await go('#/artifacts'); await shot(p, `${tag}-artifacts`);
  await go('#/work'); await shot(p, `${tag}-work`);
  await p.evaluate(() => { const m = document.querySelector('main') || document.scrollingElement; const els = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 50 && getComputedStyle(e).overflowY !== 'visible'); for (const e of els) e.scrollTop = e.scrollHeight; window.scrollTo(0, 1e6); });
  await shot(p, `${tag}-work-bottom`);
  await go('#/w/education'); await shot(p, `${tag}-education`);
  await go('#/research'); await shot(p, `${tag}-research`);
  await go('#/agents'); await shot(p, `${tag}-agents`);
  await go('#/projects'); await shot(p, `${tag}-projects`);
  await go('#/settings/capabilities'); await shot(p, `${tag}-capabilities`);
  await go('#/settings/connectors'); await shot(p, `${tag}-connectors`);
  if (tag === 'mob') { await go('#/'); await p.locator('.drawer-toggle').click(); await shot(p, 'mob-drawer'); }
  await ctx.close();
}
await browser.close(); app.close(); supabase.close(); console.log('done');
