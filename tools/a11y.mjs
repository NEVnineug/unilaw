// Accessibility audit with axe-core: node tools/a11y.mjs [path...]  (server must be running)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from './pw.mjs';

const require = createRequire(import.meta.url);
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const base = process.env.BASE || 'http://localhost:4173';
const paths = process.argv.slice(2).length ? process.argv.slice(2) : [
  '/', '/about/', '/services/', '/poslugy-dlya-fizychnyh-osib/', '/simejni-pravovidnosyny/', '/advokaty/',
  '/tsiny-na-yurydychni-poslugy-i-vartist-poslug-advokata/', '/contact/', '/tendery/',
];
const b = await chromium.launch();
let total = 0;
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  for (const p of paths) {
    const page = await b.newPage({ viewport: vp });
    await page.goto(base + p, { waitUntil: 'load' });
    await page.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-visible')));
    await page.waitForTimeout(1200);
    await page.addScriptTag({ content: axeSrc });
    const res = await page.evaluate(async () => {
      const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] });
      return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 4).map((n) => n.target.join(' ') + (n.any[0] ? ' — ' + n.any[0].message : '')) }));
    });
    for (const v of res) {
      total++;
      console.log(`${p} [${vp.width}] ${v.impact} ${v.id}: ${v.help}`);
      v.nodes.forEach((n) => console.log('    ' + n.slice(0, 220)));
    }
    await page.close();
  }
}
await b.close();
console.log(total ? `\n${total} violation group(s)` : 'no axe violations');
process.exit(total ? 1 : 0);
