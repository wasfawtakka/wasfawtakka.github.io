# Category SEO audit — 22 December 2026

Scope: read-only inspection of the development branch `design/phase-1-home-refresh`. No production files or `main` branch were changed.

## Pages reviewed

| Page | Title | Meta description length | Canonical | Social image | Result |
|---|---|---:|---|---|---|
| `recipes/index.html` | كل الوصفات المكتوبة بالمقادير \| وصفة وتكة | 130 chars | Correct | Missing | Text metadata is present; do not add an arbitrary recipe image. |
| `saudi.html` | أكلات سعودية \| وصفة وتكة | 136 chars | Correct | Present (saleeg-taifi.jpg) | Good category-specific metadata. |
| `chicken.html` | وصفات دجاج \| وصفة وتكة | 156 chars | Correct | Present (saleeg-taifi.jpg) | The Recipe ItemList contains 12 entries, matching the stated count. |
| `grills.html` | المشويات \| وصفة وتكة | 122 chars | Correct | Present (shish-tawook.jpg) | Good category-specific metadata. |

## Structured-data cross-check

- Chicken category: 12 ItemList entries.
- Saudi category: 5 ItemList entries.
- Grills category: 4 ItemList entries.
- Each reviewed category exposes one ItemList JSON-LD block.
- The chicken category's twelfth entry is spinach pasta with chicken, so it is not an unrelated vegetarian pasta item.

## Findings and next actions

1. The three category pages have distinct titles and descriptions, valid canonical URLs, and matching Open Graph/Twitter descriptions.
2. The chicken page's count of 12 is supported by its ItemList; no count correction is needed.
3. `recipes/index.html` has title, description, canonical, Open Graph title/description/URL, and Twitter title/description. It currently uses `twitter:card=summary` and has no `og:image` or `twitter:image`.
4. Do not fill the missing social image with a random recipe photo. Add a shared image only after a suitable branded/landscape asset is approved or created.
5. No HTML changes were necessary in this audit. This report is documentation only; it does not claim browser rendering, social-card preview validation, or Google indexing.

## Verification boundary

The checks above are source/markup checks on the development branch. They do not establish how Google currently indexes the pages or how each social platform renders its preview.


## Follow-up review — 22 December 2026

A deeper card-to-ItemList comparison on `chicken.html` confirmed 12 visible cards and 12 ItemList entries, but two cards are not currently useful recipe landing pages:

- `الدجاج المشوي` links to the Instagram profile rather than a dedicated recipe page; its ItemList URL points to the homepage recipe anchor.
- `دجاج البروست المقرمش` has no clickable destination; its ItemList URL also points to the homepage recipe anchor.

This is a content/navigation gap, not a broken internal URL. Do not invent recipe pages or replace these cards with unrelated recipes. Resolve only after the owner approves and verifies dedicated recipe content or chooses an accurate video destination. Until then, keep the 12-card count as a count of displayed entries, not 12 independently accessible recipe pages.

The Saudi and grills category pages were rechecked at markup level: their ItemList entries map to dedicated recipe pages, and their page-specific metadata remains coherent. The chicken category therefore has the clearest remaining category-level discovery opportunity.

No production files or `main` branch were changed. This follow-up is documentation only.


## Preview verification

- Preview workflow `50924739785` completed with `success` for head commit `8aca33bac70945c567368847467080e45849a3c6`.
- Build, deployment, and build-status reporting jobs all completed successfully.
- This confirms the preview deployment pipeline, not visual browser rendering or Google indexing.
- Follow-up inspection of the grill recipe pages confirmed contextual links among related grill recipes already exist; no duplicate links were added.


## Follow-up growth audit — 2026-12-22

### Chicken category: current branch recheck

Re-read `chicken.html` on `design/phase-1-home-refresh` and parsed the visible cards and JSON-LD:

