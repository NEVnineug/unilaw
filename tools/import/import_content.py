"""Import content from a crawl of the original unilaw.com.ua (WordPress + Elementor).

Usage: python3 -I tools/import/import_content.py <crawled_html_dir> <out_dir>

Produces one JSON file per page with structured blocks. Boilerplate that the
original repeated on every page (consultation block, "call us" banner, form
headings) is removed here: the new site renders its own unified CTA blocks.
"""
import sys, os, re, json
from bs4 import BeautifulSoup

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
SKIP_FILES = {'partnery_allwin.html'}  # casino advert, unrelated to the firm

TYPOS = [
    ('віддмінність', 'відмінність'), ('ЮНІЛАВ', 'УНІЛАВ'), ('однію', 'однією'),
    ('компаніїї', 'компанії'), ('нерезидендам', 'нерезидентам'), ('Киїівська', 'Київська'),
    ('зворотнього', 'зворотного'), ('  ', ' '), (' ,', ','), (' .', '.'), (' ;', ';'),
    ('пенсіному', 'пенсійному'), ('Грунтовне', 'Ґрунтовне'),
]

def clean(t):
    t = t.replace('\xa0', ' ').replace('​', '').replace('­', '')
    t = re.sub(r'\s+', ' ', t).strip()
    for a, b in TYPOS:
        t = t.replace(a, b)
    t = re.sub(r'\s+([,.;:!?])', r'\1', t)
    t = t.replace('“', '«').replace('”', '»').replace('"', '"')
    # quotes like «Юридична компанія «УНІЛАВ» were written with unbalanced “ ” pairs
    return t

ACRONYMS = {'ТОВ','ФОП','ОСББ','М&A','M&A','ЄС','ДТП','КВЕД','ДБН','СЕС','ПДВ','ЄДРПОУ','АМКУ','СБУ','ЮК','ІПН',
             'РНОКПП','ІІКО','ПП','ГО','IT','ІТ','ЗЕД','УНІЛАВ','ЄСПЛ','ДМС','ЦНАП','ОДА','ПФУ','НБУ','ТМ','1С','ДФС','ДПС','МВС','ЗСУ','ЄДР'}
PROPER = [(r'\bукраїн', 'Україн'), (r'\bунілав', 'УНІЛАВ'), (r'«юридична компанія', '«Юридична компанія'), (r'\bкиїв', 'Київ'), (r'\bprozorro', 'Prozorro'),
          (r'\bєвропейськ(ого|ий|ому) суд', r'Європейськ\1 суд'), (r'\bкабінет(у|ом)? міністрів', lambda m: 'Кабінет' + (m.group(1) or '') + ' Міністрів')]

def sentence_case(t):
    letters = [c for c in t if c.isalpha()]
    if len(letters) < 6:
        return t
    up = sum(1 for c in letters if c.isupper()) / len(letters)
    if up < 0.6:
        return t
    words = re.split(r'(\s+)', t)
    out = []
    for w in words:
        core = re.sub(r'[^\w&]', '', w)
        if core.upper() in ACRONYMS and core.isupper():
            out.append(w)
        else:
            out.append(w.lower())
    r = ''.join(out)
    for pat, rep in PROPER:
        r = re.sub(pat, rep, r)
    m = re.search(r'[^\W\d_]', r)
    if m:
        r = r[:m.start()] + r[m.start()].upper() + r[m.start() + 1:]
    return r

def heading(t):
    t = sentence_case(t).strip()
    t = re.sub(r'(?<![.])\.$', '', t)  # trailing single period
    return t.strip()

def text_of(el):
    return clean(el.get_text(' ', strip=True))

def blocks_from_rich(el):
    out = []
    for t in el.find_all(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'table'], recursive=True):
        if t.find_parent(['ul', 'ol', 'table']) and t.find_parent(['ul', 'ol', 'table']) in el.find_all(['ul','ol','table']):
            continue
        if t.name in ('ul', 'ol'):
            items = [text_of(li) for li in t.find_all('li', recursive=False) if text_of(li)]
            if items:
                out.append({'t': t.name, 'items': items})
        elif t.name == 'table':
            rows = [[text_of(c) for c in tr.find_all(['td', 'th'])] for tr in t.find_all('tr')]
            out.append({'t': 'table', 'rows': rows})
        elif t.name[0] == 'h':
            tx = text_of(t)
            if tx:
                out.append({'t': 'h', 'level': int(t.name[1]), 'text': heading(tx)})
        else:
            tx = text_of(t)
            if tx:
                out.append({'t': 'p', 'text': tx})
    if not out:
        tx = text_of(el)
        if tx:
            out.append({'t': 'p', 'text': tx})
    return out

