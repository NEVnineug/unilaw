// Renders raster brand assets (favicons, Open Graph card) from the SVG logo.
// Usage: node tools/brand-assets.mjs   (needs Playwright + fonts installed)
import { chromium } from './pw.mjs';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const brand = path.join(ROOT, 'src/assets/brand');
const fav = fs.readFileSync(path.join(brand, 'favicon.svg'), 'utf8');
const logoLight = fs.readFileSync(path.join(brand, 'logo-light.svg'), 'utf8');
const emblemPath = fs.readFileSync(path.join(brand, 'emblem-path.txt'), 'utf8');
const font = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(ROOT, 'node_modules', f)).toString('base64');

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [size, name] of [[32, 'favicon-32.png'], [180, 'apple-touch-icon.png'], [512, 'icon-512.png']]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0}svg{width:${size}px;height:${size}px;display:block}</style>${fav}`);
  await page.screenshot({ path: path.join(brand, name), omitBackground: true });
}
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(`<style>
@font-face{font-family:M;src:url(${font('@fontsource-variable/montserrat/files/montserrat-cyrillic-wght-normal.woff2')});font-weight:100 900;unicode-range:U+0400-04FF}
@font-face{font-family:M;src:url(${font('@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2')});font-weight:100 900;unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:C;font-style:italic;src:url(${font('@fontsource/cormorant-garamond/files/cormorant-garamond-cyrillic-500-italic.woff2')})}
html,body{margin:0}
.c{width:1200px;height:630px;background:#16181c;position:relative;overflow:hidden;font-family:M;color:#f4f2ee}
.l{position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,1fr);margin:0 80px}
.l span{border-left:1px solid rgba(184,154,93,.14)}.l span:last-child{border-right:1px solid rgba(184,154,93,.14)}
.e{position:absolute;right:-30px;top:40px;width:420px;opacity:.09}
.logo{position:absolute;left:80px;top:70px;width:300px}
h1{position:absolute;left:80px;top:230px;margin:0;font-size:62px;line-height:1.05;letter-spacing:-.03em;font-weight:600;width:900px}
h1 i{font-family:C;font-weight:500;color:#cdb381;font-size:1.1em}
p{position:absolute;left:80px;bottom:70px;margin:0;font-size:24px;color:#b4b6bc;display:flex;gap:18px;align-items:center}
p b{display:inline-block;width:36px;height:3px;background:#da2128}
</style><div class="c"><div class="l"><span></span><span></span><span></span><span></span></div>
<svg class="e" viewBox="30 -1 94 171"><path fill="#b89a5d" d="${emblemPath}"/></svg>
<div class="logo">${logoLight}</div>
<h1>Юридичні послуги <i>та послуги адвоката</i> в Україні та за кордоном</h1>
<p><b></b>unilaw.com.ua · +38 066 90 71 479</p></div>`);
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(brand, 'og-image.jpg'), type: 'jpeg', quality: 86 });
await browser.close();
console.log('brand assets written');
