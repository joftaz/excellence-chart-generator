# Dev guide

## Commands
| What | Command |
| --- | --- |
| Checks | `npm run lint && npm run typecheck && npm test` |
| Local production run | `export DATABASE_URL=postgres://app:app@localhost:5432/excellence && npm run build && npx next start -p 3100` |
| Local Postgres | `docker compose up -d db` then `npm run db:migrate` |
| Import data | `npm run ingest -- <workbook.xlsx>` (tab `2014 - 2024`), then `npm run ingest:english-2024` |
| District table | `npm run districts:build` after every ingest (sums the authorities into `district_year`; replaced by the ministry's district figures with the 2025 data, issue #7) |
| Full stack in Docker | `docker compose up -d --build web` → http://localhost:3000 |
| Regenerate chart brush | `python3 scripts/brush/extract.py` (needs `pip install lxml svgelements` in a venv) |

Notes: the shell has no `docker` group yet, so run `sg docker -c "docker compose …"`. Stop a stale server with `ps -eo pid,args | grep next-server`, then `kill <pid>`; do **not** `pkill -f next` (it kills your own shell). After `npm run build`, restart `next start`, otherwise it serves the old build. `next start` prints a warning because of `output: standalone`; it still works.

## Data
- Source: Ministry workbook "דוח מצוינות - 2024 - מעובד …xlsx" on the shared Drive (id `1ZwMWKXwSRbg_fOE4uupovMzqwR1wjpZp`), tab `2014 - 2024` (one row per authority and year). Download it with the Drive connector (`download_file_content`); never commit it.
- Everything derived (rates, boys = total − girls, aggregates) is computed in `lib/data/metrics.ts`; the DB holds raw counts only.
- The workbook leaves the English-4 potential empty for 2024; it is filled from `data/2024/authorities-2024.csv` by `ingest:english-2024`.
- Hosted DB: Supabase project in `eu-west-1`, Vercel project `excellence-chart-generator` (team "Yoni Halperin's projects"), functions in `dub1`. See `docs/deploy.md`.

## Figma
- Use the file copy `WaQXJFPv5TMq24nKUfUCZ8` (the original `UQrKhc3Ztu3EVzmu7KJY4m` is not readable by the MCP: "no edit access"). Frames (node ids): home 49806 `314:9012`, authority page 49810 `314:13384`, explorer 49807 `314:9523` and 49808 `314:11028`. Another copy may be in memory notes; check them.
- Load the `figma-design-to-code` skill (MCP resource `skill://figma/figma-design-to-code/SKILL.md`) before `get_design_context`. Its output is truncated above ~25k tokens: use `get_screenshot` (then `curl` the returned URL), `get_metadata` (save to a file and parse with python), and `download_assets` per node with `defaultFormat: svg`.
- Exported SVGs contain two background `<rect>`s (grey `#F5F5F5` and a white page-size rect): delete them.
- Figma call limits are hit quickly on this plan; fetch small nodes only.

## Visual testing (how a UI change is verified)
1. Browser: Playwright's Chromium is in `~/.cache/ms-playwright` but lacks system libraries and there is no sudo. Run `scripts/visual/setup-chromium.sh` once; it unpacks them into `~/.cache/chromium-libs` and prints the two `export` lines to use.
2. Screenshot: `node scripts/visual/shot.mjs <url> <out.png> [width] [height]` (full page). Take 1680 and 390.
3. Measure: `node scripts/visual/measure.mjs <url> <width> '<css selector>' …` prints each element's `[left, top, right, bottom]`. Compare with the Figma node coordinates (metadata gives x/y/width/height); aim for ≤ 5 px.
4. Pixel diff and side-by-side: `python3 scripts/visual/compare.py <mine.png> <figma.png> <out-prefix> [x0 y0 x1 y1]…` (needs `pillow numpy` in a venv). Look at the crops; do not only trust the number.
5. Interaction: use Playwright (`playwright-core`) to hover the chart, toggle the checkboxes, use the keyboard and the search combobox. Wait for `networkidle` before clicking (hydration), and click the visible `<label>`, not the `sr-only` input.
6. Say plainly in the report what you compared and what you did not.

## Gotchas
- `DATABASE_URL` is server-only (no `NEXT_PUBLIC_` prefix). Hosted Postgres needs `DATABASE_SSL=true`.
- Pages that read the DB must stay dynamic (no DB at Docker/Vercel build time); `/api/authorities` is `force-dynamic`.
- Changing a Vercel env var needs a redeploy (push a commit or redeploy in the dashboard).
- Vercel deployment protection (login) is a setting Yoni controls; do not change it without being asked.