- 12 visible cards and 12 `ItemList` entries remain aligned by count.
- 10 cards link to dedicated recipe pages.
- `الدجاج المشوي` currently links only to the Instagram profile; its JSON-LD URL points to the homepage recipe anchor.
- `دجاج البروست المقرمش` is explicitly marked "قريباً", has no clickable destination, and its JSON-LD URL points to the homepage recipe anchor.
- These are editorial/content gaps, not broken links to existing recipe pages. Do not redirect either card to an unrelated recipe or invent a recipe destination.
- Recommended resolution when content is approved: publish a genuine grilled-chicken recipe page and a genuine broast recipe page (with tested ingredients, method, timings, and original/approved images), then point the cards and ItemList entries to those canonical recipe URLs. Until then, keep the cards clearly marked as social/coming-soon and avoid presenting homepage anchors as recipe destinations in structured data.

### Recipe index social preview

- `recipes/index.html` still has no `og:image` or `twitter:image`.
- The current `assets/` directory contains recipe-specific food images and CSS/JS assets, but no clearly identifiable brand-wide landscape image suitable for a general recipe-index social preview.
- Do not select an unrelated recipe image as a generic brand image. A dedicated approved brand/recipe-index landscape asset is needed before adding these tags.

### Internal linking standard

Google's current link guidance says links should be real crawlable `<a href>` elements with descriptive anchor text, and that pages worth indexing should be reachable from at least one other page. The existing cross-links among Saudi recipes and grilling recipes were already verified in earlier checks; avoid adding repetitive links without contextual value.

Reference: Google Search Central, [Link best practices](https://developers.google.com/search/docs/crawling-indexing/links-crawlable).

### Measurement limitation

No live GA4 or Search Console report was available during this review. Do not infer traffic, query volume, impressions, or ranking changes from these technical checks. Once analytics access is connected, prioritize actual search queries, impressions, clicks, CTR, and landing-page engagement.


### Additional category pages recheck — 2026-12-22

Markup-level comparison of visible recipe cards against the single JSON-LD `ItemList` on three more category pages:

| Page | Visible cards | ItemList entries | Card destinations |
|---|---:|---:|---|
| `quick-dinner.html` | 7 | 7 | All 7 point to dedicated recipe pages |
| `budget-recipes.html` | 5 | 5 | All 5 point to dedicated recipe pages |
| `winter-soups.html` | 4 | 4 | All 4 point to dedicated recipe pages |

No card-to-ItemList count mismatch or missing recipe destination was found on these three pages. `recipes/index.html` has one ItemList with 33 entries; its separate social-preview image gap is documented above.

This was a source-markup audit only. It does not establish browser rendering, mobile layout, Google indexing, or search performance.


## Current-state correction — 22 December 2026 (after chicken recipe pages)

The earlier follow-up sections above are historical snapshots and are superseded for the two chicken cards by the verified development-branch state below:

- `chicken.html` now links the grilled-chicken card to `recipes/grilled-chicken-garlic-lemon.html` and the crispy-broast card to `recipes/crispy-chicken-broast.html`. Both links are real recipe destinations; the former Instagram/"coming soon" gap is resolved in source.
- `chicken.html` currently exposes 12 Recipe ItemList entries. Its card/link markup includes both new dedicated destinations.
- `grills.html` currently exposes 5 Recipe ItemList entries, including `recipes/grilled-chicken-garlic-lemon.html`.
- `recipes/index.html` currently exposes 35 Recipe ItemList entries (up from the historical 33-entry snapshot), including both new chicken pages.
- Both new pages were re-read directly: each has a distinct page title, canonical URL on the public site domain, meta description, one Recipe JSON-LD node, and a recipe-specific Open Graph image.

This is a source-markup verification on `design/phase-1-home-refresh`; it does not establish mobile rendering, social-card rendering, Google indexing, ranking, or traffic. The historical findings above are retained to preserve the audit trail, but the chicken-card destination issue is no longer current.

No `main` or production files were changed.
