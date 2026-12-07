"""Second-pass typographic and structural clean-up of imported content.

usage: python3 -I tools/import/fix_content.py <repo_root> [<crawled_html_dir>]

Idempotent. Fixes, without changing any facts:
  * straight "quotes" -> «ялинки»;
  * paragraphs written as "Intro: -item; -item; -item" -> intro + bullet list;
  * list items glued with "; –" -> separate items;
  * runs of SHOUTED WORDS inside headings/paragraphs -> sentence case (acronyms kept);
  * paragraphs that were <br>-separated lists on the original site -> bullet list
    (needs the crawled HTML directory).
"""
import json, re, glob, sys, os

root = sys.argv[1]
crawl = sys.argv[2] if len(sys.argv) > 2 else None

Q = re.compile(r'"([^"\n]{1,80})"')
SPLIT = re.compile(r'(?:;|\.)\s*[–-]\s*(?=\S)')
INLINE = re.compile(r'^(.*?:)\s*[–-]\s*(.+)$', re.S)
ACRONYMS = {'ТОВ', 'ФОП', 'ОСББ', 'ЄС', 'ДТП', 'КВЕД', 'ПДВ', 'ЄДРПОУ', 'АМКУ', 'СБУ', 'ЮК', 'ІПН', 'РНОКПП', 'ІІКО',
            'ЗЕД', 'УНІЛАВ', 'ЄСПЛ', 'ДМС', 'ЦНАП', 'ПФУ', 'НБУ', 'ДФС', 'ДПС', 'МВС', 'ЗСУ', 'ЄДР', 'РАЦС', 'ЄДРЮОФОП', 'ЗУ', 'США'}
CAPS_WORD = r'[А-ЯІЇЄҐ’ʼ\'\-]+'
CAPS_RUN = re.compile(r'(?<![\wʼ’])(' + CAPS_WORD + r'(?:[\s,«»]+' + CAPS_WORD + r')+)(?![\wʼ’])')
PROPER = [(r'\bукраїн', 'Україн'), (r'«юридичн(а|ої) компані', lambda m: '«Юридичн' + m.group(1) + ' компані')]


def unshout(s):
    def rep(m):
        run = m.group(1)
        words = re.findall(CAPS_WORD, run)
        long_words = [w for w in words if len(w) >= 4 and w not in ACRONYMS]
        if len(long_words) < 2:
            return run
        out = re.sub(CAPS_WORD, lambda w: w.group(0) if w.group(0) in ACRONYMS else w.group(0).lower(), run)
        for pat, r in PROPER:
            out = re.sub(pat, r, out)
        start = m.start(1)
        before = s[:start].rstrip()
        if not before or before[-1] in '.!?:':
            out = out[0].upper() + out[1:]
        return out
    return CAPS_RUN.sub(rep, s)


def typo(s):
    s = Q.sub(lambda m: '«' + m.group(1) + '»', s)
    s = s.replace('«Унілав»', '«УНІЛАВ»')
    return unshout(s)


def clean_item(x):
    return x.strip().rstrip(';').strip()


def norm(t):
    t = t.replace('\xa0', ' ').replace('“', '«').replace('”', '»')
    return re.sub(r'\s+', ' ', t).strip()


def br_lists():
    """Segment lists of elements that the original site wrote as <br>-separated lines."""
    if not crawl:
        return []
    from bs4 import BeautifulSoup
    found = []
    for f in glob.glob(os.path.join(crawl, '*.html')):
        soup = BeautifulSoup(open(f, encoding='utf-8').read(), 'lxml')
        for el in soup.find_all(['p', 'div']):
            brs = el.find_all('br', recursive=False)
            if len(brs) < 3 or el.find(['p', 'div', 'ul', 'ol']):
                continue
            segs, cur = [], ''
            for node in el.children:
                if getattr(node, 'name', None) == 'br':
                    segs.append(norm(cur)); cur = ''
                else:
                    cur += node.get_text(' ') if hasattr(node, 'get_text') else str(node)
            segs.append(norm(cur))
            segs = [x for x in segs if x]
            if len(segs) >= 4 and sum(map(len, segs)) / len(segs) < 90:
                found.append(segs)
    return found


BR = br_lists()


def key(t):
    return re.sub(r'[^a-zа-яіїєґ]', '', t.lower())[:60]


