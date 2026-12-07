// QA screenshots: node tools/shots.mjs <outDir> <path...>  (server must be running)
import { chromium } from './pw.mjs';
const [out, ...paths] = process.argv.slice(2);
const base = process.env.BASE || 'http://localhost:4173';
const vps = (process.env.VP || 'd,m').split(',');
const sizes = { d: { width: 1440, height: 900 }, t: { width: 834, height: 1112 }, m: { width: 390, height: 844 } };
const b = await chromium.launch();
const errors = [];
for (const p of paths) {
  for (const v of vps) {
    const page = await b.newPage({ viewport: sizes[v], deviceScaleFactor: 1 });
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${p} [${v}] ${m.type()}: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`${p} [${v}] pageerror: ${e.message}`));
    await page.goto(base + p, { waitUntil: 'networkidle' });
    // freeze entrance animations so captures are deterministic
    await page.addStyleTag({ content: '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important}' });
    // reveal everything for full-page capture
    await page.evaluate(() => { document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-visible')); document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }); });
    await page.waitForTimeout(1300);
    if (process.env.SEL) {
      let k = 0;
      for (const sel of process.env.SEL.split('|')) {
        const el = await page.$(sel);
        if (el) { await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await el.screenshot({ path: `${out}/${(p.replace(/\W+/g, '_') || 'home')}_${v}_sel${k++}.png` }); }
      }
      await page.close();
      continue;
    }
    const name = (p.replace(/\W+/g, '_').replace(/^_|_$/g, '') || 'home') + '_' + v + '.png';
    await page.screenshot({ path: `${out}/${name}`, fullPage: process.env.FULL !== '0' });
    await page.close();
  }
}
await b.close();
console.log(errors.length ? errors.join('\n') : 'no console errors');
