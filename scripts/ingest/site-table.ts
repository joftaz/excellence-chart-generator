/*
 * Loads one year from the sheet "פלט - טבלה לאתר" of the annual update tool (the standard yearly upload).
 * Usage: DATABASE_URL=... npm run ingest:site-table -- <tool.xlsx> [--sheet "פלט - טבלה לאתר"] [--dry-run]
 * Authorities are inserted or updated (name, district, cluster, publish flag…); the year's counts replace the stored ones.
 * Counts the sheet does not have (eligible, excellent) are left as they are.
 */
import { getTableColumns, sql } from "drizzle-orm";
import { authority, authorityYear } from "@/db/schema";
import { getDb, getPool } from "@/lib/db";
import { parseSiteTable } from "@/lib/ingest/site-table";
import { readSheet } from "./read-sheet";

const yearColumns = getTableColumns(authorityYear);
const DEFAULT_SHEET = "פלט - טבלה לאתר";

async function main() {
  const args = process.argv.slice(2);
  const sheetIdx = args.indexOf("--sheet");
  const sheetName = sheetIdx >= 0 ? args[sheetIdx + 1] : DEFAULT_SHEET;
  const file = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--sheet");
  if (!file) throw new Error('Usage: npm run ingest:site-table -- <tool.xlsx> [--sheet NAME] [--dry-run]');

  const { authorities, years, issues } = parseSiteTable(await readSheet(file, sheetName));
  const yearList = [...new Set(years.map((y) => y.year))];
  console.log(`Sheet "${sheetName}": ${authorities.length} authorities, year(s) ${yearList.join(", ")}, ${authorities.filter((a) => !a.published).length} not published`);
  for (const i of issues.slice(0, 40)) console.log(`  issue row ${i.row}: ${i.message}`);
  if (args.includes("--dry-run")) return console.log("Dry run: nothing written.");

  const db = getDb();
  await db.transaction(async (tx) => {
    for (let i = 0; i < authorities.length; i += 200) {
      await tx
        .insert(authority)
        .values(authorities.slice(i, i + 200))
        .onConflictDoUpdate({
          target: authority.code,
          set: {
            name: sql`excluded.name`,
            district: sql`excluded.district`,
            sector: sql`excluded.sector`,
            subSector: sql`excluded.sub_sector`,
            sizeClass: sql`excluded.size_class`,
            population: sql`excluded.population`,
            cluster: sql`excluded.cluster`,
            authorityType: sql`excluded.authority_type`,
            published: sql`excluded.published`,
          },
        });
    }
    for (let i = 0; i < years.length; i += 200) {
      const batch = years.slice(i, i + 200);
      await tx
        .insert(authorityYear)
        .values(batch)
        .onConflictDoUpdate({
          target: [authorityYear.authorityCode, authorityYear.year],
          set: Object.fromEntries(
            Object.keys(batch[0])
              .filter((k) => k !== "authorityCode" && k !== "year")
              .map((k) => [k, sql.raw(`excluded."${yearColumns[k as keyof typeof yearColumns].name}"`)]),
          ),
        });
    }
  });
  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 1;
  })
  .finally(() => getPool().end().catch(() => {}));
