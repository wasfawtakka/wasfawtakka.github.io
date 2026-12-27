#!/usr/bin/env python3
"""sitemap.xml with official URLs only: every indexable page, once. home-new is the future home page, so it is listed as "/"."""
import glob, re
BASE = 'https://wasfawtakka.github.io/'
old = open('sitemap.xml', encoding='utf-8').read()
mod = {u.replace('wasfa-takka-preview/', ''): d for u, d in re.findall(r'<loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>', old)}
urls = [BASE]
for f in sorted(glob.glob('*.html')) + sorted(glob.glob('recipes/*.html')):
    if f in ('index.html', 'home-new.html', '404.html') or f.startswith('google'):
        continue
    t = open(f, encoding='utf-8').read()
    if re.search(r'name="robots" content="[^"]*noindex', t) or 'http-equiv="refresh"' in t:
        continue
    urls.append(BASE + (f[:-10] if f.endswith('index.html') else f))
body = ''.join('  <url><loc>%s</loc><lastmod>%s</lastmod></url>\n' % (u, mod.get(u, '2026-12-27')) for u in urls)
open('sitemap.xml', 'w', encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n%s</urlset>\n' % body)
print(len(urls), 'urls;', sum(u.startswith(BASE + 'recipes/') and not u.endswith('/') and u[-len('kitchens.html'):] != 'kitchens.html' for u in urls), 'recipes')
