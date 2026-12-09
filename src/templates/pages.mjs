// Page templates.
import { esc, rel, icon, emblem, pillarLines, layout, crumbs, requestForm, ctaBand, faqList, faqLd, img, ARROW } from './core.mjs';
import { renderBlocks, renderPriceSection } from './blocks.mjs';
import { site, categories, directions, pricesPath, cities, home, about, servicesHub } from '../site.mjs';

const tocLabel = (t) => (t.length > 72 ? t.slice(0, 70).replace(/\s+\S*$/, '') + '…' : t);
const isPriceTitle = (t) => /^(вартість|ціни|ціна)\b/i.test(t);
const h2t = (t) => t.replace(/\s*:\s*$/, '');
const unshout = (s) => { const L = s.replace(/[^A-Za-zА-ЯІЇЄҐа-яіїєґ]/g, ''); if (!L || L.replace(/[^A-ZА-ЯІЇЄҐ]/g, '').length / L.length < 0.6) return s; const t = s.toLowerCase().replace(/«унілав»/g, '«УНІЛАВ»').replace(/україн/g, 'Україн'); return t.charAt(0).toUpperCase() + t.slice(1); };
const first = (s, n = 200) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s);

/* ============================== HOME ============================== */
export function homePage(ctx) {
  const p = ctx.path;
  const [bizz, priv, forn] = categories;
  const tabs = categories.map((c, i) => `<button class="tab" role="tab" id="tab-${c.id}" aria-controls="panel-${c.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${c.title}<sup>${c.services.length}</sup></button>`).join('');
  const panels = categories.map((c, i) => `<div class="tabpanel" role="tabpanel" id="panel-${c.id}" aria-labelledby="tab-${c.id}"${i ? ' hidden' : ''}>
      <div class="tabpanel__intro">
        <h3 class="h3">${c.title}</h3>
        <p style="margin-top:1rem">${esc(c.intro)}</p>
        <div class="btn-row"><a class="link-arrow" href="${rel(p, c.path)}">Детальніше про напрям ${ARROW()}</a></div>
      </div>
      <ul class="svc-list">${c.services.map(([u, t]) => `<li><a href="${rel(p, u)}"><span>${esc(t)}</span>${icon('arrow-right')}</a></li>`).join('')}</ul>
    </div>`).join('');

  const reviews = home.testimonials.map((r, i) => `<figure class="review" aria-label="Відгук ${i + 1} з ${home.testimonials.length}">
      <div class="review__mark" aria-hidden="true">“</div>
      <blockquote${r.text.length > 420 ? ' class="is-long"' : ''}><p>${esc(r.text)}</p></blockquote>${r.text.length > 420 ? '<button class="review__more" type="button" aria-expanded="false">Читати повністю</button>' : ''}
      <figcaption><span class="review__avatar" aria-hidden="true">${esc(r.name[0])}</span><span><span class="review__name">${esc(r.name)}</span><br><span class="review__topic">${esc(r.topic)}</span></span></figcaption>
    </figure>`).join('');

  const body = `
<section class="hero on-dark" aria-labelledby="hero-title">
  ${pillarLines()}
  ${emblem('hero__emblem')}
  <div class="container">
    <div class="hero__grid">
      <div>
        <p class="eyebrow">${esc(home.heroEyebrow)}</p>
        <h1 class="hero__title" id="hero-title">Професійні юридичні послуги <span class="accent">та послуги адвоката</span> в Україні та за кордоном</h1>
        <p class="hero__lead">Для бізнесу, фізичних осіб та іноземців. ${esc(home.heroLead)}</p>
        <div class="btn-row">
          <a class="btn" href="#consult">Отримати консультацію ${ARROW()}</a>
          <a class="hero__phone" href="${site.phones[0].href}">${icon('phone')}${site.phones[0].label}</a>
        </div>
      </div>
      <div class="request-card">
        <h2 class="request-card__title">Потрібна юридична допомога?</h2>
        <p class="request-card__text">Залиште заявку, щоб замовити зустріч та отримати відповіді на всі ваші запитання.</p>
        ${requestForm(ctx, { submit: 'Замовити зустріч', topic: 'Заявка з головної (перший екран)' })}
        <p class="request-card__note">${icon('gift')} Online-консультація — безкоштовно</p>
      </div>
    </div>
    <nav class="hero__routes" aria-label="Оберіть, кому потрібна допомога">
      ${[[bizz, 'Для бізнесу'], [priv, 'Для фізичних осіб'], [forn, 'Для іноземців']].map(([c, label]) => `<a class="route" href="${rel(p, c.path)}">
        <span class="route__icon">${icon(c.icon)}</span>
        <span class="route__title">${label}</span>
        <span class="route__text">${esc(c.short)}</span>
        <span class="route__arrow">${icon('arrow-up-right')}</span>
      </a>`).join('')}
    </nav>
  </div>
</section>

<section aria-label="Компанія в цифрах">
  <div class="container">
    <div class="facts">
      ${home.facts.map((f, i) => `<div class="fact" data-reveal style="--d:${i * 0.06}s"><div class="fact__value">${esc(f.value)}</div><div class="fact__label">${esc(f.label)}</div></div>`).join('')}
    </div>
  </div>
</section>

<section class="section" id="practice" aria-labelledby="practice-title">
  <div class="container">
    <div class="section-head" data-reveal>
      <div><p class="eyebrow">Це те, що ми робимо</p><h2 class="h2" id="practice-title">Послуги, що закривають <span class="accent">будь-яке</span> правове питання</h2></div>
      <p class="lead">Спектр послуг надзвичайно великий — оберіть свою ситуацію або просто зателефонуйте, і ми зорієнтуємо.</p>
    </div>
    <div data-reveal>
      <div class="tabs__list" role="tablist" aria-label="Напрями послуг">${tabs}</div>
      ${panels}
    </div>
    <div class="directions">
      ${directions.map((d, i) => `<a class="direction" href="${rel(p, d.path)}" data-reveal style="--d:${i * 0.08}s">
        <span class="direction__icon">${icon(d.icon)}</span>
        <h3>${esc(d.title)}${icon('arrow-up-right')}</h3>
        <p>${esc(d.short)}</p>
      </a>`).join('')}
    </div>
  </div>
</section>

<section class="section section--paper" aria-labelledby="about-title">
  ${pillarLines()}
  <div class="container about-teaser">
    <div class="about-teaser__body" data-reveal>
      <p class="eyebrow">Кілька слів про компанію</p>
      <h2 class="statement" id="about-title">Наш пріоритет — <span class="accent">успішне вирішення</span> справи кожного клієнта.</h2>
      <div class="stack" style="margin-top:2rem">${home.about.text.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
      <a class="link-arrow" href="${rel(p, '/about/')}">Більше про «УНІЛАВ» ${ARROW()}</a>
    </div>
    <div class="about-teaser__media photo-wrap" data-reveal style="--d:.1s">
      ${img(ctx, ctx.images.about, { alt: 'Полиці з юридичною літературою в бібліотеці' })}
    </div>
  </div>
</section>

<section class="section section--dark on-dark" aria-labelledby="why-title">
  ${pillarLines()}
  <div class="container why">
    <div data-reveal>
      <p class="eyebrow">Провідна компанія</p>
      <h2 class="h2" id="why-title">Чому з нами <span class="accent">працюють</span></h2>
      <p class="lead" style="margin-top:1.25rem">${esc(home.why.lead)}</p>
      <ul class="why__points">${home.why.points.map((x) => `<li>${icon('check')}${esc(x)}</li>`).join('')}</ul>
    </div>
    <div data-reveal style="--d:.1s">
      <h3 class="sr-only">Наші переваги</h3>
      <ol class="adv">${home.why.advantages.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="when-title">
  <div class="container">
    <div class="section-head" data-reveal>
      <div><p class="eyebrow">Коли звертатися</p><h2 class="h2" id="when-title">${esc(home.when.title)}</h2></div>
      <p class="lead">${esc(home.when.lead)}</p>
    </div>
    <div class="when" data-reveal>
      <div class="when__col">
        <h3>${icon('user-round')}Для фізичних осіб</h3>
        <ul class="checks">${home.when.private.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <p class="note">${esc(home.when.privateNote)}</p>
        <a class="link-arrow" href="${rel(p, priv.path)}">Послуги для фізичних осіб ${ARROW()}</a>
      </div>
      <div class="when__col">
        <h3>${icon('building-2')}Для юридичних осіб</h3>
        <ul class="checks">${home.when.business.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <a class="link-arrow" href="${rel(p, bizz.path)}">Послуги для бізнесу ${ARROW()}</a>
      </div>
    </div>
  </div>
</section>

<section class="section section--tight" aria-labelledby="practices-title" style="padding-top:0">
  <div class="container">
    <div class="section-head section-head--stack" data-reveal>
      <p class="eyebrow">Галузі права</p>
      <h2 class="h2" id="practices-title">${esc(home.practices.title)}, якими займається «УНІЛАВ»</h2>
    </div>
    <div class="practices">
      ${home.practices.items.map(([t, d], i) => `<div class="practice" data-reveal style="--d:${i * 0.06}s"><span class="num">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}
    </div>
    <p class="practices-note" data-reveal>${icon('landmark')}${esc(home.practices.note)}</p>
  </div>
