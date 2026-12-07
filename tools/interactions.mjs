// Smoke-test the interactive components: node tools/interactions.mjs  (server must be running)
import { chromium } from './pw.mjs';

const base = process.env.BASE || 'http://localhost:4173';
const b = await chromium.launch();
const fails = [];
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails.push(msg); };

// --- desktop: mega menu, tabs, slider, faq, form validation + fallback
{
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + '/');
  const trigger = page.locator('.nav__link[aria-controls="mega"]');
  await trigger.click();
  ok(await trigger.getAttribute('aria-expanded') === 'true', 'mega menu opens on click');
  ok(await page.locator('#mega').isVisible(), 'mega menu visible');
  await page.keyboard.press('Escape');
  ok(await trigger.getAttribute('aria-expanded') === 'false', 'mega menu closes on Esc');

  const tabs = page.locator('[role="tab"]');
  await tabs.nth(1).click();
  ok(await tabs.nth(1).getAttribute('aria-selected') === 'true', 'tab 2 selected on click');
  await page.keyboard.press('ArrowRight');
  ok(await tabs.nth(2).getAttribute('aria-selected') === 'true', 'tabs: arrow key moves selection');
  const visiblePanels = await page.locator('[role="tabpanel"]:visible').count();
  ok(visiblePanels === 1, 'exactly one tab panel visible');

  const counter = page.locator('[data-slider] [data-slider-count], .reviews__count').first();
  const before = await counter.textContent().catch(() => '');
  await page.locator('[data-slider-next]').first().click();
  await page.waitForTimeout(500);
  const after = await counter.textContent().catch(() => '');
  ok(before !== after, `reviews slider advances (${before?.trim()} → ${after?.trim()})`);

  // hidden slides are inert: go to a slide that has a long review, then expand it
  const more = page.locator('.review:not([inert]) .review__more');
  for (let k = 0; k < 9 && !(await more.count()); k++) { await page.locator('[data-slider-next]').first().click(); await page.waitForTimeout(350); }
  if (await more.count()) {
    await more.first().click();
    ok(await more.first().getAttribute('aria-expanded') === 'true', 'long review expands');
  }

  const faq = page.locator('.faq details').first();
  await faq.locator('summary').click();
  await page.waitForTimeout(450);
  ok(await faq.evaluate((d) => d.open), 'faq item opens');

  const form = page.locator('#consult form').first();
  await form.scrollIntoViewIfNeeded();
  await form.locator('button[type="submit"]').click();
  ok(await form.locator('[aria-invalid="true"]').count() >= 2, 'empty form shows validation errors');
  await form.locator('input[name="name"]').fill('Тест');
  await form.locator('input[name="phone"]').pressSequentially('0669071479');
  const phone = await form.locator('input[name="phone"]').inputValue();
  ok(/^\+38 066 907 14 79$/.test(phone), `phone mask formats input (${phone})`);
  await form.locator('button[type="submit"]').click();
  await page.waitForTimeout(1500);
  const status = await form.locator('[role="status"], .form__status').first().textContent().catch(() => '');
  ok(/mailto|office\.unilaw|Дякуємо|не вдалося|Не вдалося/i.test(status + await form.innerHTML()), 'submit shows a result (static server → fallback message)');
  ok(errors.length === 0, 'no page errors on home: ' + errors.join('; '));
  await page.close();
}

// --- prices search
{
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(base + '/tsiny-na-yurydychni-poslugy-i-vartist-poslug-advokata/');
  const all = await page.locator('.price-item:visible').count();
  await page.fill('#price-search', 'обшук');
  await page.waitForTimeout(300);
  const n = await page.locator('.price-item:visible').count();
  ok(n > 0 && n < all, `price search filters (${all} → ${n})`);
  await page.fill('#price-search', 'zzzzqqq');
  await page.waitForTimeout(300);
  ok(await page.locator('.price-search__empty').isVisible(), 'price search shows empty state');
  await page.close();
}

// --- mobile: drawer, focus trap, links
{
  const page = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.goto(base + '/simejni-pravovidnosyny/');
  await page.locator('.burger[data-drawer-open]').click();
  await page.waitForTimeout(400);
  ok(await page.locator('#drawer').isVisible(), 'drawer opens');
  ok(await page.evaluate(() => document.getElementById('drawer').contains(document.activeElement)), 'focus moves into drawer');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  ok(!(await page.locator('.burger[data-drawer-open]').getAttribute('aria-expanded') === 'true'), 'drawer closes on Esc');
  await page.locator('.burger[data-drawer-open]').click();
  await page.waitForTimeout(400);
  const link = page.locator('#drawer a[href*="contact"]').first();
  await link.click();
  await page.waitForLoadState('load');
  ok(page.url().endsWith('/contact/'), 'drawer link navigates to contacts');
  await page.mouse.wheel(0, 1500);
  await page.waitForTimeout(600);
  ok(await page.locator('.mobile-bar.is-visible').count() === 1, 'mobile action bar appears after scroll');
  await page.close();
}

await b.close();
console.log(fails.length ? `\n${fails.length} failure(s)` : '\nall interactions ok');
process.exit(fails.length ? 1 : 0);
