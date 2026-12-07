// Static site build: renders every page into ./docs (ready for any static
// hosting, incl. GitHub Pages) with minified CSS/JS and copied assets.
//   BASE_URL=/subpath/ npm run build   — only affects the 404 page <base>.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { transform } from 'esbuild';
import { site, categories, directions, pricesPath } from './site.mjs';
import { homePage, aboutPage, servicesPage, categoryPage, servicePage, pricesPage, contactPage, notFoundPage } from './templates/pages.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'docs');
const SRC = path.join(ROOT, 'src');
const BASE = process.env.BASE_URL || '/';

const rm = (p) => fs.rmSync(p, { recursive: true, force: true });
const mkdir = (p) => fs.mkdirSync(p, { recursive: true });
const write = (p, s) => { mkdir(path.dirname(p)); fs.writeFileSync(p, s); };
const copyDir = (from, to, filter = () => true) => {
  mkdir(to);
  for (const f of fs.readdirSync(from)) {
    const s = path.join(from, f);
    if (fs.statSync(s).isDirectory()) copyDir(s, path.join(to, f), filter);
    else if (filter(f)) fs.copyFileSync(s, path.join(to, f));
  }
};

rm(OUT);
mkdir(OUT);

/* ---------- assets ---------- */
const css = fs.readFileSync(path.join(SRC, 'styles/main.css'), 'utf8');
const js = fs.readFileSync(path.join(SRC, 'js/main.js'), 'utf8');
const cssMin = (await transform(css, { loader: 'css', minify: true, target: ['chrome100', 'safari15', 'firefox100'] })).code;
const jsMin = (await transform(js, { loader: 'js', minify: true, target: 'es2019' })).code;
const version = crypto.createHash('sha1').update(cssMin + jsMin).digest('hex').slice(0, 8);
write(path.join(OUT, 'assets/css/main.css'), cssMin);
write(path.join(OUT, 'assets/js/main.js'), jsMin);
copyDir(path.join(SRC, 'assets/img'), path.join(OUT, 'assets/img'));
copyDir(path.join(SRC, 'assets/brand'), path.join(OUT, 'assets/brand'), (f) => !f.endsWith('.txt'));
const fontDirs = [
  ['node_modules/@fontsource-variable/montserrat/files', /^montserrat-(cyrillic|latin)-wght-normal\.woff2$/],
  ['node_modules/@fontsource/cormorant-garamond/files', /^cormorant-garamond-(cyrillic|latin)-500-(italic|normal)\.woff2$/],
];
for (const [dir, re] of fontDirs) copyDir(path.join(ROOT, dir), path.join(OUT, 'assets/fonts'), (f) => re.test(f));
fs.copyFileSync(path.join(SRC, 'send.php'), path.join(OUT, 'send.php'));

/* ---------- content ---------- */
const pagesDir = path.join(SRC, 'content/pages');
const pages = new Map();
for (const f of fs.readdirSync(pagesDir)) {
  const pg = JSON.parse(fs.readFileSync(path.join(pagesDir, f), 'utf8'));
  pages.set(pg.path, pg);
}
const images = {
  about: { src: '/assets/img/law-library.webp', w: 1024, h: 683 },
  aboutHero: { src: '/assets/img/rawpixel-567016-unsplash-copyright-min.webp', w: 1280, h: 853 },
};

const outputs = [];
const render = (p, html, opts = {}) => {
  const file = p === '/' ? 'index.html' : p.replace(/^\//, '') + 'index.html';
  write(path.join(OUT, file), html);
  if (!opts.noindex) outputs.push(p);
};
const ctxFor = (p, extra = {}) => ({ path: p, version, images, ...extra });

render('/', homePage(ctxFor('/', { images: { ...images } })));
render('/about/', aboutPage(ctxFor('/about/', { images: { about: images.aboutHero } })));
render('/services/', servicesPage(ctxFor('/services/', { section: 'services' })));

for (const cat of categories) {
  const pg = pages.get(cat.path);
  render(cat.path, categoryPage(ctxFor(cat.path, { section: 'services', category: cat.id }), pg, cat, pages));
  for (const [u] of cat.services) {
    const sp = pages.get(u);
    if (!sp) throw new Error('Missing content for ' + u);
    render(u, servicePage(ctxFor(u, { section: 'services', category: cat.id }), sp, cat));
  }
}
for (const d of directions) {
  render(d.path, servicePage(ctxFor(d.path, { section: d.path === '/advokaty/' ? '' : 'services' }), pages.get(d.path), null));
}
render(pricesPath, pricesPage(ctxFor(pricesPath), pages.get(pricesPath)));
render('/contact/', contactPage(ctxFor('/contact/')));

// 404: served for unknown URLs at any depth, so resolve links from the site root.
// On *.github.io project sites the site lives in /<repo>/, so pick the base at runtime there.
const baseScript = BASE === '/'
  ? `<script>(function(){var h=location.hostname,p=location.pathname.split('/')[1];var b=/\\.github\\.io$/.test(h)&&p?'/'+p+'/':'/';document.write('<base href="'+b+'">');})();</script>`
  : `<base href="${BASE}">`;
const nf = notFoundPage(ctxFor('/')).replace('<head>', `<head>\n${baseScript}`);
write(path.join(OUT, '404.html'), nf);

// every original page must have a counterpart
const missing = [...pages.keys()].filter((p) => !outputs.includes(p) && p !== '/');
if (missing.length) throw new Error('Pages not rendered: ' + missing.join(', '));

/* ---------- SEO files ---------- */
const today = new Date().toISOString().slice(0, 10);
write(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${outputs.map((p) => `  <url><loc>${site.domain}${p}</loc><lastmod>${today}</lastmod><priority>${p === '/' ? '1.0' : p.split('/').length > 3 ? '0.7' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`);
write(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.domain}/sitemap.xml\n`);
write(path.join(OUT, '.nojekyll'), '');
// The original linked a casino advert page; make sure it is gone for good.
write(path.join(OUT, '.htaccess'), `ErrorDocument 404 /404.html
Redirect 410 /partnery-allwin/
Redirect 301 /korporatyvne-pravo-ta-m-a /poslugy-dlya-yurydychnyh-osib/korporatyvne-pravo-ta-m-a/
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/webp "access plus 1 year"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 1 month"
</IfModule>
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript image/svg+xml application/xml
</IfModule>
`);

console.log(`Built ${outputs.length} pages + 404 → docs/ (assets v${version})`);
