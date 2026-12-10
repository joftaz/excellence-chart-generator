import { eq } from "drizzle-orm";
import { authority, authorityYear, districtYear } from "@/db/schema";
import { districtRows } from "@/lib/data/explorer";
import { getDb } from "@/lib/db";

/** Rebuilds district_year by summing the authorities' raw counts per district and year. */
export async function rebuildDistricts(): Promise<{ rows: number; districts: number }> {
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
  return { rows: values.length, districts: Object.keys(byDistrict).length };
}
