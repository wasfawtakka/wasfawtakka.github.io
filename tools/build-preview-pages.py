#!/usr/bin/env python3
"""Regenerates kitchen/section pages, the recipe index and legacy redirects
from one data source (home-search-data.js). Safe to run repeatedly."""
import json, re, glob, os, html

SITE = 'https://wasfawtakka.github.io/'
KITCHENS = 'egyptian saudi levantine jordanian palestinian moroccan libyan tunisian algerian iraqi yemeni sudanese turkish iranian afghan indian pakistani spanish mexican'.split()
SECTIONS = 'sandwiches diet salads soups sauces drinks-cold drinks-hot pickles desserts chicken pastries'.split()
AR = dict(zip(KITCHENS, ['المطبخ المصري','المطبخ السعودي','المطبخ الشامي','المطبخ الأردني','المطبخ الفلسطيني','المطبخ المغربي','المطبخ الليبي','المطبخ التونسي','المطبخ الجزائري','المطبخ العراقي','المطبخ اليمني','المطبخ السوداني','المطبخ التركي','المطبخ الإيراني','المطبخ الأفغاني','المطبخ الهندي','المطبخ الباكستاني','المطبخ الإسباني','المطبخ المكسيكي']))
AR.update(zip(SECTIONS, ['الساندويتشات','الدايت','السلطات','الشوربات','الصوصات','المشروبات الباردة','المشروبات الساخنة','المخللات','الحلويات','الدجاج','المعجنات والمكرونة']))
AR['grills'] = 'المشويات'
EN = {k: k.title()+' kitchen' for k in KITCHENS}
EN.update(zip(SECTIONS, ['Sandwiches','Diet','Salads','Soups','Sauces','Cold drinks','Hot drinks','Pickles','Desserts','Chicken','Pastries & pasta']))
EN['grills'] = 'Grills'

s = open('home-search-data.js', encoding='utf-8').read()
DATA = json.loads(s[s.index('['):s.rindex(']')+1])
BY = {r[0]: r for r in DATA}
assert len(DATA) == 646 and len(BY) == 646
h = open('home-new.html', encoding='utf-8').read()
VIDS = {x[3]: x[0] for x in json.loads(re.search(r'VIDS=(\[\[.*?\]\])[;,]', h).group(1))}
E = lambda t: html.escape(t, quote=True)

def members(cat):
    return [r[0] for r in DATA if cat in r[3]]

ROW = re.compile(r'<a class="rtitle" href="recipes/([a-z0-9-]+)\.html"')
def rows(slugs):
    out = []
    for sl in slugs:
        r = BY[sl]; href = 'recipes/%s.html' % sl
        if sl in VIDS:
            w = '<a class="rbtn watch" href="https://www.youtube.com/watch?v=%s" target="_blank" rel="noopener" data-en="Watch">شاهد</a>' % VIDS[sl]
        else:
            w = '<span class="rbtn watch off" aria-disabled="true" data-en="Watch">شاهد</span>'
        out.append('<div class="rrow"><a class="rtitle" href="%s" data-in data-en="%s">%s</a><span class="ract">%s<a class="rbtn read" href="%s" data-in data-en="Read">اقرأ</a></span></div>' % (href, E(r[2]), E(r[1]), w, href))
    return ''.join(out)

FIX_CSS = '''<style id="wt-fix">
:root{--hw:min(37vw,360px);--hh:61px}
.kmain{display:block!important;margin-inline-start:var(--hw);padding:8px 10px!important}
.kheritage{position:fixed!important;top:var(--hh)!important;bottom:0;inset-inline-start:max(0px,calc((100vw - 980px)/2));width:var(--hw);align-self:stretch!important;height:auto!important;min-height:0!important;margin:0!important;border:0!important;border-radius:0!important;z-index:5}
h1.k,body>footer{margin-inline-start:var(--hw)!important}
h1.k{padding-inline:10px!important}
.list .rrow{margin-bottom:8px}.list .rtitle{font-size:13px}
.ract{grid-template-columns:44px 44px!important}
@media(max-width:380px){.list .rrow{grid-template-columns:1fr!important}.ract{justify-content:start}}
</style>'''

