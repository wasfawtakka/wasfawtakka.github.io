# Recipe-page SEO audit — 22 December 2026

Scope: source-level audit of all 33 recipe HTML pages in `recipes/` on development branch `design/phase-1-home-refresh`. Read-only inspection; no recipe page was modified, and `main` / the live site were not touched.

## Coverage and baseline

- 33 recipe HTML pages reviewed (excluding `recipes/index.html`).
- All 33 have a page title and meta description.
- All 33 canonical URLs match their expected public recipe URL.
- All 33 expose an Open Graph image.
- All 33 contain one Recipe JSON-LD node in the source.
- The Arabic meta descriptions reviewed are distinct; no exact duplicate was identified in the collected set.
- Meta-description lengths observed range from 82 to 167 characters. Length alone is not a quality or ranking guarantee.
- Earlier Recipe structured-data audit found six pages without `recipeYield`: asian-beef-noodles, chicken-quesadilla, kofta-skewer, lentil-soup, moroccan-pastilla, smash-burger. `recipeYield` is optional; do not invent servings.

## Findings to address

### 1. Future publication date in recipe structured data — checked against schedule

- File: `recipes/chicken-maqluba.html`
- `datePublished`: `2026-12-23`
- The recipe page badge and the homepage recipe card both declare the same scheduled publication timestamp: `2026-12-23T12:00:00+03:00`.
- This is therefore consistent with the site's explicit publishing schedule, not an unexplained accidental future date. Keep it unchanged until the scheduled release; after publication, verify the date reflects the actual first-publication date.

### 2. Quantity-led title is not a natural search title

- File: `recipes/spinach-pasta.html`
- Current title: `طريقة عمل 300 جرام مكرونة جافة بصوص السبانخ | وصفة وتكة`
- The recipe name in structured data also starts with the quantity.
- Better editorial direction: lead with the dish name and main differentiator, e.g. `طريقة عمل مكرونة بصوص السبانخ الكريمي بالدجاج | وصفة وتكة`. Confirm the visible recipe heading and intended dish naming before applying.

### 3. Matazeez social description differs from the page meta description

- File: `recipes/matazeez-najdi.html`
- Meta description: `طريقة عمل المطازيز النجدية باللحم والخضار: أقراص عجين القمح تُطهى في مرق غني بالطماطم والخضار، بمقادير بالجرام وخطوات واضحة.`
- Open Graph description: `أقراص عجين قمح في مرق لحم غني بالطماطم والخضار، بمقادير بالغرام. وقت الطهي الكلي 90–105 دقائق تقديرًا.`
- This is not a canonical/structured-data failure, but the social snippet differs from the search snippet. Align the wording if a single consistent description is desired; preserve the accurate cooking-time qualifier.

## Concise descriptions — improved in follow-up on 22 December 2026

The four descriptions flagged as editorial opportunities were rewritten with recipe-specific details, then aligned across meta description, Open Graph description, and Recipe JSON-LD:
- `recipes/crispy-chicken-burger.html` — 121 characters.
- `recipes/smash-burger.html` — 121 characters.
- `recipes/asian-beef-noodles.html` — 124 characters.
- `recipes/buffalo-wings.html` — 109 characters.

The revisions describe ingredients and techniques already present in each recipe; they were not padded to meet a character target.

## Good patterns observed

- Titles generally lead with the dish or the phrase `طريقة عمل`, then the key dish qualifier.
- Recipe-specific Open Graph images are present throughout the 33-page set.
- Canonical paths match the corresponding recipe filenames.
- Recipe JSON-LD is present once per page; six missing `recipeYield` values remain optional rather than fabricated data.

## Verification boundary

This was a repository markup audit, not a live-browser, Google Search Console, Rich Results Test, social-card preview, or indexing test. It does not prove current search visibility, click-through rate, or ranking. No files were changed beyond adding this report.


## Coverage update — 22 December 2026 (two additional recipe pages)

The development branch now contains 35 recipe HTML pages (excluding `recipes/index.html`), rather than the 33-page baseline audited above. The two additional pages were individually re-read:

| Page | Title / metadata | Canonical | Recipe JSON-LD | Social image |
|---|---|---|---:|---|
| `recipes/grilled-chicken-garlic-lemon.html` | Dish-led title and specific description | Matches public recipe URL | 1 node | Recipe-specific `assets/grilled-chicken.jpg` |
| `recipes/crispy-chicken-broast.html` | Dish-led title and specific description | Matches public recipe URL | 1 node | Recipe-specific `assets/broast-chicken.jpg` |

Both pages therefore pass this limited source-level presence check for title, meta description, canonical, one Recipe node, and Open Graph image. The previous 33-page audit results remain the historical baseline; this update does not claim a fresh exhaustive re-audit of all 35 pages.

The new pages are linked from the chicken category, and the grilled-chicken page is also linked from the grills category; the recipe index ItemList now contains 35 entries. Browser rendering, Rich Results Test, social-card preview, live indexing, and search performance remain unverified here.

No `main` or production files were changed.
