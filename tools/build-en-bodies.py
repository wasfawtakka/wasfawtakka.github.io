#!/usr/bin/env python3
"""Generate complete English recipe bodies for Wasfa w Takka (preview).

Source of truth: tools/en-translations.json (Arabic string -> English),
plus the UI dictionary in assets/takka-dict.js for shared headings.
For every recipes/<slug>.html this writes assets/en/<slug>.js with
{title, desc, nodes[]} aligned to the candidate body elements that
assets/takka-plus.js (en-full-dec25) selects at runtime:
main h1/h2/h3/p/li/.meta span, excluding related/sim/comments/actions/
injected control blocks and elements containing links or images.
Run from the site root: python3 tools/build-en-bodies.py
Exits non-zero and lists every Arabic string still missing a translation.
"""
import glob, html, json, os, re, sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXCL = {'related','sim','comments-section','recipe-en','takka-plus',
        'wt-recipe-actions','recipe-actions','recipe-actions-x','btns',
        'nutrition-box','rating-box','tested-badge','scale-bar',
        'scale-actions','scale-note','wt-recipe-summary','wt-toast'}
TARGET = {'h1','h2','h3','p','li'}
VOID = {'img','br','input','meta','link','hr','source'}
AR = re.compile(r'[\u0600-\u06FF]')

class Parser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.in_main, self.targets = [], 0, []
    def handle_starttag(self, tag, attrs):
        cls = set(dict(attrs).get('class', '').split())
        if tag == 'main':
            self.in_main += 1
        node = {'tag': tag, 'cls': cls, 'text': [], 'bad': False}
        if self.in_main and tag in ('a', 'img'):
            for n in self.stack:
                if n.get('target'):
                    n['bad'] = True
        if self.in_main and (tag in TARGET or
                             (tag == 'span' and self.stack and 'meta' in self.stack[-1]['cls'])):
            if not (any(EXCL & n['cls'] for n in self.stack) or EXCL & cls):
                node['target'] = True
                self.targets.append(node)
        if tag not in VOID:
            self.stack.append(node)
    def handle_endtag(self, tag):
        if tag == 'main' and self.in_main:
            self.in_main -= 1
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i]['tag'] == tag:
                del self.stack[i:]
                break
    def handle_data(self, data):
        for n in self.stack:
            if n.get('target'):
                n['text'].append(data)

def extract(path):
    h = open(path, encoding='utf8').read()
    p = Parser(); p.feed(h)
    nodes = [re.sub(r'\s+', ' ', ''.join(n['text'])).strip()
             for n in p.targets if not n['bad']]
    m = re.search(r'<title>(.*?)</title>', h, re.S)
    title = html.unescape(m.group(1)).strip() if m else ''
    md = re.search(r'<meta name="description" content="([^"]*)"', h)
    desc = html.unescape(md.group(1)).strip() if md else ''
    return title, desc, nodes

def main():
    trans = json.load(open(os.path.join(ROOT, 'tools/en-translations.json'), encoding='utf8'))
    missing = {}
    outdir = os.path.join(ROOT, 'assets/en')
    os.makedirs(outdir, exist_ok=True)
    count = 0
    for f in sorted(glob.glob(os.path.join(ROOT, 'recipes/*.html'))):
        slug = os.path.basename(f)[:-5]
        if slug in ('index', 'kitchens', 'section'):
            continue
        title, desc, nodes = extract(f)
        def tr(t):
            if not AR.search(t):
                return t
            if t in trans:
                return trans[t]
            missing[t] = missing.get(t, 0) + 1
            return t
        data = {'title': tr(title), 'desc': tr(desc), 'nodes': [tr(t) for t in nodes]}
        js = ('window.__wtEnBody=window.__wtEnBody||{};window.__wtEnBody[%s]=%s;\n'
              % (json.dumps(slug), json.dumps(data, ensure_ascii=False)))
        open(os.path.join(outdir, slug + '.js'), 'w', encoding='utf8').write(js)
        count += 1
    print('recipes:', count, 'missing strings:', len(missing))
    for t in list(missing)[:20]:
        print('MISSING:', t[:120])
    return 1 if missing else 0

if __name__ == '__main__':
    sys.exit(main())