PAGE_JS_EXTRA = ''' all("[data-alt-en]").forEach(function(n){if(!n.dataset.altAr)n.dataset.altAr=n.alt;n.alt=lang==="en"?n.dataset.altEn:n.dataset.altAr});
 var hd=$("header");if(hd)r.style.setProperty("--hh",hd.offsetHeight+"px");
'''

def fix_kitchen(cat):
    p = 'kitchen-%s.html' % cat
    t = open(p, encoding='utf-8').read()
    start = t.index('<div class="list">'); end = t.index('</main>', start)
    old = ROW.findall(t[start:end])
    if cat == 'grills':
        slugs = old
    else:
        m = members(cat); slugs = [x for x in old if x in m] + [x for x in m if x not in old]
    t = t[:start] + '<div class="list">' + rows(slugs) + '</div>' + t[end:]
    t = re.sub(r'<style id="wt-fix">.*?</style>', '', t, flags=re.S).replace('</head>', FIX_CSS + '</head>', 1)
    if cat == 'saudi':
        t = re.sub(r'(<figure class="kheritage"><img )(?:style="[^"]*" )?', r'\1style="object-position:70% top" ', t)
    if cat == 'pastries':
        t = t.replace('المعجنات الرئيسية', AR[cat]).replace('Main pastries &amp; pasta', 'Pastries &amp; pasta').replace('Main pastries & pasta', 'Pastries & pasta')
    anchor = 'kitchens' if cat in KITCHENS else 'sections'
    lab = ('الرجوع للمطابخ', 'Back to kitchens') if cat in KITCHENS else ('الرجوع للأقسام', 'Back to sections')
    t = re.sub(r'<a class="back" [^>]*>[^<]*</a>', '<a class="back" href="home-new.html#%s" data-in data-en="%s">%s</a>' % (anchor, lab[1], lab[0]), t)
    if PAGE_JS_EXTRA not in t:
        t = t.replace(' $("#lang").textContent=lang==="en"?"عربي":"English";document.title=', PAGE_JS_EXTRA + ' $("#lang").textContent=lang==="en"?"عربي":"English";document.title=', 1)
    open(p, 'w', encoding='utf-8').write(t)
    return len(slugs)

COUNTS = {c: fix_kitchen(c) for c in KITCHENS + SECTIONS + ['grills']}
for c in KITCHENS + SECTIONS:
    assert COUNTS[c] == len(members(c)), c
assert sum(COUNTS[c] for c in KITCHENS) == 427 and sum(COUNTS[c] for c in KITCHENS+SECTIONS) == 646

# ---------- recipe index and kitchen gateway, same design as home-new ----------
base = open('kitchen-grills.html', encoding='utf-8').read()
style = re.search(r'<style>.*?</style>', base, re.S).group(0)
dock = re.search(r'<nav class="wt-mobile-dock">.*?</nav>', base, re.S).group(0)
foot = re.search(r'<footer>.*?</footer>', base, re.S).group(0)
script = re.search(r'<script>\(function\(\)\{var r=document.documentElement.*?</script>', base, re.S).group(0)

def up(x):
    return re.sub(r'href="(?!https?:|#|\.\./)', 'href="../', x)

def cards(cats, pre):
    return ''.join('<a class="ccard" href="%skitchen-%s.html" data-in><b data-en="%s">%s</b><small data-en="%d recipes">%d وصفة</small></a>' % (pre, c, E(EN[c]), AR[c], COUNTS[c], COUNTS[c]) for c in cats)