def widget_blocks(w):
    wt = (w.get('data-widget_type') or '').split('.')[0]
    c = w.select_one('.elementor-widget-container') or w
    if wt == 'heading':
        h = c.find(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'span'])
        tx = text_of(c)
        if not tx:
            return []
        tx = heading(tx)
        lvl = int(h.name[1]) if h is not None and re.match(r'h\d', h.name) else 0
        return [{'t': 'h', 'level': lvl, 'text': tx}]
    if wt == 'text-editor':
        return blocks_from_rich(c)
    if wt == 'icon-list':
        items = [text_of(li) for li in c.find_all('li') if text_of(li)]
        return [{'t': 'ul', 'items': items}] if items else []
    if wt == 'image':
        img = c.find('img')
        if img is None:
            return []
        src = img.get('data-src') or img.get('src')
        if src and src.startswith('data:'):
            src = img.get('data-lazy-src') or ''
        return [{'t': 'img', 'src': src}] if src else []
    if wt == 'icon':
        if c.find('i', class_=lambda x: x and 'fa-question' in x):
            return [{'t': 'qmark'}]
        return []
    if wt == 'uael-price-list':
        items = []
        for it in c.select('.uael-price-list-item'):
            title = it.select_one('.uael-price-list-title')
            price = it.select_one('.uael-price-list-price')
            desc = it.select_one('.uael-price-list-description')
            items.append({'title': text_of(title) if title else '', 'price': text_of(price) if price else '',
                          'note': text_of(desc) if desc else ''})
        return [{'t': 'prices', 'items': items}]
    return []  # buttons, forms, dividers, spacers, social icons ...

BOILER_P = [
    r'^Спектр послуг, які надає наша компанія',
    r'^Залиште заявку на консультацію',
    r'^Зверніться до служби підтримки',
    r'^Надішліть нам заявку',
    r'^Наш юрист та адвокат гарантують висококваліфіковану',
]
BOILER_H0 = [r'^Потрібен юридичний супровід', r'^Потрібна .*допомога', r'^Потрібна кваліфікована']

def is_boiler(b):
    if b['t'] == 'p':
        return any(re.search(p, b['text']) for p in BOILER_P)
    if b['t'] == 'h' and b['level'] in (0, 5, 6):
        return any(re.search(p, b['text'], re.I) for p in BOILER_H0)
    return False

def split_inline_lists(b):
    """'– a; – b; – c' written in one paragraph -> intro paragraph + list."""
    if b['t'] != 'p':
        return [b]
    tx = b['text']
    parts = re.split(r'\s*[–—-]\s(?=[^\s])', ' ' + tx) if tx.count('– ') + tx.count('— ') >= 3 else None
    if parts:
        parts = [p.strip(' ;') for p in parts]
        intro = parts[0].strip()
        items = [p for p in parts[1:] if p]
        if len(items) >= 3:
            res = []
            if intro:
                res.append({'t': 'p', 'text': intro})
            res.append({'t': 'ul', 'items': [i.rstrip(';') for i in items]})
            return res
    return [b]

def page_blocks(soup):
    root = soup.find('div', attrs={'data-elementor-type': 'wp-page'}) or soup.find(class_='elementor')
    blocks = []
    for w in root.select('.elementor-widget'):
        if w.find_parent(class_='elementor-widget'):
            continue
        blocks.extend(widget_blocks(w))
    return blocks

def postprocess(blocks):
    # cut the repeated consultation footer block
    for i, b in enumerate(blocks):
        if b['t'] == 'h' and re.match(r'^Щоб отримати консультацію', b['text']):
            blocks = blocks[:i]
            break
    # drop generic "якість, досвід, кваліфікація" boilerplate section (repeated on most pages)
    out, skipping = [], False
    for b in blocks:
        if b['t'] == 'h' and b['level'] in (1, 2, 3) and re.match(r'^якість, досвід, кваліфікація', b['text'], re.I):
            skipping = True
            continue
        if skipping and b['t'] == 'h' and b['level'] in (1, 2, 3):
            skipping = False
        if skipping:
            continue
        if is_boiler(b):
            continue
        out.extend(split_inline_lists(b))
    # paragraphs that start with a dash are list items
    tmp = []
    for b in out:
        if b['t'] == 'p' and re.match(r'^[–—-]\s*\S', b['text']):
            item = re.sub(r'^[–—-]\s*', '', b['text']).rstrip(';')
            if tmp and tmp[-1]['t'] == 'ul' and tmp[-1].get('_dash'):
                tmp[-1]['items'].append(item)
            else:
                tmp.append({'t': 'ul', 'items': [item], '_dash': True})
            continue
        tmp.append(b)
    for b in tmp:
        b.pop('_dash', None)
    out = tmp
    # merge consecutive "1) .." paragraphs into an ordered list
    res = []
    for b in out:
        m = b['t'] == 'p' and re.match(r'^(\d{1,2})[).]\s+(.*)', b['text'])
        if m:
            if res and res[-1]['t'] == 'ol' and res[-1].get('_num'):
                res[-1]['items'].append(m.group(2))
            else:
                res.append({'t': 'ol', 'items': [m.group(2)], '_num': True})
            continue
        res.append(b)
    for b in res:
        b.pop('_num', None)
    # merge consecutive lists of same type
    merged = []
    for b in res:
        if merged and b['t'] in ('ul',) and merged[-1]['t'] == b['t']:
            merged[-1]['items'] += b['items']
        else:
            merged.append(b)
    return merged

