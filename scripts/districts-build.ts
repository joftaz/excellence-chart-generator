/*
 * Rebuilds district_year by summing the authorities' raw counts per district and year.
 * Stand-in until the ministry's district figures for 2025 arrive (docs/phase-4-plan.md, issue #7).
 * Run after every ingest: npm run districts:build (the admin does this itself after publishing)
 */
import { getPool } from "@/lib/db";
import { rebuildDistricts } from "@/lib/data/districts";

rebuildDistricts()
  .then(({ rows, districts }) => console.log(`district_year: ${rows} rows for ${districts} districts.`))
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => getPool().end().catch(() => {}));