IDX_CSS = '''<style>main.idx{padding:8px 14px}.cgrid{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:10px}
.ccard{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;min-height:76px;padding:10px;border:1px solid var(--line);border-radius:14px;background:var(--card);text-align:center;font-size:14px;line-height:1.5}
.ccard small{color:var(--mut);font-size:12px}main.idx h2{margin:22px 0 10px;font-size:19px}
.idx .find{width:100%;min-height:46px;padding:0 14px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
#hits a{display:block;padding:10px 4px;border-bottom:1px solid var(--line);font-weight:700;font-size:14px}</style>'''

SEARCH_JS = '''<script src="../home-search-data.js"></script><script>(function(){var q=document.getElementById("find"),box=document.getElementById("hits");if(!q)return;
function n(v){return (v||"").toLowerCase().replace(/[\\u064b-\\u065f\\u0670\\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي")}
function run(){var en=document.documentElement.lang==="en",w=n(q.value).split(/\\s+/).filter(Boolean);box.textContent="";q.placeholder=en?"Search all recipes":"ابحث في كل الوصفات";q.setAttribute("aria-label",q.placeholder);if(!w.length)return;
var f=(window.RECIPES||[]).filter(function(r){var h=n(r[1]+" "+r[2]+" "+(r[4]||[]).join(" ")+" "+(r[5]||[]).join(" "));return w.every(function(x){return h.indexOf(x)>=0})});
var c=document.createElement("p");c.textContent=en?"Found "+f.length+" recipes":"لقينا "+f.length+" وصفة";box.appendChild(c);
f.slice(0,60).forEach(function(r){var a=document.createElement("a");a.href=r[0]+".html"+(en?"?lang=en":"");a.textContent=en?r[2]:r[1];box.appendChild(a)})}
var p=new URLSearchParams(location.search).get("q");if(p)q.value=p;q.addEventListener("input",run);document.getElementById("lang").addEventListener("click",function(){setTimeout(run,0)});run()})();</script>'''

def shell(path, h1, h1en, body):
    old = open(path, encoding='utf-8').read()
    head = old[old.index('<head>')+6:old.index('</head>')]
    keep = []
    keep += re.findall(r'<meta charset[^>]*>|<meta name="viewport"[^>]*>|<meta name="(?:description|robots|twitter:[a-z:]+)"[^>]*>|<meta property="og:[a-z:_]+"[^>]*>|<title>.*?</title>|<link rel="icon"[^>]*>', head, re.S)
    ga = re.search(r'<script async src="https://www\.googletagmanager.*?</script>\s*<script>window\.dataLayer.*?</script>', head, re.S)
    ld = re.findall(r'<script type="application/ld\+json">.*?</script>', head, re.S)
    url = SITE + ('recipes/' if path.endswith('index.html') else path)
    new = ('<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n' + '\n'.join(keep) + '\n<link rel="canonical" href="%s">\n' % url
           + (ga.group(0) if ga else '') + '\n'.join(ld)
           + '<link rel="stylesheet" href="../assets/takka-mobile-nav.css">' * 0
           + style + IDX_CSS + '</head><body>\n'
           + '<header class="sub"><a class="back" href="../home-new.html" data-in data-en="Back to home">الرجوع للرئيسية</a><button id="theme" type="button" aria-label="الوضع الليلي"></button><button id="lang" type="button">English</button></header>\n'
           + '<h1 class="k" data-en="%s">%s</h1>\n<main class="idx">%s</main>\n' % (h1en, h1, body)
           + up(foot) + up(dock) + script + (SEARCH_JS if 'id="find"' in body else '') + '</body></html>')
    open(path, 'w', encoding='utf-8').write(new)

kit = '<h2 id="kitchens" data-en="Kitchens (19)">المطابخ (19)</h2><div class="cgrid">%s</div>' % cards(KITCHENS, '../')
sec = '<h2 id="sections" data-en="Food sections">أقسام الأكل</h2><div class="cgrid">%s</div>' % cards(SECTIONS + ['grills'], '../')
shell('recipes/index.html', 'كل الأقسام', 'All sections', '<input class="find" id="find" type="search" autocomplete="off"><div id="hits"></div><p data-en="646 recipes in grams">646 وصفة بالجرام</p>' + kit + sec)
shell('recipes/kitchens.html', 'المطابخ', 'Kitchens', '<p data-en="19 kitchens, 427 recipes">19 مطبخاً، 427 وصفة</p>' + kit)