def nested_lis():
    """List items that hold whole sub-sections (h4/p/ul) on the original site -> key: blocks."""
    if not crawl:
        return {}
    from bs4 import BeautifulSoup
    found = {}
    for f in glob.glob(os.path.join(crawl, '*.html')):
        soup = BeautifulSoup(open(f, encoding='utf-8').read(), 'lxml')
        for li in soup.find_all('li'):
            kids = li.find_all(['h2', 'h3', 'h4', 'h5', 'p', 'ul'], recursive=False)
            if len(kids) < 3 or li.find_parent(['nav', 'header', 'footer']):
                continue
            blocks = []
            for k in kids:
                tx = norm(k.get_text(' ', strip=True))
                if not tx:
                    continue
                if k.name == 'ul':
                    blocks.append({'t': 'ul', 'items': [norm(x.get_text(' ', strip=True)) for x in k.find_all('li', recursive=False)]})
                elif k.name[0] == 'h' or (tx.upper() == tx and len(tx) > 8):
                    blocks.append({'t': 'h', 'level': 4, 'text': tx.rstrip('.')})
                else:
                    blocks.append({'t': 'p', 'text': tx})
            found[key(li.get_text(' ', strip=True))] = blocks
    return found


NESTED = nested_lis()


def split_br(text):
    """Return (before, items, after) if text contains a known <br> list, else None."""
    for segs in BR:
        tail = segs[1:]  # the first line is often the end of a lead-in sentence
        if not all(x in text for x in tail):
            continue
        pos = text.find(tail[0])
        ok, p = True, pos
        for x in tail:
            q = text.find(x, p)
            if q < 0:
                ok = False; break
            p = q + len(x)
        if not ok:
            continue
        before = text[:pos].strip()
        after = text[p:].strip()
        items = [x.strip().rstrip(';,') for x in tail]
        while items and items[0].endswith(':'):
            before = (before + ' ' + items.pop(0)).strip()
        low = sum(1 for x in items if x[:1].islower())
        while items and low > len(items) / 2 and items[-1][:1].isupper() and len(items[-1]) > 90:
            after = (items.pop() + ' ' + after).strip()
        items = [x.rstrip('.') if len(x) < 90 else x for x in items]
        # the first segment usually ends the lead-in sentence; make it a list item if it is short
        if before == segs[0] and len(segs[0]) < 120 and not segs[0].endswith(':'):
            items.insert(0, segs[0].rstrip('.;,'))
            before = ''
        elif segs[0] in before and before.endswith(segs[0]) and len(segs[0]) < 90:
            first_start = before.rfind(segs[0])
            lead = before[:first_start].strip()
            if lead and lead[-1] in '.:!?':
                items.insert(0, segs[0].rstrip('.;,'))
                before = lead
        return before, items, after
    return None


def fix_blocks(blocks):
    out = []
    for b in blocks:
        if b.get('t') == 'ul' and len(b.get('items', [])) == 1 and key(b['items'][0]) in NESTED:
            out.extend(fix(NESTED[key(b['items'][0])]))
            continue
        if b.get('t') == 'p':
            r = split_br(b.get('text', ''))
            if r:
                before, items, after = r
                if before:
                    out.append({'t': 'p', 'text': before})
                out.append({'t': 'ul', 'items': items})
                if after:
                    out.append({'t': 'p', 'text': after})
                continue
        if b.get('t') == 'p' and re.search(r';\s*[–-]', b.get('text', '')):
            m = INLINE.match(b['text'])
            if m:
                head, rest = m.group(1).strip(), m.group(2)
                if head.upper() == head:
                    t = head.rstrip(':').lower()
                    out.append({'t': 'h', 'level': 3, 'text': t[0].upper() + t[1:]})
                else:
                    out.append({'t': 'p', 'text': head})
                items = [clean_item(p) for p in SPLIT.split(rest) if p.strip()]
                out.append({'t': 'ul', 'items': items})
                continue
        if b.get('t') in ('ul', 'ol'):
            items = []
            for it in b.get('items', []):
                if isinstance(it, str) and re.search(r';\s*[–-]', it):
                    items.extend(clean_item(p) for p in re.split(r';\s*[–-]\s*', it) if p.strip())
                else:
                    items.append(it)
            b = dict(b, items=items)
        out.append(b)
    return out


def fix(o):
    if isinstance(o, str):
        return typo(o)
    if isinstance(o, list):
        return [fix(x) for x in o]
    if isinstance(o, dict):
        o = {k: (fix(v) if k not in ('src', 'path', 'source_title', 'source_description') else v) for k, v in o.items()}
        if isinstance(o.get('blocks'), list):
            o['blocks'] = fix_blocks(o['blocks'])
        return o
    return o


n = 0
for f in sorted(glob.glob(os.path.join(root, 'src/content/pages/*.json'))):
    d = json.load(open(f, encoding='utf-8'))
    nd = fix(d)
    if nd != d:
        json.dump(nd, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        n += 1
        print('fixed', os.path.basename(f))
print('changed', n, '| br-lists known:', len(BR))
