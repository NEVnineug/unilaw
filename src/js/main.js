/* УНІЛАВ — interactions. No dependencies, progressive enhancement only. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cfg = window.UNILAW || {};

  /* ---------- Header state ---------- */
  const header = $('.header');
  const onScroll = () => {
    const y = window.scrollY;
    header && header.classList.toggle('is-scrolled', y > 8);
    const bar = $('.mobile-bar');
    if (bar) {
      const footer = $('.footer');
      const nearFooter = footer && footer.getBoundingClientRect().top < window.innerHeight;
      bar.classList.toggle('is-visible', y > window.innerHeight * 0.6 && !nearFooter);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mega menu ---------- */
  const megaBtn = $('[data-mega-toggle]');
  const mega = $('#mega');
  if (megaBtn && mega) {
    let closeTimer;
    let hoverOpenedAt = 0;
    const setOpen = (open) => {
      megaBtn.setAttribute('aria-expanded', String(open));
      mega.classList.toggle('is-open', open);
    };
    megaBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const isOpen = megaBtn.getAttribute('aria-expanded') === 'true';
      // a click right after hover-open should not immediately close the menu again
      if (isOpen && Date.now() - hoverOpenedAt < 600) return;
      setOpen(!isOpen);
    });
    const canHover = window.matchMedia('(hover: hover)').matches;
    if (canHover) {
      const item = megaBtn.closest('.nav__item');
      [item, mega].forEach((el) => {
        el.addEventListener('mouseenter', () => {
          clearTimeout(closeTimer);
          if (megaBtn.getAttribute('aria-expanded') !== 'true') hoverOpenedAt = Date.now();
          setOpen(true);
        });
        el.addEventListener('mouseleave', () => { closeTimer = setTimeout(() => setOpen(false), 180); });
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && megaBtn.getAttribute('aria-expanded') === 'true') { setOpen(false); megaBtn.focus(); }
    });
    document.addEventListener('click', (e) => {
      if (!mega.contains(e.target) && !megaBtn.contains(e.target)) setOpen(false);
    });
    mega.addEventListener('focusout', (e) => {
      if (!mega.contains(e.relatedTarget) && e.relatedTarget !== megaBtn) setOpen(false);
    });
  }

  /* ---------- Mobile drawer ---------- */
  const drawer = $('#drawer');
  const burger = $('[data-drawer-open]');
  if (drawer && burger) {
    const panel = $('.drawer__panel', drawer);
    let lastFocus;
    const focusables = () => $$('a[href], button:not([disabled]), summary, input, [tabindex]:not([tabindex="-1"])', panel).filter((el) => el.offsetParent !== null);
    const open = () => {
      lastFocus = document.activeElement;
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      burger.setAttribute('aria-expanded', 'true');
      document.documentElement.style.overflow = 'hidden';
      setTimeout(() => { const f = focusables(); f[0] && f[0].focus(); }, 60);
    };
    const close = () => {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      burger.setAttribute('aria-expanded', 'false');
      document.documentElement.style.overflow = '';
      lastFocus && lastFocus.focus();
    };
    burger.addEventListener('click', open);
    $$('[data-drawer-close]', drawer).forEach((b) => b.addEventListener('click', close));
    drawer.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        const f = focusables();
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    $$('a[href]', drawer).forEach((a) => a.addEventListener('click', () => {
      if (a.getAttribute('href').startsWith('#')) close();
    }));
    window.matchMedia('(min-width: 1041px)').addEventListener('change', (m) => { if (m.matches) close(); });
  }

  /* ---------- Tabs ---------- */
  $$('[role="tablist"]').forEach((list) => {
    const tabs = $$('[role="tab"]', list);
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        let n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* ---------- Reviews slider ---------- */
  $$('[data-slider]').forEach((root) => {
    const track = $('[data-slider-track]', root);
    const prev = $('[data-slider-prev]', root);
    const next = $('[data-slider-next]', root);
    const count = $('[data-slider-count]', root);
    const slides = $$('.review', track);
    const index = () => Math.round(track.scrollLeft / track.clientWidth);
    const update = () => {
      const i = index();
      if (prev) prev.disabled = i <= 0;
      if (next) next.disabled = i >= slides.length - 1;
      if (count) count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      slides.forEach((s, k) => { s.setAttribute('aria-hidden', String(k !== i)); s.inert = k !== i; });
    };
    const go = (d) => track.scrollTo({ left: (index() + d) * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
    prev && prev.addEventListener('click', () => go(-1));
    next && next.addEventListener('click', () => go(1));
    track.addEventListener('scroll', () => window.requestAnimationFrame(update), { passive: true });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    window.addEventListener('resize', update);
    update();
  });

  $$('.review__more').forEach((b) => b.addEventListener('click', () => {
    const q = b.previousElementSibling;
    const open = q.classList.toggle('is-open');
    b.setAttribute('aria-expanded', String(open));
    b.textContent = open ? 'Згорнути' : 'Читати повністю';
  }));

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- TOC scrollspy ---------- */
  const tocLinks = $$('.toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(tocLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const visible = new Set();
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? visible.add(en.target.id) : visible.delete(en.target.id)));
      const firstVisible = tocLinks.map((a) => a.getAttribute('href').slice(1)).find((id) => visible.has(id));
      if (firstVisible) tocLinks.forEach((a) => a.classList.toggle('is-active', a === map.get(firstVisible)));
    }, { rootMargin: '-20% 0px -60% 0px' });
    map.forEach((_, id) => { const el = document.getElementById(id); el && spy.observe(el); });
  }

  /* ---------- Accordion animation (native <details>) ---------- */
  if (!reduceMotion) {
    $$('.faq details').forEach((d) => {
      const summary = $('summary', d);
      const body = $('.faq__body', d);
      if (!summary || !body) return;
      summary.addEventListener('click', (e) => {
        e.preventDefault();
        if (d.open) {
          const a = body.animate([{ height: body.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' });
          a.onfinish = () => { d.open = false; };
        } else {
          d.open = true;
          const h = body.offsetHeight;
          body.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
        }
      });
    });
  }

  /* ---------- Forms ---------- */
  const formatPhone = (v) => {
    let d = v.replace(/\D/g, '');
    if (/^\d+\+38 0/.test(v)) d = v.replace(/^(\d+)\+38 0.*$/, '0$1') + v.replace(/^\d+\+38 0/, '').replace(/\D/g, '');
    if (d.startsWith('380')) d = d.slice(2);
    else if (d.startsWith('80')) d = d.slice(1);
    else if (d.startsWith('38')) d = d.slice(2);
    // the field is pre-filled with "+38 0", so a typed leading 0 would double it
    if (d.startsWith('00')) d = d.slice(1);
    if (d && !d.startsWith('0')) d = '0' + d;
    d = d.slice(0, 10);
    const p = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean);
    return d ? '+38 ' + p.join(' ') : '';
  };
  $$('input[type="tel"]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const end = inp.selectionStart === inp.value.length;
      inp.value = formatPhone(inp.value);
      if (end) inp.setSelectionRange(inp.value.length, inp.value.length);
    });
    inp.addEventListener('focus', () => {
      if (inp.value) return;
      inp.value = '+38 0';
      // keep the caret after the prefix (a click may place it at the start)
      requestAnimationFrame(() => inp.setSelectionRange(inp.value.length, inp.value.length));
    });
    inp.addEventListener('blur', () => { if (inp.value.replace(/\D/g, '').length <= 3) inp.value = ''; });
  });

  const validators = {
    name: (v) => v.trim().length >= 2 || 'Вкажіть, будь ласка, ваше ім’я',
    phone: (v) => v.replace(/\D/g, '').length === 12 || 'Вкажіть номер у форматі +38 0XX XXX XX XX',
    email: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Перевірте адресу електронної пошти',
  };
  const validateField = (input) => {
    const field = input.closest('.field');
    const rule = validators[input.name];
    let res = true;
    if (input.required && !input.value.trim()) res = input.dataset.required || 'Це поле обов’язкове';
    else if (rule) res = rule(input.value);
    const ok = res === true;
    if (field) {
      field.classList.toggle('is-invalid', !ok);
      const err = $('.field__error', field);
      if (err) err.textContent = ok ? '' : res;
    }
    input.setAttribute('aria-invalid', String(!ok));
    return ok;
  };

  $$('form[data-form]').forEach((form) => {
    const inputs = $$('input:not([type="hidden"]):not([name="website"]), textarea', form);
    inputs.forEach((inp) => {
      inp.addEventListener('blur', () => { if (inp.value) validateField(inp); });
      inp.addEventListener('input', () => { if (inp.closest('.field.is-invalid')) validateField(inp); });
    });
    const status = $('.form__status', form);
    const showStatus = (type, html) => {
      status.className = `form__status is-${type}`;
      status.innerHTML = html;
      status.setAttribute('tabindex', '-1');
      status.focus({ preventScroll: false });
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ok = inputs.map(validateField).every(Boolean);
      if (!ok) { const bad = $('[aria-invalid="true"]', form); bad && bad.focus(); return; }
      const data = new FormData(form);
      if (data.get('website')) return; // honeypot
      data.append('page', document.title);
      data.append('url', location.href);
      form.classList.add('is-sending');
      const btn = $('button[type="submit"]', form);
      const label = btn.innerHTML;
      btn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-loader"/></svg> Надсилаємо…';
      let sent = false;
      if (cfg.endpoint && location.protocol.startsWith('http')) {
        try {
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 12000);
          const r = await fetch(cfg.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: ctrl.signal });
          clearTimeout(t);
          const j = await r.json().catch(() => ({}));
          sent = r.ok && j.ok !== false;
        } catch (_) { sent = false; }
      }
      form.classList.remove('is-sending');
      btn.innerHTML = label;
      if (sent) {
        form.classList.add('is-done');
        showStatus('success', '<svg class="icon" aria-hidden="true"><use href="#i-circle-check"/></svg><div><strong>Дякуємо! Заявку отримано.</strong><br>Наш фахівець зв’яжеться з вами найближчим часом.</div>');
        form.reset();
      } else {
        // Fallback: prepare an e-mail with the request so nothing is lost.
        const lines = [['Ім’я', data.get('name')], ['Телефон', data.get('phone')], ['Email', data.get('email')], ['Тема', data.get('subject')], ['Повідомлення', data.get('message')], ['Сторінка', location.href]]
          .filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
        const mail = `mailto:${cfg.email}?subject=${encodeURIComponent('Заявка на консультацію — ' + (data.get('name') || ''))}&body=${encodeURIComponent(lines)}`;
        showStatus('error', `<svg class="icon" aria-hidden="true"><use href="#i-info"/></svg><div>Не вдалося надіслати заявку автоматично. <a href="${mail}">Надішліть її листом</a> або зателефонуйте: <a href="${cfg.phoneHref}">${cfg.phone}</a>.</div>`);
      }
    });
  });

  /* ---------- Price search ---------- */
  const priceSearch = $('#price-search');
  if (priceSearch) {
    const items = $$('.price-item');
    const groups = $$('.price-group');
    const empty = $('.price-search__empty');
    priceSearch.addEventListener('input', () => {
      const q = priceSearch.value.trim().toLowerCase();
      let shown = 0;
      items.forEach((it) => {
        const hit = !q || it.textContent.toLowerCase().includes(q);
        it.hidden = !hit;
        if (hit) shown++;
      });
      groups.forEach((g) => { g.hidden = !$$('.price-item', g).some((it) => !it.hidden); });
      if (empty) empty.style.display = shown ? 'none' : 'block';
    });
  }

  /* ---------- Map: load on demand ---------- */
  $$('[data-map]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wrap = btn.closest('.map');
      const iframe = document.createElement('iframe');
      iframe.src = wrap.dataset.src;
      iframe.title = 'Карта: ' + wrap.dataset.title;
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      wrap.appendChild(iframe);
      const ph = $('.map__placeholder', wrap);
      ph && ph.remove();
    });
  });
})();