# ---------- old paths -> new templates, keeping language ----------
def redirect(path, expr, fallback):
    open(path, 'w', encoding='utf-8').write('''<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,follow"><title>وصفة وتكة</title><link rel="canonical" href="%s%s">
<script>(function(){var p=new URLSearchParams(location.search),t=%s;p.delete("cat");var q=p.toString();location.replace(t+(q?"?"+q:"")+location.hash)})();</script>
<noscript><meta http-equiv="refresh" content="0; url=%s"></noscript></head><body><p><a href="%s">وصفة وتكة</a></p></body></html>
''' % (SITE, fallback.replace('../', ''), expr, fallback, fallback))

valid = json.dumps(KITCHENS + SECTIONS + ['grills'])
redirect('recipes/section.html', '(function(c){if(c==="drinks")c="drinks-cold";return %s.indexOf(c)>=0?"../kitchen-"+c+".html":c==="kitchens"?"kitchens.html":"./"})(p.get("cat"))' % valid, '../recipes/index.html')
for c in KITCHENS + SECTIONS + ['grills']:
    if os.path.exists(c + '.html'):
        redirect(c + '.html', '"kitchen-%s.html"' % c, 'kitchen-%s.html' % c)
for p in ('drinks.html', 'seafood.html'):
    if os.path.exists(p):
        redirect(p, '"recipes/index.html"', 'recipes/index.html')

# ---------- curated collections on the approved template ----------
COLL = {'winter-soups': ('شوربات شتوية', 'Winter soups', 'soups'), 'quick-dinner': ('عشاء سريع', 'Quick dinner', 'sandwiches'), 'budget-recipes': ('وصفات اقتصادية', 'Budget recipes', 'egyptian')}
for name, (ar, en, img) in COLL.items():
    p = name + '.html'
    old = open(p, encoding='utf-8').read()
    main = old[old.find('<main'):old.find('</main>')]
    slugs = list(dict.fromkeys(x for x in re.findall(r'recipes/([a-z0-9-]+)\.html', main) if x in BY))
    assert slugs, p
    src = open('kitchen-%s.html' % img, encoding='utf-8').read()
    meta = old[old.index('<head>')+6:old.index('</head>')]
    keep = re.findall(r'<meta name="description"[^>]*>|<meta property="og:[a-z:_]+"[^>]*>|<meta name="twitter:[a-z:]+"[^>]*>|<link rel="icon"[^>]*>', meta)
    ga = re.search(r'<script async src="https://www\.googletagmanager.*?</script>\s*<script>window\.dataLayer.*?</script>', meta, re.S)
    src = re.sub(r'<title>.*?</title>', lambda m: '<title>%s | وصفة وتكة</title>%s<link rel="canonical" href="%s%s">' % (ar, ''.join(keep), SITE, p), src, count=1, flags=re.S)
    src = re.sub(r'<link rel="canonical" href="(?!%s%s")[^"]*">' % (SITE, p), '', src)
    src = re.sub(r'<script async src="https://www\.googletagmanager.*?</script>\s*<script>window\.dataLayer.*?</script>', '', src, flags=re.S)
    if ga:
        src = src.replace('</head>', ga.group(0) + '</head>', 1)
    src = re.sub(r'<h1 class="k"[^>]*>.*?</h1>', '<h1 class="k" data-en="%s">%s</h1>' % (en, ar), src)
    a = src.index('<div class="list">'); b = src.index('</main>', a)
    src = src[:a] + '<div class="list">' + rows(slugs) + '</div>' + src[b:]
    src = re.sub(r'<a class="back" [^>]*>[^<]*</a>', '<a class="back" href="home-new.html" data-in data-en="Back to home">الرجوع للرئيسية</a>', src)
    open(p, 'w', encoding='utf-8').write(src)

