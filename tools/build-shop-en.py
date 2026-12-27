#!/usr/bin/env python3
"""Arabic ingredient line -> the recipe's own English line, for the shopping list.
Input: a JSON crawl of the rendered pages {page:{ar:{h1,ing},en:{h1,ing}}}."""
import json, re, sys, html
crawl = json.load(open(sys.argv[1], encoding='utf-8'))

def key(s):
    s = re.sub(r'\([^)]*\)', ' ', s)
    s = re.sub(r'[0-9٠-٩.,٫٬]+', ' ', s)
    s = re.sub(r'(?<![\u0621-\u064A])(جرامات|جرام|غ|جم|كيلو|كجم|مل)(?![\u0621-\u064A])', ' ', s)
    return re.sub(r'[\s:؛،()\[\]«»"\'–—/+-]+', '', s)

def static_en(page):
    t = open(page, encoding='utf-8').read()
    for sec in re.findall(r'<(?:section|div|article)[^>]*(?:lang-en|recipe-en)[^>]*>.*?</(?:section|div|article)>', t, re.S):
        if re.search(r'<h[23][^>]*>\s*Ingredients', sec):
            body = sec[re.search(r'<h[23][^>]*>\s*Ingredients', sec).start():]
            return [html.unescape(re.sub('<[^>]+>', '', x)).strip() for x in re.findall(r'<li[^>]*>(.*?)</li>', body.split('</ul>')[0], re.S)]
    return []

items, titles, missing = {}, {}, []
manual = json.load(open('tools/shop-en-manual.json', encoding='utf-8'))
for a, e in manual.items():
    items[key(a)] = e
for page, d in sorted(crawl.items()):
    if not page.startswith('recipes/') or not d.get('ar', {}).get('ing'):
        continue
    ar, en = d['ar']['ing'], d['en']['ing']
    if len(en) != len(ar):
        en = static_en(page)
    titles[d['ar']['h1'].strip()] = d['en']['h1'].strip()
    if all(a in manual for a in ar):
        continue
    if len(en) != len(ar):
        missing.append((page, len(ar), len(en)))
        continue
    titles[d['ar']['h1'].strip()] = d['en']['h1'].strip()
    for a, e in zip(ar, en):
        if not re.search('[\u0621-\u064A]', e):
            items.setdefault(key(a), e)
out = 'window.WT_SHOP_EN_DATA=%s;\n' % json.dumps({'items': items, 'titles': titles}, ensure_ascii=False, separators=(',', ':'))
out += r'''window.WT_SHOP_EN_KEY=function(s){return String(s||"").replace(/\([^)]*\)/g," ").replace(/[0-9٠-٩.,٫٬]+/g," ").replace(/(^|[^\u0621-\u064A])(?:جرامات|جرام|غ|جم|كيلو|كجم|مل)(?![\u0621-\u064A])/g,"$1 ").replace(/[\s:؛،()\[\]«»"'–—\/+-]+/g,"");};
window.WT_SHOP_EN=function(item){var e=window.WT_SHOP_EN_DATA.items[window.WT_SHOP_EN_KEY(item)];if(!e)return"";var a=String(item).match(/\d+(?:\.\d+)?/g),re=/\d[\d,]*(?:\.\d+)?(?=\s*g\b)/g,b=e.match(re);if(a&&a.length===1&&b&&b.length===1)e=e.replace(re,a[0]);return e;};
'''
open('assets/shop-en.js', 'w', encoding='utf-8').write(out)
print('items', len(items), 'recipes', len(titles), 'missing', missing)
