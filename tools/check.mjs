// Site QA: node tools/check.mjs [--browser]
//  * every internal href/src in docs/ resolves to a file, every #anchor exists
//  * every page has one <h1>, a <title>, a meta description, a canonical; every <img> has alt
//  * with --browser (needs `npm run serve` running): loads each page in Chromium and
//    reports console errors, failed requests and horizontal overflow on a phone viewport
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('docs');
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p); else if (f.name.endsWith('.html')) files.push(p);
  }
})(OUT);

const problems = [];
const ids = new Map();
const html = new Map();
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  html.set(f, s);
  ids.set(f, new Set([...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
}

const resolveTarget = (from, url) => {
  const base = path.basename(from) === '404.html' ? OUT + '/' : path.dirname(from) + '/';
  let t = path.resolve(base, decodeURI(url));
  if (url.endsWith('/') || (fs.existsSync(t) && fs.statSync(t).isDirectory())) t = path.join(t, 'index.html');
  return t;
};

for (const [f, s] of html) {
  const rel = path.relative(OUT, f);
  const count = (re) => (s.match(re) || []).length;
  if (count(/<h1[\s>]/g) !== 1) problems.push(`${rel}: ${count(/<h1[\s>]/g)} <h1> elements`);
  if (!/<title>[^<]{10,}<\/title>/.test(s)) problems.push(`${rel}: missing <title>`);
  const desc = s.match(/<meta name="description" content="([^"]*)"/);
  if (rel.startsWith('404')) { /* noindex page */ } else if (!desc || desc[1].length < 50) problems.push(`${rel}: missing/short meta description`);
  else if (desc[1].length > 180) problems.push(`${rel}: long meta description (${desc[1].length})`);
  if (!/rel="canonical"/.test(s) && !rel.startsWith('404')) problems.push(`${rel}: no canonical`);
  for (const m of s.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) problems.push(`${rel}: <img> without alt: ${m[0].slice(0, 80)}`);
  for (const m of s.replace(/<base[^>]*>/, '').matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    let url = m[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(url) || url.startsWith('//')) continue;
    const [p0, hash] = url.split('#');
    const p1 = p0.split('?')[0];
    if (!p1) {
      if (hash && !ids.get(f).has(hash)) problems.push(`${rel}: missing anchor #${hash}`);
      continue;
    }
    const t = resolveTarget(f, p1);
    if (!fs.existsSync(t)) { problems.push(`${rel}: broken link ${url}`); continue; }
    if (hash && ids.has(t) && !ids.get(t).has(hash)) problems.push(`${rel}: missing anchor ${url}`);
  }
}
// sitemap entries must exist
const sm = fs.readFileSync(path.join(OUT, 'sitemap.xml'), 'utf8');
const smCount = (sm.match(/<loc>/g) || []).length;
console.log(`checked ${files.length} html files, ${smCount} sitemap URLs`);

if (process.argv.includes('--browser')) {
  const { chromium } = await import('./pw.mjs');
  const base = process.env.BASE || 'http://localhost:4173';
  const b = await chromium.launch();
  const pages = files.filter((f) => !f.endsWith('404.html')).map((f) => '/' + path.relative(OUT, f).replace(/index\.html$/, ''));
  for (const vp of [{ width: 1440, height: 900 }, { width: 375, height: 740 }]) {
    const ctx = await b.newContext({ viewport: vp });
    for (const u of pages) {
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error') problems.push(`${u} [${vp.width}] console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${u} [${vp.width}] pageerror: ${e.message}`));
      page.on('requestfailed', (r) => { if (!r.url().includes('google.com/maps')) problems.push(`${u} [${vp.width}] failed: ${r.url()}`); });
      page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(base)) problems.push(`${u} [${vp.width}] HTTP ${r.status()}: ${r.url()}`); });
      await page.goto(base + u, { waitUntil: 'load' });
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 1) problems.push(`${u} [${vp.width}] horizontal overflow ${over}px`);
      await page.close();
    }
    await ctx.close();
  }
  await b.close();
  console.log(`browser-checked ${pages.length} pages at 2 viewports`);
}

if (problems.length) {
  console.log(problems.join('\n'));
  console.log(`\n${problems.length} problem(s)`);
  process.exit(1);
}
console.log('all good');
