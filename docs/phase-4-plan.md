# Phase 4 plan — explorer (the research comparison tool)

Status: questions answered, ready to build.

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
- **Districts:** create a dedicated `district_year` table (district × year, raw counts, same shape as `authority_year`) that the district view will read. **For now the table is filled by `npm run districts:build`, which sums the authorities' raw counts** (sum counts, then compute the rate in code; never average rates), because the workbook tab "מחוזות גיאוגרפיים" is partial: no girls count of learners, no separate physics 5 / CS 5. When the 2025 data arrives it is replaced by the real figures (follow-up issue #7).
- CSV download of the lines on screen.
- Keyboard-accessible picker (combobox with search), hidden data table for screen readers as on the authority page.

## Decisions (Yoni)
1. Compare **up to 3 authorities** at once.
2. **One subject** at a time.
3. District names as Hila wrote them. One district does not exist yet and will only appear in the 2025 table: **מחוז התיישבותי** (already in the Figma).
4. Years shown: **2014–2024**.
5. District figures: create the DB table, but compute from the authorities for now (the Excel is partial); switch to the table with the 2025 data.
6. Download: CSV, one row per place x year (default accepted).

## Out of scope
Embeds (iframe), Redash/CKAN, admin upload (phase 8), the ranking images (phase 5).

## Tests
Unit: district aggregation (sum then rate, missing years), URL state round-trip, CSV rows. Browser: pick and remove authorities, tab switch, comparison view, keyboard, 1680 px and 390 px, measured comparison with Figma. Manual test by Yoni.

## Added after Yoni's answer (district table)
7. The district tab can only offer subjects that the district table has: **math 5** and **בגרות טק**. Physics and CS need extra columns in the table. **Recommended: ship the district tab with math + tech now and ask the client/Hila for the fuller table.**
8. The gender view in the district tab needs girls' learners (and boys = total − girls). **Recommended: ask for a "learners – girls" column; until then the district tab shows "כלל הזכאים" only and the comparison view is hidden for districts.**
