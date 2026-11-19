# Brief — Excellence Chart Generator

Generate the per-authority pages of "דו״ח המצוינות של ישראל — מדד בגרות הייטק" (Cities of Excellence / Tel Aviv University) automatically, for the **2026 report**, keeping the existing visual style exactly.

## The page (one per local authority, ~230)

Reference: `reference/template/hof-hasharon-2024.ai` (and `.svg` export), pages 15–70 of `reference/report-2024/hitech-index-2024.pdf`.

| Element | Data |
| --- | --- |
| Authority name (Rubik Dirt, textured) | `שם רשות מקומית` |
| Year tag pill (`שנת תשפ״ד`) | report year (Hebrew) |
| Subtitle `שיעור הזכאים.ות … 2014-2024` | year range |
| Line chart, 11 years, 0–45% axis: math 5 (gold `#c6943c`) and tech (teal) | per-authority history + current year |
| Start / end value labels | first and last values of each series |
| `ממוצע ארצי לשנת YYYY` column | national averages (math, tech) |
| `מספר זכאים.ות` column | math count, tech count |
| `שיעור התלמידות` column | % girls math, % girls tech |
| Potential box (`פוטנציאל התלמידים לבגרות הייטק, YYYY`): 3 rows — no physics/CS, no 5u math, no 5u English; total, girls, bar | 5-5-0 / 5-5-4 / no-English columns |
| Socio-economic cluster number + 10-step bar with marker | `אשכול למ״ס נוכחי` |
| Footer logos, footnote | static |

## Inputs we have

- `data/2024/authorities-2024.csv` — per-authority 2024 values (same as Google Sheet "דוח מצוינות תשפד - 25.11.25", tab `נתוני הרשויות 2024`). Matches the 2024 PDF exactly (e.g. Hof HaSharon 19.7% / 13.4%, 53 / 36, 45.3% / 38.9%).
  Known dirty values: `#N/A` (אפרת, הר חברון, מגילות ים המלח, קרני שומרון), `#DIV/0!` (zero eligible), empty cells (חבל אילות).
  Column `יעד רצוי 2028` is empty.
- `data/2024/national-averages.csv` — national rates 2014–2024 from tab `מבט ארצי`.
  Note: printed report shows math 2024 = 16.0% while the sheet computes 16.16%; the sheet's CS 2024 value (2.80%) is wrong, recomputed as 8.63%.
- Google Sheet reference: https://docs.google.com/spreadsheets/d/1CVbazApw8MlOH4eDQd_a83FuEW_ZCioS-sMW5rJaQyY — pivots from a raw multi-year dataset (column `מחזור סיום`, `סמל רשות מקומית`). Also contains a 2028 econometric forecast column (`אחוז בגרות הייטק - תשפח`).

## Gaps

- ~~Per-authority history~~ **Resolved:** it is in the Drive workbook, tab `2014 - 2024` (the most important tab; one row per authority × year, 2,478 rows, 233 authorities, 51 columns). The 2015–2025 file will arrive in the exact same format.
- **2025 data** for the next report: same format as that tab.
- Exact year window for 2026 report: likely 2015–2025, Hebrew tag `שנת תשפ״ה`.

## Previous attempt (`reference/poc-2025/`)

Patches the Illustrator SVG for one authority by re-transforming hand-drawn line segments. Problems: no CSV input, hard-coded values and national averages, fake 2025 point, broken Hebrew in the potential box and subtitle, empty count/girls columns, requires Inkscape for PNG. Useful parts: embedding fonts, the value→y mapping (`y0=446`, `y45=149.1` in the 842×530 viewBox), reuse of the rough brush artwork.
