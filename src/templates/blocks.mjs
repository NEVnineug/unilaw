// Rendering of imported article content (structured blocks from the original pages).
import { esc, rel, icon, img, ARROW } from './core.mjs';
import { pricesPath } from '../site.mjs';

const trimItem = (t) => t.replace(/[;,]\s*$/, '').replace(/\.\s*$/, (m) => (/\.\.\.$/.test(t) ? m : '.'));

/** Render a list of blocks into prose HTML. */
export function renderBlocks(blocks, ctx = { path: '/' }, opts = {}) {
  const out = [];
  let prevHeading = '';
  let seenH3 = false;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    switch (b.t) {
      case 'p':
        out.push(`<p>${esc(b.text)}</p>`);
        break;
      case 'h': {
        // keep the outline valid: an h4 only after an h3 in the same section
        const lvl = b.level > 3 && seenH3 ? 4 : 3;
        if (lvl === 3) seenH3 = true;
        prevHeading = b.text;
        out.push(`<h${lvl}>${esc(b.text)}</h${lvl}>`);
        continue;
      }
      case 'ul': {
        const items = b.items.map(trimItem);
        const avg = items.reduce((a, x) => a + x.length, 0) / items.length;
        const cls = items.length >= 6 && avg < 75 ? 'checks checks--2' : 'checks';
        out.push(`<ul class="${cls}">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`);
        break;
      }
      case 'ol': {
        if (/як це працює|як ми працюємо|порядок/i.test(prevHeading) && b.items.length <= 6) {
          out.push(`<ol class="steps">${b.items.map((x) => `<li class="step"><p>${esc(x)}</p></li>`).join('')}</ol>`);
        } else if (/коли варто|коли потрібн|коли необхідн|у яких випадках/i.test(prevHeading)) {
          out.push(`<ol class="when-list">${b.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`);
        } else {
          out.push(`<ol>${b.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`);
        }
        break;
      }
      case 'img':
        if (opts.images && opts.images.has(b.src)) {
          out.push(`<figure class="photo-wrap">${img(ctx, b, { alt: opts.alt || '' })}</figure>`);
        }
        break;
      case 'table':
        out.push(`<div style="overflow-x:auto"><table>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`);
        break;
      default:
        break;
    }
    prevHeading = '';
  }
  return out.join('\n');
}

/** A "price" section: factors as chips and a link to the full price list. */
export function renderPriceSection(section, ctx) {
  const paras = section.blocks.filter((b) => b.t === 'p');
  const list = section.blocks.find((b) => b.t === 'ul');
  const intro = paras[0] ? paras[0].text.replace(/Ось декілька з них:?$/, '').trim() : 'Вартість послуг розраховується індивідуально.';
  const rest = paras.slice(1);
  return `<div class="price-note">
      <div>
        <p><strong>${esc(intro)}</strong></p>
        ${list ? `<ul>${list.items.map((x) => `<li>${esc(trimItem(x).replace(/\.$/, ''))}</li>`).join('')}</ul>` : ''}
      </div>
      <a class="btn btn--dark" href="${rel(ctx.path, pricesPath)}">Ціни на послуги ${ARROW()}</a>
    </div>
    ${rest.map((p) => `<p>${esc(p.text)}</p>`).join('\n')}`;
}
