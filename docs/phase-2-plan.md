# Phase 2 plan — frontend shell + home page

Figma (copy `WaQXJFPv5TMq24nKUfUCZ8`, frame "מעודכן 19.11"):
- `Frame 49805` (node 314:8501) — home, no footer, search empty
- `Frame 49806` (node 314:9012) — home with footer, search filled ("רמת גן")
(The brief said "49850"; no such frame exists, assuming 49806, the complete one.)

## Scope
- Project scaffold: Next.js (App Router) + TypeScript + Tailwind v4, RTL (`<html lang="he" dir="rtl">`), ESLint/Prettier, Vitest + Playwright set up.
- Docker: Dockerfile (standalone) + `docker-compose.yml` (app only for now; Postgres/MinIO arrive with phase 3).
- Layout: dark header (site name right; links: החלטת ממשלה, מתודולוגיה, יצירת קשר), footer (text + logo strip).
- Home: hero (round emblem, logo strip, big title in Rubik Dirt, intro text, search input + "כלי מחקר השוואתי" button), light-blue "גרפים מסכמים" section with 8 cards, buttons "הורדת הגרפים" and "הורדת דו״ח המצוינות המלא".
- Charts/cards are static (not clickable yet). Search input is visual only (works in phase 3). Buttons have no action yet.
- Assets exported from Figma into `public/` (logos, emblem, 8 card icons) — no temporary Figma URLs left in code.
- Design tokens (colors, fonts, spacing) extracted from Figma into Tailwind theme.
- GA4 component wired to `NEXT_PUBLIC_GA_ID` (off when empty).
- Responsive: desktop first (1680 design), then tablet/mobile layout (needs mobile frames or my judgment).

## Out of scope
Data/DB, autocomplete, authority pages, explorer, real download files, other pages.

## Steps
1. Scaffold + Docker + tokens/fonts.
2. Download assets via Figma MCP, build header/footer/home.
3. Usability test (Playwright, keyboard + mobile viewport) and Figma reference test (screenshot at 1680 px vs Figma frame, diff report).
4. You test manually.

## Questions
1. Frame: OK to use 49806 (home + footer)?
2. Mobile: is there a mobile design, or may I decide (cards 2 per row, header collapses to a menu)?
3. Texts: the intro paragraph is lorem ipsum in Figma. Keep placeholder text for now?
4. Header links: placeholder `#` for now, or do you know the destinations?
5. Fonts: titles are Rubik Dirt (in `assets/fonts`). Body font looks like Rubik/Assistant — I'll read the exact font from Figma unless you know it.