def structure(blocks):
    """Split blocks into eyebrow, h1, lead, sections and faq."""
    page = {'eyebrow': '', 'h1': '', 'lead': [], 'sections': [], 'faq': [], 'images': []}
    i = 0
    # eyebrow = level 0/5/6 heading before the h1
    while i < len(blocks) and not (blocks[i]['t'] == 'h' and blocks[i]['level'] == 1):
        b = blocks[i]
        if b['t'] == 'h' and not page['eyebrow']:
            page['eyebrow'] = b['text']
        i += 1
    if i < len(blocks):
        page['h1'] = blocks[i]['text']
        i += 1
    cur = None
    faq_mode = False
    pending_q = False
    while i < len(blocks):
        b = blocks[i]
        i += 1
        if b['t'] == 'img':
            page['images'].append(b['src'])
            if cur is not None:
                cur['blocks'].append({'t': 'img', 'src': b['src']})
            continue
        if b['t'] == 'qmark':
            pending_q = True
            continue
        if b['t'] == 'h' and re.match(r'^Питання\s*[-–]\s*Відповіді', b['text'], re.I):
            faq_mode = True
            continue
        if pending_q and b['t'] == 'h':
            page['faq'].append({'q': b['text'], 'a': []})
            pending_q = False
            faq_mode = True
            continue
        if faq_mode and b['t'] == 'h' and b['level'] == 0:
            page['faq'].append({'q': b['text'], 'a': []})
            continue
        if faq_mode and page['faq'] and b['t'] in ('p', 'ul', 'ol', 'h'):
            if b['t'] == 'h' and b['level'] in (1, 2, 3):
                faq_mode = False
            else:
                page['faq'][-1]['a'].append(b)
                continue
        if b['t'] == 'h' and b['level'] in (1, 2):
            cur = {'title': b['text'], 'blocks': []}
            page['sections'].append(cur)
            continue
        if cur is None:
            if b['t'] == 'p':
                page['lead'].append(b['text'])
                continue
            cur = {'title': '', 'blocks': []}
            page['sections'].append(cur)
        if b['t'] == 'h':
            cur['blocks'].append({'t': 'h', 'level': 3 if b['level'] in (3, 0) else 4, 'text': b['text']})
        else:
            cur['blocks'].append(b)
    page['sections'] = [s for s in page['sections'] if s['blocks'] or s['title']]
    # remove empty-titled section with no meaningful content
    return page

def slug_from_url(u):
    return u.replace('https://unilaw.com.ua', '').strip('/') or 'home'

index = []
for f in sorted(os.listdir(SRC)):
    if f in SKIP_FILES or not f.endswith('.html'):
        continue
    soup = BeautifulSoup(open(os.path.join(SRC, f), encoding='utf-8').read(), 'lxml')
    can = soup.find('link', rel='canonical')
    url = can['href'] if can else ''
    path = '/' + slug_from_url(url) + '/' if slug_from_url(url) != 'home' else '/'
    title = clean(soup.title.get_text()) if soup.title else ''
    desc = soup.find('meta', attrs={'name': 'description'})
    blocks = postprocess(page_blocks(soup))
    page = structure(blocks)
    page.update({'path': path, 'source_title': title, 'source_description': clean(desc['content']) if desc else ''})
    name = slug_from_url(url).replace('/', '__')
    json.dump(page, open(os.path.join(OUT, name + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    index.append((path, page['h1'], len(page['sections']), len(page['faq']), len(page['images'])))
for r in index:
    print(*r, sep=' | ')
