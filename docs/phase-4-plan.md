# Phase 4 plan — explorer (the research comparison tool)

Status: plan + questions, **not started**. Waiting for Yoni's answers.

Figma: the research-tool screens Hila exported on 22.11 (two tabs, filter selects, authority picker with search, comparison view). Not yet read from Figma itself (MCP limits); built from PNG exports. Ask for SVG of the small components if exact sizes matter.

## What the screens show
- Title "בואו לחקור את המצוינות בישראל", short explainer line, **הורדת נתונים** button.
- Two tabs: **מחוז חינוכי** / **רשות מקומית**.
- Filters: subject (בגרות הייטק, מתמטיקה 5 יח״ל, פיזיקה 5 יח״ל, מדמ״ח 5 יח״ל), gender view (כלל הזכאים, תלמידות בלבד, תלמידים בלבד, גרף השוואתי).
- **Local authority tab:** pick authorities to compare from a searchable list (each gets a colour dot). Line chart, one line per authority.
- **District tab:** one line per district; a checkbox legend turns districts on and off. The comparison view (girls vs boys) allows several districts.
- Same chart as the authority page (brush lines, year header, last year highlighted, value chips).

## Proposed scope
- Route `/explorer` (tab and filters in the URL so a view can be shared and the download matches what is on screen).
- Reuse `components/authority/LineChart.tsx`, generalised from "one authority × subjects" to "N lines" (authority or district × subject × gender).
- District figures: sum the raw counts of the district's authorities, then compute the rate (never average rates). Uses the `district` column already in the DB.
- CSV download of the lines on screen.
- Keyboard-accessible picker (combobox with search), hidden data table for screen readers as on the authority page.

## Questions for Yoni (recommended default first)
1. How many authorities can be compared at once? **Recommended: up to 5** (colours exist for 5; the design shows 3 slots).
2. Subject filter: one subject at a time? **Recommended: yes** (the authority page already shows all subjects together; the explorer compares places).
3. Which districts exist in the data and what are they called? **Recommended: take them as they are in the Education Ministry file** and check the list with Hila.
4. District comparison with the gender view: several districts and several subjects at once would be 4×N lines. **Recommended: comparison view allows several districts but a single subject.**
5. The design shows 2015–2025 but the data ends in 2024. **Recommended: show the years we have, highlight the last one** (2025 appears when the file is loaded).
6. Download: **Recommended: CSV with one row per place × year, same columns as the authority CSV.**

## Out of scope
Embeds (iframe), Redash/CKAN, admin upload (phase 8), the ranking images (phase 5).

## Tests
Unit: district aggregation (sum then rate, missing years), URL state round-trip, CSV rows. Browser: pick and remove authorities, tab switch, comparison view, keyboard, 1680 px and 390 px, measured comparison with Figma. Manual test by Yoni.
