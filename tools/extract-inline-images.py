#!/usr/bin/env python3
"""Write recipes/images/<slug>.jpg from the inline hero photo when og:image points to a file that no incoming package provides."""
import base64, glob, io, os, re, sys
from PIL import Image
have = set(open(sys.argv[1]).read().split('\n'))
done, bad = 0, []
for p in sorted(glob.glob('recipes/*.html')):
    t = open(p, encoding='utf-8').read()
    m = re.search(r'property="og:image" content="https://wasfawtakka\.github\.io/(recipes/images/[^"?]+\.jpg)', t)
    if not m or m.group(1) in have:
        continue
    d = re.findall(r'<img[^>]+src="data:image/jpeg;base64,([^"]+)"', t)
    if len(d) != 1:
        bad.append((p, len(d))); continue
    try:
        raw = base64.b64decode(d[0])
        Image.open(io.BytesIO(raw)).load()
    except Exception as e:
        bad.append((p, 'corrupt: %s' % str(e)[:40])); continue
    open(m.group(1), 'wb').write(raw); done += 1
print('written', done, 'not handled', bad)
