/*
 * Makes the published charts the source of truth for the history 2014-2024 (decision of 2026-12-06):
 * where a chart has a rate for math 5 units or for the hi-tech matriculation, the stored count is set to
 * round(rate × learners). Cells the chart leaves empty keep the count from the ministry table.
 * Run after the history was loaded from the table (npm run ingest): npm run ingest:charts -- [--dry-run]
 * Input: data/history/charts-2014-2024.csv (rates read from the data tables embedded in the report's Illustrator graphs).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { and, eq } from "drizzle-orm";
import { authorityYear } from "@/db/schema";
import { getDb, getPool } from "@/lib/db";

const CSV = "data/history/charts-2014-2024.csv";

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const [, ...lines] = readFileSync(CSV, "utf8").trim().split(/\r?\n/);
  const db = getDb();
  const stored = await db.select().from(authorityYear);
  const byKey = new Map(stored.map((r) => [`${r.authorityCode}:${r.year}`, r]));

  const changes: string[] = ["authority_code,year,field,table_count,chart_rate_pct,new_count,learners"];
  const notes: string[] = [];
  let updated = 0;
  for (const line of lines) {
    const [code, year, math, tech] = line.split(",");
    const row = byKey.get(`${code}:${year}`);
    if (!row) continue;
    const patch: Partial<typeof authorityYear.$inferInsert> = {};
    for (const [field, raw] of [["math5", math], ["tech", tech]] as const) {
      if (raw === "") continue;
      const rate = Number(raw);
      const learners = row.learners ?? 0;
      if (!Number.isFinite(rate) || learners <= 0) {
        if (rate > 0) notes.push(`${code} ${year} ${field}: chart ${rate}% but no learners count; kept table value`);
        continue;
      }
      const count = Math.round((rate / 100) * learners);
      const old = row[field];
      // Only touch cells whose rate really differs (the chart rounds to 0.1 point, so tiny gaps are rounding).
      const oldRate = old === null ? null : (old / learners) * 100;
      if (oldRate !== null && Math.abs(oldRate - rate) <= 0.15) continue;
      patch[field] = count;
      changes.push(`${code},${year},${field},${old ?? ""},${rate},${count},${learners}`);
      const girls = row[`${field}Girls`];
      if (typeof girls === "number" && girls > count) {
        patch[`${field}Girls`] = count;
        notes.push(`${code} ${year} ${field}: girls ${girls} above the new total ${count}; set to ${count}`);
      }
    }
    if (Object.keys(patch).length) {
      updated++;
      if (!dryRun) await db.update(authorityYear).set(patch).where(and(eq(authorityYear.authorityCode, Number(code)), eq(authorityYear.year, Number(year))));
    }
  }
  console.log(`${updated} authority-years ${dryRun ? "would be " : ""}updated from the charts (${changes.length - 1} cells).`);
  for (const n of notes) console.log("  note:", n);
  writeFileSync("data/history/charts-overrides-log.csv", changes.join("\n") + "\n");
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => getPool().end().catch(() => {}));
