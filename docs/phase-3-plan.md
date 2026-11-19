# Phase 3 plan — authority page + search

Figma: `Frame 49810` (node 314:13384, 1680×3239) in file copy `WaQXJFPv5TMq24nKUfUCZ8`.

## What the frame contains (top to bottom)
1. Top bar: emblem, **search combobox** ("חיפוש רשות מקומית"), "כלי מחקר השוואתי" button, partner logos (left).
2. Authority name (Rubik Dirt, "רמת גן"), "הורדת נתונים" button, subtitle with year range.
3. **Line chart** (hover + checkboxes): legend/filters — subjects מתמטיקה (gold), הייטק (teal), פיזיקה (green), מדעי המחשב (pink) and gender filters תלמידים / תלמידות. 11 year columns with banded background, last year highlighted, dashed grid 0–40%, ring markers, hover tooltip (year + value chips per series). Bottom right: **socio-economic cluster** (10-step red→green bar with marker + number).
4. Pink section "שיעור תלמידות ומספר זכאיות": 4 rows (subject): count bar + number, pie + %.
5. "פוטנציאל, מה זה בכלל?" + text + 3 potential rows (ללא פיזיקה/מדמ״ח, ללא 5 יח״ל מתמטיקה, ללא 5 יח״ל אנגלית), each total + girls with bar.
6. Blue summary-cards section (4 cards here) + footer (already built in phase 2).

## Scope
**A. Data layer (first backend work)**
- Postgres via `docker-compose` (dev); Drizzle schema + SQL migrations: `authority` (code, name, district, sector, sub-sector, size, population, cluster) and `authority_year` (authority, year, raw counts incl. girls variants).
- `scripts/ingest`: read tab `2014 - 2024` of the xlsx (same format for later years), normalise (trim names, codes, `03`→3, `#DIV/0!`/`#N/A`/empty → null), validate, print a report of rejected rows, upsert. Re-runnable.
- `lib/data/metrics.ts` (pure, unit-tested): rates from counts (all computed in code), boys = total − girls, national + district + sector aggregates (reused by the explorer in phase 4).
- Cross-check: Hof HaSharon 2024 = 19.7% math / 13.4% tech; national figures vs. the `מבט ארצי` numbers.
- Search index: list of authorities for the combobox.

**B. Search + page**
- Accessible combobox (ARIA 1.2) with Hebrew-aware autocomplete (ignores quote/geresh variants, trailing spaces); selecting navigates to the authority page. Also wired into the home page search from phase 2.
- Route `/authority/[code]` (static generation of all ~233 pages at build; a bare `/authority` shows the search).
- Sections 2, 4, 5, 6 built to Figma with real data.

**C. Chart (custom SVG + d3 scale/shape, no chart library)**
- Series per subject, ring markers with the hand-drawn look, gaps for missing years, hover/keyboard tooltip, checkboxes toggling series, last-year highlight, responsive (mobile: smaller chart, legend wraps, tooltip on tap).
- Data-table fallback below the chart for screen readers (visually hidden — design stays untouched).

## Out of scope
Explorer (phase 4), ranking images (5), other pages (6), admin upload (8), real download of the full report.

## Steps
1. Postgres + schema + ingest + metrics + tests (A).
2. Combobox + route + static sections (B).
3. Chart (C).
4. Usability test (keyboard, mobile viewport, screen-reader smoke test), Figma reference test at 1680 px, manual test by Yoni.

## Defaults I'll assume (change if wrong)
- URL `/authority/{code}` (stable official code; name shown in title).
- Chart years: latest 11 years available → 2014–2024 now, 2015–2025 when the new file arrives (design shows 2015–2025).
- Series: מתמטיקה = Math 5 units rate; הייטק = Eng 5 + Math 5 + Physics/CS 5; פיזיקה, מדעי המחשב = their own 5-unit rates; all as % of 12th-grade students.
- Gender filters: תלמידים = boys, תלמידות = girls; both checked = total? (see question 2).
- Pink section: bar + number = number of eligible girls; pie + % = girls' share of that subject's eligible students.
- Potential rows: total/girls for 5-5-0, 5-5-4 (math 4), and the English-4 group.
- Missing year or `#DIV/0!` → gap in the line, "אין נתונים" in the tooltip; authorities that appear later start later.
- "הורדת נתונים" → CSV of this authority's yearly data (all columns, Hebrew headers).
- Raw xlsx is not committed (5 MB, source data): ingest reads it from a path argument.
- Dev DB = local Docker Postgres; no staging deploy until you want a shareable URL.
