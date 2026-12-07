"""Convert downloaded original images to WebP and point page JSON at local files.

Usage: python3 -I tools/import/optimize_images.py <downloaded_img_dir> <content_dir> <out_img_dir>
Images that fail to open (broken on the original site) are dropped from content.
"""
import sys, os, json, glob, re
from PIL import Image

IMG, CONTENT, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)

def slugify(name):
    name = os.path.splitext(name)[0].lower()
    name = re.sub(r'-\d+x\d+$', '', name)
    return re.sub(r'[^a-z0-9]+', '-', name).strip('-')

done = {}
def convert(url):
    if url in done:
        return done[url]
    base = os.path.basename(url.split('?')[0])
    path = os.path.join(IMG, base)
    try:
        im = Image.open(path)
        im.load()
    except Exception:
        done[url] = None
        return None
    im = im.convert('RGB')
    if im.width > 1280:
        im = im.resize((1280, round(im.height * 1280 / im.width)), Image.LANCZOS)
    name = slugify(base)
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=78, method=6)
    done[url] = {'src': f'/assets/img/{name}.webp', 'w': im.width, 'h': im.height}
    return done[url]

for f in sorted(glob.glob(os.path.join(CONTENT, '*.json'))):
    page = json.load(open(f, encoding='utf-8'))
    imgs = []
    for u in page.get('images', []):
        r = convert(u)
        if r:
            imgs.append(r)
    page['images'] = imgs
    for s in page.get('sections', []):
        nb = []
        for b in s['blocks']:
            if b['t'] == 'img':
                r = convert(b['src'])
                if not r:
                    continue
                b = {'t': 'img', **r}
            nb.append(b)
        s['blocks'] = nb
    json.dump(page, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len([v for v in done.values() if v]), 'images written,', len([v for v in done.values() if not v]), 'skipped')
