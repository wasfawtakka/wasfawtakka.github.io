#!/usr/bin/env python3
"""Recipe-page cleanups: grams only, duplicate related block, video button. Idempotent."""
import re, glob, json
s = open('home-search-data.js', encoding='utf-8').read()
h = open('home-new.html', encoding='utf-8').read()
VIDS = {x[3]: x[0] for x in json.loads(re.search(r'VIDS=(\[\[.*?\]\])[;,]', h).group(1))}

def grams(text):
    """N ml / N مل -> grams (oil 0.92 g/ml, other liquids 1 g/ml)."""
    def one(m):
        ctx = text[max(0, m.start()-30):m.end()+30].split('"')
        near = m.string[max(0, m.start()-25):m.start()] + m.string[m.end():m.end()+20]
        near = re.split(r'[<>"،,.]', m.string[max(0, m.start()-30):m.start()])[-1] + re.split(r'[<>"،,.]', m.string[m.end():m.end()+30])[0]
        k = 0.92 if re.search(r'زيت|\boil\b', near) else 1
        mult = 1000 if m.group(3) in ('لتر', 'litre', 'liter', 'litres', 'liters') else 1
        nums = [round(float(x.replace(',', '.')) * k * mult) for x in (m.group(1), m.group(2)) if x]
        unit = 'جم' if re.search('[\u0600-\u06ff]', m.group(3)) else 'g'
        return '–'.join(str(n) for n in nums) + ' ' + unit
    parts = re.split(r'(data:[a-z/+.-]+;base64,[A-Za-z0-9+/=]*)', text)
    sub = lambda s: re.sub(r'(?<![0-9A-Za-z_.])(\d+(?:[.,]\d+)?)(?:\s*[–-]\s*(\d+(?:[.,]\d+)?))?\s*(ml|millilitres?|milliliters?|litres?|liters?|مل|ملليلتر|لتر)(?![\w\u0600-\u06ff])', one, s)
    return ''.join(x if i % 2 else sub(x) for i, x in enumerate(parts))

def common(t):
    t = grams(t)
    for a, b in [('احجز ملعقة كبيرة من خليط', 'احجز 15 جم من خليط'), ('reserve 1 tablespoon of the clean', 'reserve 15 g of the clean'),
                 ('لبن رائب أو Buttermilk مقدار 250 جم', 'لبن رائب 250 جم'), ('لبن رائب أو Buttermilk', 'لبن رائب')]:
        t = t.replace(a, b)
    t = re.sub(r'بيضة واحدة \((?:نحو )?(\d+) (?:جم|جرام)\)', r'بيض \1 جم', t)
    t = re.sub(r'\b1 egg \(about (\d+) g\)', r'\1 g egg', t)
    return t

n = 0
for p in sorted(glob.glob('recipes/*.html')):
    slug = p[8:-5]
    if slug in ('index', 'kitchens', 'section'):
        continue
    t = open(p, encoding='utf-8').read(); o = t
    # keep inline scripts and styles untouched, except structured data
    parts = re.split(r'(<style.*?</style>|<script(?![^>]*ld\+json)[^>]*>.*?</script>)', t, flags=re.S)
    t = ''.join(x if i % 2 else common(x) for i, x in enumerate(parts))
    for a, b in [('"Main course"', '"طبق رئيسي"'), ('"Middle Eastern"', '"شرق أوسطي"'), ('"Saudi"', '"سعودي"'), ('"Palestinian"', '"فلسطيني"'), ('"Lebanese"', '"لبناني"'), ('"Moroccan"', '"مغربي"')]:
        t = re.sub(r'("recipe(?:Category|Cuisine)": ?)' + a, lambda m: m.group(1) + b, t)
    if 'وصفات دجاج قد تعجبك' in t:
        t = re.sub(r'<section class="sim">.*?</section>', '', t, flags=re.S)
    if slug in VIDS and 'class="wt-watch"' not in t:
        btn = ('<p class="wt-watch" style="margin:14px 0;text-align:center"><a href="https://www.youtube.com/watch?v=%s" target="_blank" rel="noopener" '
               'style="display:inline-flex;min-height:46px;align-items:center;padding:0 26px;border-radius:99px;background:#c4320a;color:#fff;font-weight:700;text-decoration:none">'
               '<span class="lang-ar">شاهد الفيديو</span><span class="lang-en" style="display:none">Watch the video</span></a></p>'
               '<style>html[lang="en"] .wt-watch .lang-ar{display:none}html[lang="en"] .wt-watch .lang-en{display:inline!important}</style>') % VIDS[slug]
        t, k = re.subn(r'(<h1[^>]*>.*?</h1>(?:\s*<h1[^>]*>.*?</h1>)?)', lambda m: m.group(1) + btn, t, count=1, flags=re.S)
        assert k, p
    if 'id="wt-rfix"' not in t:
        t = t.replace('</head>', '<style id="wt-rfix">body>header{background:#23402e!important;padding:10px 16px}body>header a,body>header .brand{color:#ffe9a8!important;opacity:1!important}.metric b{display:block}.wt-nav-brand{white-space:nowrap;overflow:visible}html:not([data-theme="dark"]) .wt-nav-brand b{color:#b8400a!important}</style></head>', 1)
    if t != o:
        open(p, 'w', encoding='utf-8').write(t); n += 1
m = 0
for p in glob.glob('assets/en/*.js') + ['home-search-data.js']:
    t = open(p, encoding='utf-8').read(); u = common(t)
    if u != t:
        open(p, 'w', encoding='utf-8').write(u); m += 1
print('recipes', n, 'data', m)
