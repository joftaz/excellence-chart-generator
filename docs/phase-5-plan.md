# Phase 5 plan — static ranking images + image hosting

Written after the first build (the plan → questions → review steps were skipped; see PR #1) and corrected with Yoni's answers.

Figma: the summary-graph viewer (dark overlay, white graph, prev/next, סגירה, שמירת גרף, n/N counter).
Source images: Drive folder "מסכמות" (designer's 3x PNGs, ~5586×3592).

## Scope
- **Hosting:** the 8 PNGs live in `public/rankings/<slug>.png` + generated 2400px WebP previews (`npm run rankings:previews`). `NEXT_PUBLIC_RANKING_IMAGES_BASE_URL` moves them to S3/CDN (Hasadna) without code changes; the admin upload (phase 8) will write to the same place.
- **Viewer:** each of the 8 summary cards (home + authority page) opens a carousel over exactly those 8 graphs, in card order. Native `<dialog>` (focus trap, Esc), RTL arrows (left = next), save = download of the full-res PNG, counter n/8.
- `ממוצע מחוזות` (district averages) is **not** used — only the 8 graphs that have cards.

## Decisions (Yoni)
- Only the 8 card graphs; no ninth image.

## Out of scope
"הורדת הגרפים" (download all), a `/rankings` route, admin upload (phase 8), alt text beyond the graph title.

## Tests
Unit: every image has PNG + WebP and maps 1:1 to the cards. Browser (headless Chromium): open from a card, arrows (RTL), wrap-around, download filename, Esc, visual compare with Figma at 1680 px. Manual test by Yoni.
