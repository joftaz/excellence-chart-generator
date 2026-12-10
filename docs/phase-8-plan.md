# Phase 8 plan — admin: yearly data and images

Status: plan only. Per `docs/roadmap.md` nothing is built before Yoni's answers to the questions below.

## Goal
Hasadna staff (not developers) update the site once a year, and fix a past year, without touching code:
choose a year → upload the data table → upload the summary graphs and other material → see a processing report → publish → see the site updated.

## Screens
1. **Years list** — each year with status (published / draft / empty), date and who uploaded. Button "year" to create 2026, 2027… or open an existing one to replace its files.
2. **Data upload (per year)** — drop the update tool's `פלט - טבלה לאתר` as xlsx (same structure as 2025; the parser in `lib/ingest/site-table.ts` already reads it by header). Then a **processing report** before anything is saved: rows read, new / changed / unpublished authorities, sanity checks (girls above total, totals vs previous year, missing counts), and a side-by-side of the numbers that change. Buttons: "publish" or "cancel".
3. **Graphs upload (per year)** — the 8 summary graphs (PNG; zip accepted), shown as previews in card order, plus the "download all graphs" zip generated from them.
4. **Other material** — a generic list of named files per year (full report PDF, methodology) with the link used by the site buttons.
5. **Settings** — authorities the explorer opens with (default: the three leading), publish toggle per authority ("פרסום רשות באתר"), landing-page button copy.
6. **Preview** — "view the site as of this year" before publishing (draft data is not public).

## Data and storage
- Postgres (Supabase): `authority_year` already holds one row per authority and year; add `year_release` (year, status draft/published, uploaded_by, uploaded_at, source file name, processing report as JSON) and `site_file` (year, kind, name, storage path).
- Draft: the upload is parsed into a staging table and only copied to `authority_year` on publish (one transaction, the previous values of that year are kept in `authority_year_history` so a mistake can be undone).
- Files: Supabase Storage bucket `releases/<year>/…` (public read). The site reads image URLs from `site_file` instead of `public/rankings`; `NEXT_PUBLIC_RANKING_IMAGES_BASE_URL` stays as the fallback for the current 8 images. Moving to Hasadna's S3 later only changes the storage adapter.
- After publish: `district_year` is rebuilt (`districts:build` logic moved into a function) and the cached pages are revalidated.

## Access
Supabase Auth with email magic link, allow-list of staff addresses (Hasadna + Sivan); route `/admin/*` and the upload APIs require a session. No public sign-up.

## Not in this phase
Editing single numbers by hand, CKAN/Redash export, the history-from-charts import (already loaded; see `docs/data-2014-2025.md`).

## Build order
1. Schema + staging + publish/undo (backend, tested with the 2025 file).
2. Login + years list + data upload + processing report.
3. Graphs and files upload, site reads them from storage.
4. Settings (explorer defaults, publish toggle, copy).
5. Usability test with a non-developer, then Yoni's manual test.

## Decisions (Yoni, 2026-12-10)
1. Login: one shared username and password for everyone (env `ADMIN_USER`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`; signed cookie, 7 days).
2. Every data upload goes through the report and an explicit publish.
3. An existing year can be updated; the latest publish of a year can be undone.
4. Graphs: any image format. Other files: any format. (Limit 4 MB per file until S3: the hosting caps request bodies at 4.5 MB.)
5. Everyone with the login can upload data and graphs (no roles). Data can arrive in parts: an upload only changes the authorities in the file.
6. Files in the database for now; the Hasadna S3 later (only `lib/admin/files.ts` changes).

## Built (first version)
`/admin` (years), `/admin/year/<year>` (data upload + report + publish/undo, 8 graph slots, other files), `/admin/settings` (explorer default authorities, publish toggle per authority). Public: `/api/rankings/<slug>` serves the newest uploaded graph or falls back to the shipped file; `/api/rankings/all-graphs.zip`; the full-report button links to the newest "full-report" file. Tables: `release`, `site_file`, `setting` (migration 0003).