</section>

<section class="section section--paper" aria-labelledby="process-title">
  ${pillarLines()}
  <div class="container">
    <div class="section-head" data-reveal>
      <div><p class="eyebrow">Порядок співпраці</p><h2 class="h2" id="process-title">${esc(home.process.title)}</h2></div>
      <p class="lead">Ми прагнемо зробити юридичні послуги максимально простими, щоб ви отримали повноцінний захист та комплексний супровід.</p>
    </div>
    <ol class="steps">
      ${home.process.steps.map(([t, d], i) => `<li class="step" data-reveal style="--d:${i * 0.08}s"><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}
    </ol>
    <div class="remote-note" data-reveal>${icon('monitor-smartphone')}<p>${esc(home.process.remote)}</p></div>
  </div>
</section>

<section class="section" aria-labelledby="pricing-title">
  <div class="container pricing">
    <div data-reveal>
      <p class="eyebrow">Ціни</p>
      <h2 class="h2" id="pricing-title">Прозора вартість <span class="accent">юридичних послуг</span></h2>
      <p class="lead" style="margin-top:1.25rem">Вартість визначається індивідуально й залежить від кількох факторів:</p>
      <ul class="pricing__factors">${home.pricing.factors.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    </div>
    <div data-reveal style="--d:.1s">
      <ul class="price-rows">
        ${home.pricing.samples.map(([n, v]) => `<li class="price-row"><span class="price-row__name">${esc(n)}</span><span class="price-row__value${/безкошт/i.test(v) ? ' free' : ''}">${esc(v)}</span></li>`).join('')}
      </ul>
      <a class="link-arrow" href="${rel(p, pricesPath)}">Повний прайс-лист ${ARROW()}</a>
    </div>
  </div>
</section>

<section class="section section--paper" aria-labelledby="reviews-title">
  <div class="container reviews" data-slider>
    <div data-reveal>
      <p class="eyebrow">Відгуки</p>
      <h2 class="h2" id="reviews-title">Що говорять <span class="accent">наші клієнти</span></h2>
      <div class="reviews__nav">
        <button class="icon-btn" type="button" data-slider-prev aria-label="Попередній відгук">${icon('arrow-left')}</button>
        <button class="icon-btn" type="button" data-slider-next aria-label="Наступний відгук">${icon('arrow-right')}</button>
        <span class="reviews__count" data-slider-count aria-live="polite"></span>
      </div>
    </div>
    <div class="reviews__track" data-slider-track tabindex="0" aria-label="Відгуки клієнтів, гортайте стрілками" data-reveal style="--d:.1s">${reviews}</div>
  </div>
</section>

<section class="section" aria-labelledby="faq-title">
  <div class="container faq-wrap">
    <div data-reveal>
      <p class="eyebrow">Питання — відповіді</p>
      <h2 class="h2" id="faq-title">Часті <span class="accent">запитання</span></h2>
      <p class="lead" style="margin-top:1.25rem">Не знайшли відповіді? Зателефонуйте — ми охоче відповімо в офісі чи по телефону.</p>
    </div>
    <div data-reveal style="--d:.1s">${faqList(home.faq, (b) => renderBlocks(b, ctx))}</div>
  </div>
</section>

${ctaBand(ctx, { title: 'Щоб отримати консультацію — залиште заявку', text: 'Наш юрист та адвокат гарантують висококваліфіковану допомогу у вирішенні вашого питання. Телефонуйте, пишіть або замовляйте консультацію через форму.', topic: 'Заявка з головної' })}
`;
  return layout(ctx, { title: home.title, description: home.description, body, headerOver: true, jsonld: [faqLd(home.faq)] });
}

/* ============================== ABOUT ============================== */
export function aboutPage(ctx) {
  const p = ctx.path;
  const bc = crumbs(ctx, [['/about/', 'Про нас']]);
  const body = `
<section class="page-hero page-hero--dark on-dark">
  ${pillarLines()}
  ${emblem('page-hero__emblem')}
  <div class="container">
    ${bc.html}
    <div class="page-hero__grid">
      <div>
        <p class="eyebrow">Юридична компанія</p>
        <h1>Відчуйте <span class="accent">відмінність</span></h1>
        <p class="lead">${esc(about.lead)}</p>
        <div class="btn-row"><a class="btn" href="#consult">Отримати консультацію ${ARROW()}</a><a class="btn btn--ghost" href="${rel(p, '/services/')}">Наші послуги</a></div>
      </div>
      <div class="page-hero__media photo-wrap">${img(ctx, ctx.images.about, { alt: 'Ділове рукостискання над столом з документами', eager: true })}</div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container split">
    <div data-reveal>
      <p class="eyebrow">Хто ми</p>
      <p class="quote-block">${esc(about.promise.replace('Співпраця з нами — це ', 'Співпраця з нами — '))}</p>
    </div>
    <div class="prose" data-reveal style="--d:.1s">
      <p class="prose-intro">${esc(about.team)}</p>
      <p>${esc(about.experience)}</p>
      <div class="callout">Переваги нашої роботи полягають у якісному наданні послуг, забезпеченні комерційної таємниці, конфіденційності даних клієнта та оперативному вирішенні проблеми.</div>
    </div>
  </div>
</section>

<section class="section section--dark on-dark" aria-labelledby="principles-title">
  ${pillarLines()}
  <div class="container">
    <div class="section-head" data-reveal>
      <div><p class="eyebrow">Принципи</p><h2 class="h2" id="principles-title">На чому тримається <span class="accent">співпраця</span></h2></div>
    </div>
    <div class="principles">
      ${about.principles.map(([t, d], i) => `<div class="principle" data-reveal style="--d:${i * 0.07}s"><span class="num">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="comp-title">
  <div class="container">
    <div class="section-head" data-reveal>
      <div><p class="eyebrow">Компетенції</p><h2 class="h2" id="comp-title">Чим ми можемо <span class="accent">допомогти</span></h2></div>
      <p class="lead">Працюємо по всій Україні та за кордоном — з бізнесом, приватними особами, іноземцями та особами без громадянства.</p>
    </div>
    <ul class="competence">
      ${about.competence.map((c) => `<li data-reveal><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></li>`).join('')}
    </ul>
    <div class="directions" style="margin-top:3rem">
      ${categories.map((c, i) => `<a class="direction" href="${rel(p, c.path)}" data-reveal style="--d:${i * 0.08}s"><span class="direction__icon">${icon(c.icon)}</span><h3>${c.title}${icon('arrow-up-right')}</h3><p>${esc(c.short)}</p></a>`).join('')}
    </div>
  </div>
</section>

${ctaBand(ctx, { topic: 'Заявка зі сторінки «Про нас»' })}`;
  return layout(ctx, { title: about.title, description: about.description, body, jsonld: [bc.ld] });
}

/* ============================== SERVICES HUB ============================== */
export function servicesPage(ctx) {
  const p = ctx.path;
  const bc = crumbs(ctx, [['/services/', 'Послуги']]);
  const rows = [
    ...categories.map((c) => ({ path: c.path, title: c.title, text: c.intro, list: c.services })),
    ...directions.map((d) => ({ path: d.path, title: d.title, text: d.short, list: null })),
  ];
  const body = `
<section class="page-hero">
  ${pillarLines()}
  ${emblem('page-hero__emblem')}
  <div class="container">
    ${bc.html}
    <div class="page-hero__grid page-hero__grid--single">
      <div>
        <p class="eyebrow">Що ми пропонуємо</p>
        <h1>Послуги юриста та адвоката</h1>
        <p class="lead">${esc(servicesHub.lead)}</p>
        <div class="btn-row"><a class="btn" href="#consult">Отримати консультацію ${ARROW()}</a><a class="btn btn--ghost" href="${rel(p, pricesPath)}">Ціни на послуги</a></div>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    ${rows.map((r, i) => `<div class="hub-row" data-reveal>
      <div class="hub-row__head">
        <span class="num">0${i + 1}</span>
        <h2><a href="${rel(p, r.path)}">${esc(r.title)}</a></h2>
        <p>${esc(r.text)}</p>
        <a class="link-arrow" href="${rel(p, r.path)}">${r.list ? 'Перейти до напряму' : 'Детальніше'} ${ARROW()}</a>
      </div>
      ${r.list ? `<ul class="svc-list">${r.list.map(([u, t]) => `<li><a href="${rel(p, u)}"><span>${esc(t)}</span>${icon('arrow-right')}</a></li>`).join('')}</ul>` : `<div class="callout" style="align-self:center">${esc(r.text)}</div>`}
    </div>`).join('')}
  </div>
</section>

<section class="section section--dark on-dark">
  ${pillarLines()}
  <div class="container split">
    <div class="motto" data-reveal>${servicesHub.motto.map((m) => `<span>${m}!</span>`).join('')}</div>
    <div class="stack" data-reveal style="--d:.1s">
      <p class="lead">${esc(servicesHub.mottoText)}</p>
      <p class="lead">${esc(servicesHub.closing)}</p>
    </div>
  </div>
</section>

${ctaBand(ctx, { topic: 'Заявка зі сторінки «Послуги»' })}`;
  return layout(ctx, { title: servicesHub.title, description: servicesHub.description, body, jsonld: [bc.ld] });
}

/* ============================== ARTICLE (category & service pages) ============================== */
function prepareArticle(page) {
  // Pick the hero lead and the rest of the intro.
  let lead = page.lead.slice();
  let sections = page.sections.map((s) => ({ ...s, blocks: s.blocks.slice() }));
  let heroLead = '';
  if (lead.length) {
    heroLead = lead.shift();
  } else if (sections.length && sections[0].blocks[0] && sections[0].blocks[0].t === 'p') {
    heroLead = sections[0].blocks[0].text;
    sections[0].blocks.shift();
  }
  let introRest = [];
  if (heroLead.length > 360) {
    const m = heroLead.match(/^(.{80,320}?[.!?])\s/);
    if (m) {
      introRest.push(heroLead.slice(m[1].length).trim());
      heroLead = m[1];
    }
  }
  introRest = introRest.concat(lead);
  sections = sections.filter((s) => s.blocks.some((b) => b.t !== 'img') || s.title);
  return { heroLead, introRest, sections };
}

function articleBody(ctx, page, { sections, introRest, skip = () => false, alt }) {
  // images: hero image + at most two inline images
  const heroSrc = page.images[0] && page.images[0].src;
  const allowed = new Set();
  for (const s of sections) {
    if (isPriceTitle(s.title)) continue;
    for (const b of s.blocks) if (b.t === 'img' && b.src !== heroSrc && allowed.size < 2) allowed.add(b.src);
  }
  // an untitled section that opens with a sub-heading: promote it to the section title (keeps h2 → h3 order)
  const visible = sections.filter((s) => !skip(s)).map((s) => (!s.title && s.blocks[0] && s.blocks[0].t === 'h' ? { ...s, title: s.blocks[0].text, blocks: s.blocks.slice(1) } : s));
  let n = 0;
  const seenTitles = new Set();
  const secHtml = visible.map((s) => {
    const id = 'section-' + (++n);
    s._id = id;
    // the source repeats some section titles; only the first one becomes a named landmark
    const named = s.title && !seenTitles.has(s.title);
    if (s.title) seenTitles.add(s.title);
    const inner = isPriceTitle(s.title) ? renderPriceSection(s, ctx) : renderBlocks(s.blocks, ctx, { images: allowed, alt });
    return `<section class="prose-section" id="${id}"${named ? ` aria-labelledby="${id}-t"` : ''}>
      ${s.title ? `<h2 id="${id}-t">${esc(h2t(s.title))}</h2>` : ''}
      ${inner}
    </section>`;
  }).join('\n');
  const intro = introRest.length ? `<section class="prose-section" id="section-0">${introRest.map((t, i) => `<p${i === 0 ? ' class="prose-intro"' : ''}>${esc(t)}</p>`).join('')}</section>` : '';
  const faq = page.faq && page.faq.length ? `<section class="page-faq" id="faq" aria-labelledby="faq-t"><p class="eyebrow">Питання — відповіді</p><h2 id="faq-t">Часті запитання</h2>${faqList(page.faq, (b) => renderBlocks(b, ctx))}</section>` : '';
  const toc = visible.filter((s) => s.title).map((s) => `<li><a href="#${s._id}">${esc(tocLabel(h2t(s.title)))}</a></li>`).join('') + (faq ? '<li><a href="#faq">Часті запитання</a></li>' : '');
  return { html: `<div class="prose">${intro}${secHtml}${faq}</div>`, toc };
}

function asideCard(ctx) {
  return `<div class="aside-card on-dark">
    <h2>Потрібна консультація з вашого питання?</h2>
    <p>Online-консультація — безкоштовно. ${site.hours}.</p>
    ${site.phones.map((ph) => `<a class="tel" href="${ph.href}">${icon('phone')}${ph.label}</a>`).join('')}
    <a class="btn btn--block btn--sm" href="#consult">Залишити заявку</a>
  </div>`;
}

function cleanTitle(page) {
  let t = (page.source_title || page.h1).replace(/\s*[-–—]\s*УНІЛАВ.*$/i, '').trim();
  if (t === t.toUpperCase()) t = page.h1;
  return `${t} — УНІЛАВ, юридична компанія`;
}
function cleanDesc(page) {
  return (page.source_description || '').replace(/☎️/g, '☎').replace(/\s*Чекаємо!?/g, '').replace(/\s+/g, ' ').replace(/\.\.\.$/, '').trim();
}

export function categoryPage(ctx, page, cat, services) {
  const p = ctx.path;
  const bc = crumbs(ctx, [['/services/', 'Послуги'], [cat.path, cat.title]]);
  const { heroLead, introRest, sections } = prepareArticle(page);
  const body = articleBody(ctx, page, { sections, introRest, alt: page.h1, skip: (s) => /ключових|серед наших юридичних послуг є/i.test(s.title) && s.blocks.every((b) => b.t !== 'p' || b.text.length < 40) });
  const cards = cat.services.map(([u, t]) => {
    const sp = services.get(u);
    const d = sp ? (prepareArticle(sp).heroLead || '') : '';
    return `<a class="svc-card" href="${rel(p, u)}" data-reveal><h3>${esc(t)}</h3>${d ? `<p>${esc(first(unshout(d), 220))}</p>` : ''}<span class="more">Детальніше ${icon('arrow-right')}</span></a>`;
  }).join('');
  const html = `
<section class="page-hero">
  ${pillarLines()}
  ${emblem('page-hero__emblem')}
  <div class="container">
    ${bc.html}
    <div class="page-hero__grid">
      <div>
        <p class="eyebrow">Послуги ${cat.title.replace('Для', 'для')}</p>
        <h1>${esc(page.h1)}</h1>
        <p class="lead">${esc(cat.intro)}</p>
        <div class="btn-row"><a class="btn" href="#consult">Отримати консультацію ${ARROW()}</a><a class="btn btn--ghost" href="#services">${cat.services.length} напрямів ${icon('chevron-down')}</a></div>
      </div>
      ${page.images[0] ? `<div class="page-hero__media photo-wrap">${img(ctx, page.images[0], { alt: page.h1, eager: true })}</div>` : ''}
    </div>
  </div>
</section>

<section class="section" id="services" aria-labelledby="svc-title">
  <div class="container">
    <div class="section-head" data-reveal>
      <div><p class="eyebrow">Напрями</p><h2 class="h2" id="svc-title">Оберіть <span class="accent">вашу ситуацію</span></h2></div>
      <p class="lead${heroLead.length > 280 ? ' lead--long' : ''}">${esc(heroLead)}</p>
    </div>
    <div class="svc-grid">${cards}</div>
  </div>
</section>

<section class="section section--tight" style="padding-top:0">
  <div class="container article-layout">
    <aside class="aside" aria-label="Зміст сторінки">
      ${body.toc ? `<nav class="toc"><p class="toc__title">Зміст</p><ol>${body.toc}</ol></nav>` : ''}
      ${asideCard(ctx)}
    </aside>
    ${body.html}
  </div>
</section>

${ctaBand(ctx, { topic: cat.title })}`;
  const ld = [bc.ld];
  if (page.faq.length) ld.push(faqLd(page.faq));
  return layout(ctx, { title: cleanTitle(page), description: cleanDesc(page), body: html, jsonld: ld });
}

export function servicePage(ctx, page, cat) {
  const p = ctx.path;
  const trail = cat ? [['/services/', 'Послуги'], [cat.path, cat.title], [page.path, page.h1]] : [['/services/', 'Послуги'], [page.path, page.h1]];
  const bc = crumbs(ctx, trail);
  const { heroLead, introRest, sections } = prepareArticle(page);
  const body = articleBody(ctx, page, { sections, introRest, alt: page.h1 });
  const siblings = cat ? cat.services : directions.map((d) => [d.path, d.title]);
  const eyebrow = cat ? `Послуги ${cat.title.replace('Для', 'для')}` : 'Напрям практики';
  const html = `
<section class="page-hero">
  ${pillarLines()}
  ${emblem('page-hero__emblem')}
  <div class="container">
    ${bc.html}
    <div class="page-hero__grid${page.images[0] ? '' : ' page-hero__grid--single'}">
      <div>
        <p class="eyebrow">${esc(eyebrow)}</p>
        <h1>${esc(page.h1)}</h1>
        <p class="lead${heroLead.length > 280 ? ' lead--long' : ''}">${esc(heroLead)}</p>
        <div class="btn-row"><a class="btn" href="#consult">Отримати консультацію ${ARROW()}</a><a class="btn btn--ghost" href="${site.phones[0].href}">${icon('phone')}${site.phones[0].label}</a></div>
        <ul class="hero-meta"><li>${icon('gift')}Online-консультація безкоштовно</li><li>${icon('globe')}Україна та за кордоном</li><li>${icon('lock')}Конфіденційно</li></ul>
      </div>
      ${page.images[0] ? `<div class="page-hero__media photo-wrap">${img(ctx, page.images[0], { alt: page.h1, eager: true })}</div>` : ''}
    </div>
  </div>
</section>

<section class="section">
  <div class="container article-layout">
    <aside class="aside" aria-label="Зміст сторінки">
      ${body.toc ? `<nav class="toc"><p class="toc__title">Зміст</p><ol>${body.toc}</ol></nav>` : ''}
      ${asideCard(ctx)}
    </aside>
    ${body.html}
  </div>
</section>

<section class="section section--paper section--tight" aria-labelledby="rel-title">
  <div class="container">
    <div class="section-head" data-reveal>
      <div><p class="eyebrow">${cat ? cat.title : 'Інші напрями'}</p><h2 class="h3" id="rel-title">${cat ? 'Інші послуги цього напряму' : 'Інші напрями практики'}</h2></div>
      ${cat ? `<a class="link-arrow" style="justify-self:end" href="${rel(p, cat.path)}">Усі послуги ${cat.title.replace('Для', 'для')} ${ARROW()}</a>` : `<a class="link-arrow" style="justify-self:end" href="${rel(p, '/services/')}">Усі послуги ${ARROW()}</a>`}
    </div>
    <nav class="related" aria-label="Пов’язані послуги">
      ${siblings.map(([u, t]) => `<a href="${rel(p, u)}"${u === page.path ? ' aria-current="page"' : ''}>${esc(t)}${icon('arrow-right')}</a>`).join('')}
    </nav>
  </div>
</section>

${ctaBand(ctx, { topic: page.h1 })}`;
  const ld = [bc.ld, { '@context': 'https://schema.org', '@type': 'Service', name: page.h1, serviceType: page.h1, provider: { '@id': site.domain + '/#organization' }, areaServed: 'UA', url: site.domain + page.path }];
  if (page.faq.length) ld.push(faqLd(page.faq));
  return layout(ctx, { title: cleanTitle(page), description: cleanDesc(page), body: html, jsonld: ld });
}

/* ============================== PRICES ============================== */
export function pricesPage(ctx, page) {
  const p = ctx.path;
  const bc = crumbs(ctx, [[pricesPath, 'Ціни']]);
  // Build price groups: an h2 opens a group; h3 inside becomes a sub-heading.
  const groups = [];
  const textSections = [];
  for (const s of page.sections) {
    const hasPrices = s.blocks.some((b) => b.t === 'prices');
    if (hasPrices) {
      // the original page nests "Загальні умови" (and the closing text) inside the last price section
      const cut = s.blocks.findIndex((b) => b.t === 'h' && /^загальні умови/i.test(b.text));
      if (cut > -1) {
        groups.push({ ...s, blocks: s.blocks.slice(0, cut) });
        textSections.push({ title: 'Загальні умови', blocks: s.blocks.slice(cut + 1).filter((b) => b.t !== 'img') });
      } else groups.push(s);
    } else {
      textSections.push(s);
    }
  }
  const fmt = (v) => v.replace(/,00/g, '').replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1 ').replace(/грн\.?/g, 'грн').replace(/БЕЗКОШТОВНО/i, 'Безкоштовно');
  const groupTitle = (t) => t.replace(/:$/, '');
  const groupHtml = groups.map((g, gi) => {
    const id = 'prices-' + (gi + 1);
    g._id = id;
    const inner = g.blocks.map((b) => {
      if (b.t === 'h') return `<h3>${esc(b.text.replace(/:$/, ''))}</h3>`;
      if (b.t === 'prices') return `<ul class="price-table">${b.items.map((it) => {
        const note = it.note && it.note !== it.price ? it.note : '';
        return `<li class="price-item"><span class="price-item__title">${esc(it.title)}</span>${note ? `<span class="price-item__note">${esc(note)}</span>` : ''}<span class="price-item__price${/безкошт/i.test(it.price) ? ' free' : ''}">${esc(fmt(it.price))}</span></li>`;
      }).join('')}</ul>`;
      if (b.t === 'p') return `<p class="muted" style="margin-top:1rem">${esc(b.text)}</p>`;
      return '';
    }).join('');
    return `<section class="price-group" id="${id}" aria-labelledby="${id}-t"><h2 id="${id}-t">${esc(groupTitle(g.title))}</h2>${inner}</section>`;
  }).join('');

  const intro = textSections.filter((s) => /^(Прайс|Вартість послуг юриста)/i.test(s.title));
  const terms = textSections.find((s) => /загальні умови/i.test(s.title)) || { blocks: [] };
  const termsParas = terms.blocks.filter((b) => b.t === 'p').map((b) => b.text);
  // Split "Загальні умови" content into structured cards with short labels.
  const labels = ['Способи оплати', 'Погодинна оплата', 'Що вважається годиною роботи', 'Ведення справ у суді', 'Виїзди юриста чи адвоката', 'Виїзди у кримінальному процесі', 'Платежі третім особам'];
  const closing = textSections.find((s) => /справедливі, адекватні/i.test(s.title));
  const termsIdx = termsParas.findIndex((t) => /^Вам потрібен юрист/i.test(t));
  const termsList = termsIdx > -1 ? termsParas.slice(0, termsIdx) : termsParas;
  const after = termsIdx > -1 ? termsParas.slice(termsIdx) : [];
  const toc = groups.map((g) => `<li><a href="#${g._id}">${esc(tocLabel(groupTitle(g.title)))}</a></li>`).join('') + '<li><a href="#terms">Загальні умови</a></li>';

  const html = `
<section class="page-hero">
  ${pillarLines()}
  ${emblem('page-hero__emblem')}
  <div class="container">
    ${bc.html}
    <div class="page-hero__grid">
      <div>
        <p class="eyebrow">Ціни, тарифи, вартість</p>
        <h1>${esc(page.h1)}</h1>
        <p class="lead">${esc(intro[1] ? intro[1].blocks.map((b) => b.text).filter(Boolean)[0] : '')}</p>
        <div class="btn-row"><a class="btn" href="#consult">Розрахувати вартість ${ARROW()}</a><a class="btn btn--ghost" href="#terms">Загальні умови</a></div>
      </div>
      <div class="request-card" style="box-shadow:var(--shadow-2)">
        <p class="eyebrow" style="margin-bottom:.5rem">Почніть з цього</p>
        <ul class="price-rows" style="border-top:0">
          <li class="price-row"><span class="price-row__name">Online-консультація</span><span class="price-row__value free">Безкоштовно</span></li>
          <li class="price-row"><span class="price-row__name">Усна консультація, 30 хв</span><span class="price-row__value">500 грн</span></li>
          <li class="price-row"><span class="price-row__name">Письмова консультація</span><span class="price-row__value">750 грн</span></li>
        </ul>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container prices-layout">
    <aside class="aside" aria-label="Розділи прайс-листа">
      <nav class="toc"><p class="toc__title">Розділи</p><ol>${toc}</ol></nav>
      ${asideCard(ctx)}
    </aside>
    <div>
      <div class="prose" style="margin-bottom:2.5rem">${(intro[1] ? intro[1].blocks.slice(1) : []).concat(intro[0] ? intro[0].blocks : []).filter((b) => b.t === 'p').map((b) => `<p>${esc(b.text)}</p>`).join('')}</div>
      <div class="price-search">
        <label class="sr-only" for="price-search">Пошук послуги в прайс-листі</label>
        ${icon('search')}<input id="price-search" type="search" placeholder="Знайти послугу: наприклад, «позовна заява» або «обшук»" autocomplete="off">
        <p class="price-search__empty">Нічого не знайдено. Зателефонуйте <a href="${site.phones[0].href}">${site.phones[0].label}</a> — підкажемо вартість саме вашої послуги.</p>
      </div>
      ${groupHtml}
      <p class="muted" style="margin-top:1.5rem;font-size:.9rem">Наведена вартість має довідковий характер. Щоб визначити і узгодити реальну вартість послуги, зв’яжіться з фахівцями компанії.</p>
    </div>
  </div>
</section>

<section class="section section--paper" id="terms" aria-labelledby="terms-title">
  <div class="container">
    <div class="section-head" data-reveal>
      <div><p class="eyebrow">Умови</p><h2 class="h2" id="terms-title">Загальні умови <span class="accent">оплати</span></h2></div>
      <p class="lead">Договір може передбачати фіксовану ставку, погодинну оплату, оплату за результат або щомісячну абонентську плату.</p>
    </div>
    <ul class="terms">${termsList.map((t, i) => `<li data-reveal><strong>${labels[i] || 'Умови'}</strong>${esc(t)}</li>`).join('')}</ul>
  </div>
</section>

<section class="section">
  <div class="container split">
    <div data-reveal><p class="eyebrow">Чесна ціна</p><h2 class="h2">Ціни на юридичні послуги — справедливі, адекватні і&nbsp;доступні</h2></div>
    <div class="prose" data-reveal style="--d:.1s">${after.map((t) => `<p>${esc(t)}</p>`).join('')}${closing ? renderBlocks(closing.blocks, ctx) : ''}</div>
  </div>
</section>

${ctaBand(ctx, { title: 'Дізнайтеся точну вартість вашої справи', text: 'Опишіть ситуацію — фахівець оцінить обсяг роботи та назве вартість до початку співпраці.', topic: 'Розрахунок вартості' })}`;
  return layout(ctx, { title: 'Ціни на юридичні послуги і вартість послуг адвоката — УНІЛАВ', description: cleanDesc(page), body: html, jsonld: [bc.ld] });
}

/* ============================== CONTACT ============================== */
export function contactPage(ctx) {
  const bc = crumbs(ctx, [['/contact/', 'Контакти']]);
  const mapSrc = 'https://maps.google.com/maps?q=' + encodeURIComponent(site.address.mapQuery) + '&z=16&output=embed';
  const mapLink = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(site.address.mapQuery);
  const body = `
<section class="page-hero">
  ${pillarLines()}
  ${emblem('page-hero__emblem')}
  <div class="container">
    ${bc.html}
    <div class="page-hero__grid page-hero__grid--single">
      <div>
        <p class="eyebrow">Будемо на зв’язку</p>
        <h1>Маєте запитання? <span class="accent">Давайте обговоримо</span></h1>
        <p class="lead">Ви можете зробити замовлення у зручний для вас час. Наш спеціаліст зв’яжеться з вами для уточнення деталей чи планування співпраці. Будемо раді чути ваші дзвінки!</p>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container contact-grid">
    <div data-reveal>
      <h2 class="h3" style="margin-bottom:1.5rem">Наші контакти</h2>
      <ul class="contact-cards">
        <li>${icon('phone')}<div><small>Телефони</small>${site.phones.map((ph) => `<a href="${ph.href}">${ph.label}</a>`).join('<br>')}</div></li>
        <li>${icon('mail')}<div><small>Email</small><a href="mailto:${site.email}">${site.email}</a></div></li>
        <li>${icon('map-pin')}<div><small>Юридична адреса</small><p>${esc(site.address.full)}</p></div></li>
        <li>${icon('clock')}<div><small>Графік роботи</small><p>${site.hours}</p></div></li>
      </ul>
    </div>
    <div class="form-card" id="consult" data-reveal style="--d:.1s">
      <h2>Напишіть нам</h2>
      <p>Залиште контакти та коротко опишіть питання — ми передзвонимо в робочий час.</p>
      ${requestForm(ctx, { full: true, submit: 'Надіслати повідомлення', topic: 'Повідомлення зі сторінки «Контакти»' })}
    </div>
  </div>
  <div class="container">
    <div class="map" data-src="${mapSrc}" data-title="${esc(site.address.full)}">
      <div class="map__placeholder"><div>
        <span class="map__pin">${icon('map-pin')}</span>
        <strong>${esc(site.address.short)}</strong>
        <div class="btn-row" style="justify-content:center"><button class="btn btn--dark btn--sm" type="button" data-map>Показати карту</button><a class="btn btn--ghost btn--sm" href="${mapLink}" target="_blank" rel="noopener">Відкрити в Google Maps ${icon('arrow-up-right')}</a></div>
      </div></div>
    </div>
  </div>
</section>

<section class="section section--paper" aria-labelledby="regions-title">
  <div class="container">
    <div class="section-head" data-reveal>
      <div><p class="eyebrow">Географія</p><h2 class="h2" id="regions-title">Міста та регіони, з якими <span class="accent">ми працюємо</span></h2></div>
      <p class="lead">Офіс — в Івано-Франківську. Працюємо по всій Україні та за кордоном, зокрема дистанційно.</p>
    </div>
    <ul class="regions" data-reveal>${cities.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
  </div>
</section>`;
  return layout(ctx, { title: 'Контакти — УНІЛАВ, юридична компанія в Івано-Франківську', description: 'Контакти юридичної компанії «УНІЛАВ»: ☎ +38 066 90 71 479, +38 096 99 80 700, office.unilaw@gmail.com. Івано-Франківськ, вул. Галицька, 34, офіс 1. Пн–Пт 9:00–18:00.', body, jsonld: [bc.ld] });
}

/* ============================== 404 ============================== */
export function notFoundPage(ctx) {
  const p = ctx.path;
  const links = [
    ...categories.map((c) => [c.path, c.title]),
    ...directions.map((d) => [d.path, d.title]),
    [pricesPath, 'Ціни'],
    ['/about/', 'Про компанію'],
  ];
  const body = `
<style>
.ul404 { position: relative; isolation: isolate; overflow: hidden; text-align: center; padding-block: clamp(2.5rem, 1.5rem + 4vw, 5rem) clamp(3.5rem, 2rem + 5vw, 6.5rem); background: radial-gradient(60% 55% at 50% 30%, var(--paper-2) 0%, var(--paper) 72%); }
.ul404__in { display: grid; justify-items: center; gap: 1.1rem; }
.ul404__stage { width: min(560px, 100%); margin-bottom: .25rem; }
.ul404__stage svg { display: block; width: 100%; height: auto; overflow: visible; }
.ul404__num { font-family: var(--font); font-weight: 700; font-size: 116px; fill: var(--ink-3); }
.ul404__beam { transform-box: view-box; transform-origin: 280px 104px; animation: ul404Beam 6s ease-in-out infinite; }
.ul404__pan--l { animation: ul404PanL 6s ease-in-out infinite; }
.ul404__pan--r { animation: ul404PanR 6s ease-in-out infinite; }
.ul404 h1 { max-width: 22ch; }
.ul404 h1 em { font-family: var(--serif); font-style: italic; font-weight: 500; font-size: 1.12em; color: var(--gold-ink); }
.ul404 .lead { margin-inline: auto; }
.ul404__cta { justify-content: center; margin-top: .5rem; }
.ul404__label { margin-top: 1.75rem; }
.ul404__links { display: flex; flex-wrap: wrap; justify-content: center; gap: .6rem; max-width: 820px; margin: 0; padding: 0; list-style: none; }
.ul404__links a { display: inline-flex; align-items: center; gap: .5rem; min-height: 44px; padding: .5rem 1.05rem; border: 1px solid var(--line-2); border-radius: var(--radius-lg); background: var(--paper); color: var(--text); font-size: var(--fs-sm); font-weight: 600; text-decoration: none; transition: border-color .2s, color .2s, box-shadow .2s; }
.ul404__links a::before { content: ''; width: 6px; height: 6px; background: var(--gold); transform: rotate(45deg); flex: none; }
.ul404__links a:hover { border-color: var(--gold); color: var(--gold-ink); box-shadow: var(--shadow-1); }
@keyframes ul404Beam { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
@keyframes ul404PanL { 0%, 100% { transform: translateY(12px); } 50% { transform: translateY(-12px); } }
@keyframes ul404PanR { 0%, 100% { transform: translateY(-12px); } 50% { transform: translateY(12px); } }
@media (max-width: 560px) { .ul404__cta .btn { flex: 1 1 100%; } }
@media (prefers-reduced-motion: reduce) { .ul404 * { animation: none !important; transition: none !important; } }
</style>
<section class="section ul404" aria-labelledby="ul404-title">
  <div class="container ul404__in">
    <div class="ul404__stage"><svg viewBox="0 0 560 340" aria-hidden="true" focusable="false">
      <defs><linearGradient id="ul404Gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8c08c"/><stop offset=".5" stop-color="#b89a5d"/><stop offset="1" stop-color="#8f7744"/></linearGradient></defs>
      <ellipse cx="280" cy="322" rx="200" ry="9" fill="#16181c" opacity=".07"/>
      <path d="M232 304h96l12 14H220z" fill="url(#ul404Gold)"/>
      <rect x="244" y="294" width="72" height="10" rx="2" fill="#a3874f"/>
      <rect x="271" y="150" width="18" height="146" fill="url(#ul404Gold)"/>
      <path d="M275 162v124M280 162v124M285 162v124" stroke="#8f7744" stroke-opacity=".45" stroke-width="1"/>
      <g class="ul404__pan--l">
        <path d="M110 104L62 250M110 104L158 250" stroke="#8f7744" stroke-width="1.6"/>
        <text class="ul404__num" x="110" y="248" text-anchor="middle">4</text>
        <path d="M56 248h108a54 22 0 0 1-108 0z" fill="url(#ul404Gold)"/>
        <circle cx="110" cy="104" r="4" fill="#8f7744"/>
      </g>
      <g class="ul404__pan--r">
        <path d="M450 104L402 250M450 104L498 250" stroke="#8f7744" stroke-width="1.6"/>
        <text class="ul404__num" x="450" y="248" text-anchor="middle">4</text>
        <path d="M396 248h108a54 22 0 0 1-108 0z" fill="url(#ul404Gold)"/>
        <circle cx="450" cy="104" r="4" fill="#8f7744"/>
      </g>
      <g class="ul404__beam"><rect x="104" y="100" width="352" height="8" rx="4" fill="url(#ul404Gold)"/><path d="M104 104h-6M456 104h6" stroke="#8f7744" stroke-width="4" stroke-linecap="round"/></g>
      <ellipse cx="280" cy="104" rx="34" ry="47" fill="#fff" stroke="url(#ul404Gold)" stroke-width="15"/>
      <circle cx="280" cy="104" r="5" fill="#da2128"/>
      <path d="M280 50v-18" stroke="#b89a5d" stroke-width="4" stroke-linecap="round"/><circle cx="280" cy="26" r="7" fill="url(#ul404Gold)"/>
      <g fill="#b89a5d" opacity=".55"><circle cx="64" cy="58" r="2"/><circle cx="500" cy="40" r="1.6"/><circle cx="520" cy="150" r="1.3"/><circle cx="40" cy="160" r="1.3"/></g>
    </svg></div>
    <p class="eyebrow">Помилка 404</p>
    <h1 class="h2" id="ul404-title">Ми зважили всі аргументи — <em>такої сторінки немає</em></h1>
    <p class="lead">Можливо, сторінку перенесли або в посиланні є помилка. Усі послуги на місці: оберіть потрібний напрям або зверніться до нас — підкажемо, з чого почати.</p>
    <div class="btn-row ul404__cta"><a class="btn" href="${rel(p, '/')}">На головну ${ARROW()}</a><a class="btn btn--ghost" href="${rel(p, '/services/')}">Усі послуги</a><a class="btn btn--ghost" href="${rel(p, '/contact/')}">${icon('phone')} Контакти</a></div>
    <p class="eyebrow ul404__label">Напрями практики</p>
    <ul class="ul404__links" aria-label="Напрями практики">${links.map(([href, t]) => `<li><a href="${rel(p, href)}">${esc(t)}</a></li>`).join('')}</ul>
  </div>
</section>
${ctaBand(ctx, { topic: 'Заявка зі сторінки 404' })}`;
  return layout(ctx, { title: 'Сторінку не знайдено — УНІЛАВ', description: 'Сторінку не знайдено.', body, noindex: true });
}
