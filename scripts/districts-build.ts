/*
 * Rebuilds district_year by summing the authorities' raw counts per district and year.
 * Stand-in until the ministry's district figures for 2025 arrive (docs/phase-4-plan.md, issue #7).
 * Run after every ingest: npm run districts:build
 */
import { eq } from "drizzle-orm";
import { authority, authorityYear, districtYear } from "@/db/schema";
import { districtRows } from "@/lib/data/explorer";
import { getDb, getPool } from "@/lib/db";

async function main() {
  const db = getDb();
  const rows = await db
    .select({ district: authority.district, row: authorityYear })
    .from(authorityYear)
    .innerJoin(authority, eq(authority.code, authorityYear.authorityCode));
  const byDistrict = districtRows(rows.map(({ district, row }) => ({ ...row, district })));

  const values = Object.entries(byDistrict).flatMap(([district, list]) => list.map((r) => ({ ...r, district })));
  await db.transaction(async (tx) => {
    await tx.delete(districtYear);
    await tx.insert(districtYear).values(values as (typeof districtYear.$inferInsert)[]);
  });
  console.log(`district_year: ${values.length} rows for ${Object.keys(byDistrict).length} districts.`);
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => getPool().end().catch(() => {}));