# ---------- rewrite old section links everywhere ----------
LINK = re.compile(r'(https://wasfawtakka\.github\.io/(?:wasfa-takka-preview/)?recipes/|(?:\.\./)?recipes/|\./|)section\.html\?cat=([a-z-]+)(?:&(?:amp;)?lang=(en|ar))?')
for p in glob.glob('*.html') + glob.glob('recipes/*.html') + ['sitemap.xml']:
    t = open(p, encoding='utf-8').read()
    def sub(m):
        c = 'drinks-cold' if m.group(2) == 'drinks' else m.group(2)
        inside = p.startswith('recipes/')
        if c == 'kitchens':
            path = 'recipes/kitchens.html'
        elif c in COUNTS:
            path = 'kitchen-%s.html' % c
        else:
            path = 'recipes/index.html'
        pre = SITE if m.group(1).startswith('http') else ('../' if inside else '')
        return pre + path + ('?lang=' + m.group(3) if m.group(3) else '')
    n = LINK.sub(sub, t)
    n = n.replace('المعجنات الرئيسية', 'المعجنات والمكرونة').replace('Main pastries &amp; pasta', 'Pastries &amp; pasta').replace('Main pastries & pasta', 'Pastries & pasta')
    if n != t:
        open(p, 'w', encoding='utf-8').write(n)
print(COUNTS)

# ---------- site-wide: WhatsApp helper and a "Saved" entry in the bottom bar ----------
SAVED = '<a href="%shome-new.html#saved" data-nav="saved" data-in><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg><span data-en="Saved">المحفوظة</span></a>'
DOCK_CSS = '<style id="wt-dock5">.wt-mobile-dock{grid-template-columns:repeat(5,minmax(0,1fr))!important}</style>'
for p in glob.glob('*.html') + glob.glob('recipes/*.html'):
    if p.startswith('google'):
        continue
    t = open(p, encoding='utf-8').read()
    if 'location.replace(t+(q?' in t:
        continue
    pre = '../' if p.startswith('recipes/') else ''
    n = t
    if 'assets/wa.js' not in n and '</body>' in n:
        i = n.rindex('</body>'); n = n[:i] + '<script src="%sassets/wa.js" defer></script>' % pre + n[i:]
    m = re.search(r'<nav class="wt-mobile-dock">.*?</nav>', n, re.S)
    if m and 'data-nav="saved"' not in m.group(0):
        d = m.group(0)
        d = re.sub(r'(<a [^>]*data-nav="shopping")', lambda x: SAVED % pre + x.group(1), d, count=1)
        n = n[:m.start()] + d + n[m.end():]
        if 'wt-dock5' not in n:
            i = n.rindex('</body>'); n = n[:i] + DOCK_CSS + n[i:]
    if n != t:
        open(p, 'w', encoding='utf-8').write(n)

# last-pass English cleanup on every page
for _p in glob.glob('*.html')+glob.glob('recipes/*.html'):
    _t=open(_p,encoding='utf-8').read()
    if 'assets/en-final.js' not in _t and '</body>' in _t:
        _pre='../' if _p.startswith('recipes/') else ''
        i=_t.rindex('</body>')
        open(_p,'w',encoding='utf-8').write(_t[:i]+'<script src="%sassets/en-final.js" defer></script>'%_pre+_t[i:])

# five-item dock stays on one row on every rebuilt page
for _p in glob.glob('recipes/index.html') + glob.glob('recipes/kitchens.html'):
    _t = open(_p, encoding='utf-8').read()
    if 'id="wt-dock5"' not in _t:
        open(_p, 'w', encoding='utf-8').write(_t.replace('</head>', '<style id="wt-dock5">.wt-mobile-dock{grid-template-columns:repeat(5,minmax(0,1fr))!important}</style></head>', 1))
