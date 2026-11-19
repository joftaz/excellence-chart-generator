/* Usage: DATABASE_URL=... npm run ingest -- <workbook.xlsx> [--sheet "2014 - 2024"] [--dry-run] */
import ExcelJS from "exceljs";
import { getTableColumns, sql } from "drizzle-orm";
import { authority, authorityYear } from "@/db/schema";
import { DEFAULT_SHEET } from "@/lib/data/columns";
import { getDb, getPool } from "@/lib/db";
import { parseRows } from "./parse";

const normalizeCell = (v: ExcelJS.CellValue): unknown => {
  if (v && typeof v === "object") {
    if ("error" in v) return null;
    if ("result" in v) return normalizeCell(v.result as ExcelJS.CellValue);
    if ("richText" in v) return v.richText.map((t) => t.text).join("");
  }
  return v;
};

async function readSheet(file: string, sheetName: string): Promise<unknown[][]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(file);
  const sheet = workbook.getWorksheet(sheetName);
  if (!sheet) throw new Error(`Sheet "${sheetName}" not found. Available: ${workbook.worksheets.map((s) => s.name).join(", ")}`);
  const rows: unknown[][] = [];
  sheet.eachRow({ includeEmpty: true }, (row) => {
    const cells: unknown[] = [];
    for (let c = 1; c <= sheet.columnCount; c++) cells.push(normalizeCell(row.getCell(c).value));
    rows.push(cells);
  });
  return rows;
}

const yearColumns = getTableColumns(authorityYear);

async function main() {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--sheet");
  const sheetIdx = args.indexOf("--sheet");
  const sheetName = sheetIdx >= 0 ? args[sheetIdx + 1] : DEFAULT_SHEET;
  const dryRun = args.includes("--dry-run");
  if (!file) throw new Error("Usage: npm run ingest -- <workbook.xlsx> [--sheet NAME] [--dry-run]");

  const rows = await readSheet(file, sheetName);
  const { authorities, years, issues } = parseRows(rows);

  const yearList = [...new Set(years.map((y) => y.year))].sort();
  console.log(`Sheet "${sheetName}": ${authorities.length} authorities, ${years.length} authority-years, years ${yearList[0]}-${yearList.at(-1)}`);
  if (issues.length) {
    console.log(`${issues.length} issue(s):`);
    for (const i of issues.slice(0, 30)) console.log(`  row ${i.row}: ${i.message}`);
    if (issues.length > 30) console.log(`  … and ${issues.length - 30} more`);
  }
  if (dryRun) return console.log("Dry run: nothing written.");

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
