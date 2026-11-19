# Architecture (draft v1, phase 1)

Product: public website "מדד בגרות הייטק" (bagrut-tech.org.il) for הסדנא לידע ציבורי / ערים מצויינות. Hebrew, RTL, desktop-first, mobile-friendly, WCAG 2.2 AA. Built first on a personal account, then moved to the Sadna's infra — so **nothing may depend on a vendor-specific feature that cannot be self-hosted**.

Sources: `docs/brief.md`, Sadna spec doc (Google Doc "מדד בגרות ההייטק - איפיון"), Figma copy `WaQXJFPv5TMq24nKUfUCZ8` (frame "מעודכן 19.11").

## Findings from the data

Workbook `דוח מצוינות - 2024 - מעובד …xlsx`:

- **Tab `2014 - 2024`** — the source of truth. Long format, one row per authority × year (2,478 rows, 233 distinct authority codes; 217 authorities in 2014 → 230 in 2024). 51 columns: identity (year, district, code, name, sector, sub-sector, size, population, CBS cluster), then raw counts and rates, each with a "girls" variant: eligible, excellent, English5, Math5, Physics5, CS5, "tech" (Eng5+Math5+Phys/CS5), 5-5-0, 5-5-4 (two variants). The next year (2015–2025) will arrive in the same format.
- **Tab `מחוזות גיאוגרפיים`** — an Excel **pivot table** (7 rows per year: national + 6 districts; sums of counts + computed rates). Pivots are fragile to parse and every number in it is derivable from the authority tab → **compute regional/national aggregates in code**, use this tab only as a cross-check.
- Quirks to normalise on import: trailing spaces in names/districts, codes as `0004721` / `4721.0`, cluster as `03` / `3.0`, `#DIV/0!` / `#N/A` / empty cells, rates stored as fractions (0.197) vs percentages elsewhere, authorities that appear/merge across years.
- Verified: Hof HaSharon 2024 = math 19.7%, tech 13.4% (matches printed 2024 report).

**Rule: the Figma design always wins over accessibility (WCAG AA).** Build to AA wherever it doesn't change the design; where it would, keep the design and log the deviation in `docs/a11y-exceptions.md` for the client's accessibility officer (as in the Sadna spec).

## Deployment target: Hasadna (Docker + Kubernetes)

Final home is a Docker/Kubernetes setup run by Hasadna, who get the code and access. So, from day one:
- Dockerfile (Next.js `output: standalone`) + `docker-compose.yml` for local dev (app, Postgres, MinIO as S3-compatible storage).
- Stateless app; all config via environment variables (DB URL, S3 endpoint/keys, GA ID, admin secrets); logs to stdout; `/healthz` endpoint.
- DB migrations run as a separate step/job, not at app start.
- Only portable services: plain Postgres and the S3 API. **No** Vercel/Supabase-specific features (Supabase Auth/RLS/Storage SDK, Vercel Blob/KV, edge functions, on-demand ISR cache). Admin auth is our own.
- Hasadna provides: **S3** for images and a **standard Postgres container** created on their infra (connection via env vars). Our compose file only needs Postgres + MinIO for local dev.
- Vercel + Supabase are only the interim staging on the personal account.
- We deliver the image + env var list + README; Kubernetes manifests/Helm follow Hasadna's conventions (to be agreed with them).

## Proposed stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | **Next.js (App Router) + TypeScript**, React | One codebase for site + admin + API; static generation of ~230 authority pages (fast, SEO, accessible); mature RTL/i18n |
| Styling | **Tailwind CSS v4** + design tokens from Figma, CSS logical properties for RTL | Figma MCP emits Tailwind-style code; tokens keep Figma ↔ code in sync |
| Charts | **Custom SVG in React with d3-scale/d3-shape** (no chart library) | Exact Figma look, hover + checkbox selection, full keyboard/screen-reader control (AA), small bundle; no library RTL/a11y fights |
| Autocomplete | ARIA combobox (React Aria or Radix) | Accessible search for "חיפוש רשות מקומית" |
| DB | **PostgreSQL** (Supabase on personal account) | Plain Postgres → portable to any host the Sadna chooses |
| Data access | Drizzle ORM + SQL migrations in repo | Typed, no lock-in |
| Images | Object storage (Supabase Storage for now, S3-compatible API) + CDN | Designer-supplied ranking images; admin upload in phase 8 |
| Hosting | **Vercel** (personal) for the app; Dockerfile kept working for self-host | Fast to start; Docker escape hatch for the Sadna |
| Analytics | GA4 via `gtag`, loaded after consent, measurement ID from env var | Sadna's GA account plugged in later by changing one variable |
| Tests | Vitest (unit), Playwright (e2e + screenshot vs Figma), axe-core + Lighthouse (a11y) | Maps to the "usability + Figma reference test" step of each phase |

### Data flow

```
xlsx (tab "2014 - 2024")
  → ingest script (scripts/ingest): read, normalise, validate, report bad rows
  → Postgres: authorities, authority_year (long, raw counts only)
  → derive in code: rates, tech %, girls %, regional + national aggregates, potential box
  → build/ISR: JSON per authority + region + national → static pages + chart data
```

Raw counts only are stored; every rate is computed in code (Sadna spec: "any calculated field is computed in code"). Phase 8 wraps the same ingest in an authenticated admin upload (dry-run report → confirm → publish a new "data version", keep the previous one for rollback).

### Explorer comparison groups (decided)

Local authorities, the 6 districts, and Arab / Jewish sector (+ national as the reference line). All aggregates are computed in code from authority rows: districts by `מחוז גיאוגרפי`, sector by `מגזר` (2024: 145 Jewish + 7 Haredi-subsector + 1 blank-subsector = 153 `יהודי`, 77 `ערבי` incl. Druze/Bedouin/Christian sub-sectors). The sector tab/pivot in the workbook is only a cross-check. Aggregation model is generic (group key → sums → rates) so more groups can be added later.

### Pages and routes (RTL)

`/` home · `/rankings` (+ sub-screens; designer images) · `/authority/[code]` + `/authority` search · `/explore` (compare authorities/regions; selection in URL query so views are shareable) · `/about`, `/accessibility`, … · `/admin` (phase 8).

### Repo layout

```
app/            Next.js routes
components/     UI + charts (LineChart, Legend, Combobox …)
lib/data/       schema, queries, metrics (pure functions, unit-tested)
scripts/ingest/ xlsx → DB
db/migrations/
tests/          vitest + playwright
reference/      (existing) 2024 template, PoC — static reference only
```

## Out of scope / later (per Sadna doc)
Redash/CKAN integration, MCP, embeddable iframe charts (could-have), home-page "campaign" content block (1–2×/year), comparison with שקיפות בחינוך where figures differ (needs the field mapping sheet).

## Phases (each: plan → questions → review → development + usability + Figma reference test → manual test by Yoni)
1. Architecture + stack (this doc)
2. Frontend shell: header, footer, home page with static charts (frame 49850)
3. חיפוש רשות מקומית page with autocomplete + scroll (frame 49810)
4. Explorer (frames 49807, 49808)
5. Static ranking images + image hosting
6. Additional pages
7. Accessibility scan
8. Admin: images + yearly data upload
