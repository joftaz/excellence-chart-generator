/* Fills pEnglish4 (+girls) for 2024, which the workbook leaves empty, from the earlier 2024 CSV.
   Usage: DATABASE_URL=... npm run ingest:english-2024 [-- data/2024/authorities-2024.csv] */
import { readFileSync } from "node:fs";
import { and, eq, isNull } from "drizzle-orm";
import { authority, authorityYear } from "@/db/schema";
import { getDb, getPool } from "@/lib/db";
import { parseEnglishCsv } from "./english-csv";

const YEAR = 2024;

async function main() {
  const file = process.argv[2] ?? "data/2024/authorities-2024.csv";
  const entries = parseEnglishCsv(readFileSync(file, "utf8"));
  const db = getDb();
  const authorities = await db.select({ code: authority.code, name: authority.name }).from(authority);
  const byName = new Map(authorities.map((a) => [a.name.replace(/\s+/g, " ").trim(), a.code]));

  let updated = 0;
  const unmatched: string[] = [];
  for (const e of entries) {
    const code = byName.get(e.name);
    if (code === undefined) {
      unmatched.push(e.name);
      continue;
    }
    const res = await db
      .update(authorityYear)
      .set({ pEnglish4: e.total, pEnglish4Girls: e.girls })
      .where(and(eq(authorityYear.authorityCode, code), eq(authorityYear.year, YEAR), isNull(authorityYear.pEnglish4)));
    updated += res.rowCount ?? 0;
  }
  console.log(`${YEAR}: updated ${updated} of ${entries.length} CSV rows.`);
  if (unmatched.length) console.log(`Not matched by name (${unmatched.length}): ${unmatched.join(", ")}`);
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => getPool().end());
