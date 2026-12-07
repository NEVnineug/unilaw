// Shared helpers and layout components.
import fs from 'node:fs';
import path from 'node:path';
import { site, categories, directions, mainNav, pricesPath, cities } from '../site.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');

export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Relative URL from page `from` (e.g. '/a/b/') to site path `to` ('/x/' or '/assets/..'). */
export function rel(from, to) {
  if (/^(https?:|mailto:|tel:|#)/.test(to)) return to;
  const depth = from.split('/').filter(Boolean).length;
  const prefix = depth ? '../'.repeat(depth) : './';
  const target = to.replace(/^\//, '');
  return (prefix + target) || './';
}

/* ---------- Icons (Lucide, ISC) ---------- */
const ICONS = ['phone', 'mail', 'map-pin', 'clock', 'arrow-right', 'arrow-up-right', 'arrow-left', 'chevron-down', 'check', 'plus', 'menu', 'x',
  'building-2', 'user-round', 'globe', 'scale', 'calculator', 'file-check-2', 'shield-check', 'circle-check', 'info', 'loader', 'search',
  'landmark', 'monitor-smartphone', 'lock', 'zap', 'award', 'file-lock-2', 'gift', 'handshake', 'briefcase'];
let spriteCache;
export function sprite() {
  if (spriteCache) return spriteCache;
  const symbols = ICONS.map((name) => {
    const svg = fs.readFileSync(path.join(ROOT, 'node_modules/lucide-static/icons', name + '.svg'), 'utf8');
    const inner = svg.replace(/<!--.*?-->/s, '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s+/g, ' ').trim();
    return `<symbol id="i-${name}" viewBox="0 0 24 24">${inner}</symbol>`;
  });
  spriteCache = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">${symbols.join('')}</svg>`;
  return spriteCache;
}
export const icon = (name, cls = '') => `<svg class="icon${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
const ARROW = () => icon('arrow-right', 'icon--arrow');

const emblemPath = fs.readFileSync(path.join(ROOT, 'src/assets/brand/emblem-path.txt'), 'utf8');
export const emblem = (cls) => `<svg class="${cls}" viewBox="30 -1 94 171" aria-hidden="true" focusable="false"><path fill="currentColor" d="${emblemPath}"/></svg>`;
export const pillarLines = () => '<div class="pillar-lines" aria-hidden="true"><div><span></span><span></span><span></span><span></span></div></div>';

/* ---------- Head / layout ---------- */
export function layout(ctx, { title, description, body, headerOver = false, jsonld = [], ogImage, noindex = false }) {
  const p = ctx.path;
  const canonical = site.domain + p;
  const og = site.domain + '/assets/brand/og-image.jpg';
  const org = {
    '@context': 'https://schema.org',
    '@type': 'LegalService',
    '@id': site.domain + '/#organization',
    name: site.legalName.replace(/[«»]/g, '"'),
    alternateName: 'УНІЛАВ',
    url: site.domain + '/',
    logo: site.domain + '/assets/brand/logo.svg',
    image: og,
    telephone: site.phones.map((x) => x.href.replace('tel:', '')),
    email: site.email,
    address: { '@type': 'PostalAddress', streetAddress: site.address.street, addressLocality: site.address.city, postalCode: site.address.zip, addressCountry: 'UA' },
    openingHours: site.hoursSchema,
    areaServed: 'UA',
    priceRange: '₴₴',
  };
  const ld = [org, ...jsonld].map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('');
  return `<!doctype html>
<html lang="uk" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
<meta property="og:type" content="website">
<meta property="og:locale" content="${site.locale}">
<meta property="og:site_name" content="УНІЛАВ — юридична компанія">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage || og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#16181c">
<link rel="icon" href="${rel(p, '/assets/brand/favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${rel(p, '/assets/brand/favicon-32.png')}" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${rel(p, '/assets/brand/apple-touch-icon.png')}">
<link rel="preload" href="${rel(p, '/assets/fonts/montserrat-cyrillic-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${rel(p, '/assets/css/main.css')}?v=${ctx.version}">
<script>document.documentElement.classList.replace('no-js','js')</script>
${ld}
</head>
<body>
<a class="skip-link" href="#main">Перейти до змісту</a>
${sprite()}
${header(ctx, headerOver)}
${drawer(ctx)}
<main id="main">
${body}
</main>
${footer(ctx)}
${mobileBar(ctx)}
<script>window.UNILAW=${JSON.stringify({ endpoint: rel(p, '/' + site.formEndpoint), email: site.email, phone: site.phones[0].label, phoneHref: site.phones[0].href })}</script>
<script src="${rel(p, '/assets/js/main.js')}?v=${ctx.version}" defer></script>
</body>
</html>`;
}

function isActive(ctx, navPath) {
  if (navPath === '/services/') return ctx.section === 'services';
  return ctx.path === navPath;
}

function header(ctx, over) {
  const p = ctx.path;
  const navItems = mainNav.map((n) => {
    const cur = isActive(ctx, n.path) ? ' aria-current="page"' : '';
    if (n.mega) {
      return `<div class="nav__item"><button class="nav__link" type="button" aria-expanded="false" aria-controls="mega" data-mega-toggle${ctx.section === 'services' ? ' aria-current="page"' : ''}>${n.label}${icon('chevron-down')}</button></div>`;
    }
    return `<div class="nav__item"><a class="nav__link" href="${rel(p, n.path)}"${cur}>${n.label}</a></div>`;
  }).join('');
  return `<header class="header${over ? ' header--over' : ''}">
  <div class="container header__inner">
    <a class="header__logo" href="${rel(p, '/')}" aria-label="УНІЛАВ — юридична компанія, на головну">
      <img class="logo-dark" src="${rel(p, '/assets/brand/logo.svg')}" alt="УНІЛАВ — юридична компанія" width="168" height="51">
      <img class="logo-light" src="${rel(p, '/assets/brand/logo-light.svg')}" alt="" width="168" height="51">
    </a>
    <nav class="nav" aria-label="Головне меню">${navItems}</nav>
    <div class="header__actions">
      <a class="header__phone" href="${site.phones[0].href}"><small>Пн–Пт, 9:00–18:00</small><span>${site.phones[0].label}</span></a>
      <a class="btn btn--sm" href="#consult">Консультація</a>
      <button class="burger" type="button" aria-label="Відкрити меню" aria-expanded="false" aria-controls="drawer" data-drawer-open>${icon('menu')}</button>
    </div>
  </div>
  ${megaMenu(ctx)}
</header>`;
}

function megaMenu(ctx) {
  const p = ctx.path;
  const cols = categories.map((c) => `<div class="mega__col">
      <h3><a href="${rel(p, c.path)}">${icon(c.icon)}${c.title}</a></h3>
      <ul>${c.services.map(([u, t]) => `<li><a href="${rel(p, u)}">${esc(t)}</a></li>`).join('')}</ul>
    </div>`).join('');
  return `<div class="mega" id="mega">
    <div class="container mega__inner">
      ${cols}
      <div class="mega__aside">
        ${directions.map((d) => `<a class="dir" href="${rel(p, d.path)}">${esc(d.title)}${icon(d.icon)}</a>`).join('')}
        <a class="dir" href="${rel(p, pricesPath)}">Ціни на послуги${icon('arrow-up-right')}</a>
        <a class="dir" href="${rel(p, '/services/')}">Усі послуги${icon('arrow-right')}</a>
        <div class="mega__cta"><a class="btn btn--block" href="#consult">Отримати консультацію ${ARROW()}</a></div>
      </div>
    </div>
  </div>`;
}

function drawer(ctx) {
  const p = ctx.path;
  const groups = categories.map((c) => `<details class="drawer__group"${ctx.category === c.id ? ' open' : ''}>
      <summary>${c.title}${icon('plus')}</summary>
      <ul>${c.services.map(([u, t]) => `<li><a href="${rel(p, u)}"${ctx.path === u ? ' aria-current="page"' : ''}>${esc(t)}</a></li>`).join('')}
      <li><a class="all" href="${rel(p, c.path)}">Усі послуги напряму →</a></li></ul>
    </details>`).join('');
  return `<div class="drawer" id="drawer" aria-hidden="true">
  <div class="drawer__backdrop" data-drawer-close></div>
  <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Меню">
    <div class="drawer__head">
      <a href="${rel(p, '/')}"><img src="${rel(p, '/assets/brand/logo.svg')}" alt="УНІЛАВ — на головну" width="150" height="46"></a>
      <button class="burger" type="button" aria-label="Закрити меню" data-drawer-close style="display:inline-flex">${icon('x')}</button>
    </div>
    <nav class="drawer__body" aria-label="Мобільне меню">
      ${groups}
      ${directions.map((d) => `<a href="${rel(p, d.path)}">${esc(d.title)}${icon('arrow-right')}</a>`).join('')}
      <a href="${rel(p, pricesPath)}">Ціни${icon('arrow-right')}</a>
      <a href="${rel(p, '/about/')}">Про нас${icon('arrow-right')}</a>
      <a href="${rel(p, '/contact/')}">Контакти${icon('arrow-right')}</a>
    </nav>
    <div class="drawer__foot">
      <div class="phones">${site.phones.map((ph) => `<a href="${ph.href}">${icon('phone')}${ph.label}</a>`).join('')}</div>
      <a class="btn btn--block" href="#consult" data-drawer-close>Отримати консультацію</a>
    </div>
  </div>
</div>`;
}

function footer(ctx) {
  const p = ctx.path;
  return `<footer class="footer on-dark">
  <div class="container">
    <div class="footer__top">
      <div class="footer__brand">
        <a href="${rel(p, '/')}"><img src="${rel(p, '/assets/brand/logo-light.svg')}" alt="УНІЛАВ — юридична компанія" width="180" height="55" loading="lazy"></a>
        <p>${esc(site.legalName)} — команда професійних юристів та адвокатів, які спеціалізуються на наданні послуг для юридичних осіб, іноземців, осіб без громадянства і фізичних осіб як на території України, так і за її межами.</p>
      </div>
      <div>
        <h2>Послуги</h2>
        <ul>
          ${categories.map((c) => `<li><a href="${rel(p, c.path)}">${c.title}</a></li>`).join('')}
          ${directions.map((d) => `<li><a href="${rel(p, d.path)}">${d.title}</a></li>`).join('')}
        </ul>
      </div>
      <div>
        <h2>Компанія</h2>
        <ul>
          <li><a href="${rel(p, '/')}">Головна</a></li>
          <li><a href="${rel(p, '/about/')}">Про нас</a></li>
          <li><a href="${rel(p, '/services/')}">Усі послуги</a></li>
          <li><a href="${rel(p, pricesPath)}">Ціни</a></li>
          <li><a href="${rel(p, '/contact/')}">Контакти</a></li>
        </ul>
      </div>
      <div>
        <h2>Контакти</h2>
        <ul class="footer__contacts">
          ${site.phones.map((ph) => `<li>${icon('phone')}<a href="${ph.href}">${ph.label}</a></li>`).join('')}
          <li>${icon('mail')}<a href="mailto:${site.email}">${site.email}</a></li>
          <li>${icon('map-pin')}<span>${esc(site.address.short)}</span></li>
          <li>${icon('clock')}<span>${site.hours}</span></li>
        </ul>
      </div>
    </div>
    <details class="footer__regions">
      <summary>${icon('plus')}Міста та регіони України, з якими ми працюємо</summary>
      <ul>${cities.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    </details>
    <div class="footer__bottom">
      <span>© ${new Date().getFullYear()} ${esc(site.legalName)}. Усі права захищені.</span>
      <span>Івано-Франківськ · вся Україна · за кордоном</span>
    </div>
  </div>
</footer>`;
}

function mobileBar() {
  return `<nav class="mobile-bar" aria-label="Швидкий зв’язок">
  <a class="btn btn--ghost" href="${site.phones[0].href}">${icon('phone')} Дзвінок</a>
  <a class="btn" href="#consult">Консультація</a>
</nav>`;
}

/* ---------- Reusable blocks ---------- */
export function crumbs(ctx, items) {
  const all = [['/', 'Головна'], ...items];
  const html = all.map(([u, t], i) => i === all.length - 1
    ? `<li><span aria-current="page">${esc(t)}</span></li>`
    : `<li><a href="${rel(ctx.path, u)}">${esc(t)}</a></li>`).join('');
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: all.map(([u, t], i) => ({ '@type': 'ListItem', position: i + 1, name: t, item: site.domain + u })) };
  return { html: `<nav aria-label="Навігаційний ланцюжок"><ol class="crumbs">${html}</ol></nav>`, ld };
}

let formSeq = 0;
export function requestForm(ctx, { full = false, submit = 'Надіслати заявку', topic = '' } = {}) {
  const id = 'f' + (++formSeq);
  const msg = full ? `<div class="field">
        <label for="${id}-email">Email <span class="opt">(необов’язково)</span></label>
        <input id="${id}-email" name="email" type="email" autocomplete="email" placeholder="you@example.com">
        <span class="field__error" aria-live="polite"></span>
      </div>
      <div class="field">
        <label for="${id}-msg">Опишіть ваше питання <span class="opt">(необов’язково)</span></label>
        <textarea id="${id}-msg" name="message" rows="4" placeholder="Коротко про ситуацію — це допоможе підготуватися до розмови"></textarea>
      </div>` : '';
  return `<form class="form" data-form novalidate action="${rel(ctx.path, '/send.php')}" method="post">
    <div class="form__fields">
      <div class="${full ? 'form__row' : 'form__group'}">
        <div class="field">
          <label for="${id}-name">Ваше ім’я</label>
          <input id="${id}-name" name="name" type="text" autocomplete="name" required placeholder="Ім’я" data-required="Вкажіть, будь ласка, ваше ім’я">
          <span class="field__error" aria-live="polite"></span>
        </div>
        <div class="field">
          <label for="${id}-phone">Телефон</label>
          <input id="${id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="+38 0__ ___ __ __" data-required="Вкажіть номер телефону">
          <span class="field__error" aria-live="polite"></span>
        </div>
      </div>
      ${msg}
      ${topic ? `<input type="hidden" name="subject" value="${esc(topic)}">` : ''}
      <div class="form__hp" aria-hidden="true"><label>Не заповнюйте це поле<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
      <button class="btn btn--block" type="submit">${submit} ${ARROW()}</button>
      <p class="form__consent">Надсилаючи форму, ви погоджуєтесь на обробку персональних даних з метою зв’язку з вами. Інформація конфіденційна.</p>
    </div>
    <div class="form__status" role="status" aria-live="polite"></div>
  </form>`;
}

export function ctaBand(ctx, { title = 'Потрібен юридичний супровід?', text = 'Залиште заявку — наш фахівець зв’яжеться з вами, щоб уточнити деталі та запропонувати план дій.', topic = '' } = {}) {
  return `<section class="section cta-band on-dark" id="consult" aria-labelledby="cta-title">
  ${pillarLines()}
  ${emblem('cta-band__emblem')}
  <div class="container cta-band__grid">
    <div data-reveal>
      <p class="eyebrow">Консультація</p>
      <h2 class="h2" id="cta-title">${esc(title)}</h2>
      <p class="lead" style="margin-top:1.25rem">${esc(text)}</p>
      <div class="phones">${site.phones.map((ph) => `<a href="${ph.href}">${icon('phone')}${ph.label}</a>`).join('')}</div>
      <p class="cta-band__free">${icon('gift')} Online-консультація — безкоштовно · <a href="mailto:${site.email}" style="color:inherit">${site.email}</a></p>
    </div>
    <div class="request-card" data-reveal style="--d:.1s">
      <h3 class="request-card__title">Замовити консультацію</h3>
      <p class="request-card__text">Передзвонимо в робочий час: ${site.hours}.</p>
      ${requestForm(ctx, { topic })}
    </div>
  </div>
</section>`;
}

export function faqList(items, renderBlocks) {
  return `<div class="faq">${items.map((f) => `<details>
    <summary><span>${esc(f.q)}</span><span class="faq__toggle" aria-hidden="true"></span></summary>
    <div class="faq__body">${renderBlocks(f.a)}</div>
  </details>`).join('')}</div>`;
}

export function faqLd(items) {
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.map((b) => b.text || (b.items || []).join('; ')).join(' ') } })),
  };
}

export const img = (ctx, im, { alt = '', cls = 'photo', sizes = '', eager = false } = {}) =>
  `<img class="${cls}" src="${rel(ctx.path, im.src)}" alt="${esc(alt)}" width="${im.w}" height="${im.h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${sizes ? ` sizes="${sizes}"` : ''}>`;

export { ARROW };
