# Roadmap

Goal: public website "מדד בגרות הייטק" (Cities of Excellence / הסדנא לידע ציבורי) — home, rankings, per-authority pages with dynamic charts, explorer, static pages, admin. Architecture and stack: `docs/architecture.md`. Original chart brief: `docs/brief.md` (the 2025 PoC in `reference/poc-2025/` is reference only).

Design: Figma copy `WaQXJFPv5TMq24nKUfUCZ8`, frame "מעודכן 19.11" (original file `UQrKhc3Ztu3EVzmu7KJY4m` is not readable by the MCP).
Data: Google Drive xlsx, tab `2014 - 2024` (authorities × years) — same format for 2015–2025 later.

Each phase: plan (`docs/phase-N-plan.md`) → questions to Yoni → his review → development + usability test + Figma reference test → his manual test. Do not start building before the answers. (Per-feature `plan.md` files from /plan-feature are scratch and gitignored; this roadmap is the tracked one.)

1. [~] Architecture + tech stack — docs/architecture.md, all questions answered, awaiting Yoni's review
2. [x] Frontend shell: header, footer, home with static charts (frame 49805/49806) — manual test pending
3. [~] Authority page + search (frame 49810) — built (data import, search, page, chart, CSV); open: English potential 2024 data, manual test
4. [~] Explorer (research tool) at /explorer — built (district + authority tabs, up to 3 authorities, comparison view, CSV); districts summed from authorities for now, the district table and 2025 data follow in issue #7; manual test pending
5. [~] Static ranking images + image hosting — viewer built (home + authority cards open a carousel; PNGs in public/rankings, base URL via NEXT_PUBLIC_RANKING_IMAGES_BASE_URL); manual test pending
6. [ ] Additional pages (about, accessibility, …)
7. [ ] Accessibility scan (WCAG AA)
8. [~] Admin: image + yearly data upload — built (`docs/phase-8-plan.md`), needs ADMIN_* env vars in Vercel; manual test pending

Explorer: the first tab compares districts, or city authorities against regional councils (new design, 14.12; `authority.authority_type` from the tool's "סוג רשות" column).

Data: 2014–2024 (charts win over the table) and 2025 are loaded in the database; rules in `docs/data-2014-2025.md`.

Waiting on the designer (Hila): landing-page button copy (#4), favicon and tab title (#5). Do not change before she confirms.

Later / could-have: Redash/CKAN, MCP, iframe embeds, campaign block on home.
