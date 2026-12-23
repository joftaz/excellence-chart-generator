import { asc, eq } from "drizzle-orm";
import ExcelJS from "exceljs";
import { authority, authorityYear } from "@/db/schema";
import { guard, json } from "@/lib/admin/api";
import { getDb } from "@/lib/db";
import { siteTableRows } from "@/lib/ingest/export-table";
import { SITE_TABLE_SHEET } from "@/lib/ingest/read-workbook";

/** GET ?year=: the data the site currently holds for that year, as an xlsx in the upload layout. */
export async function GET(req: Request) {
  const denied = await guard();
  if (denied) return denied;

  const year = Number(new URL(req.url).searchParams.get("year"));
  if (!Number.isInteger(year) || year < 2000 || year > 2100) return json({ error: "שנה לא תקינה" }, 400);

  const rows = await getDb()
    .select({ authority, counts: authorityYear })
    .from(authorityYear)
    .innerJoin(authority, eq(authority.code, authorityYear.authorityCode))
    .where(eq(authorityYear.year, year))
    .orderBy(asc(authority.name));
  if (!rows.length) return json({ error: "אין נתונים לשנה זו" }, 404);

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(SITE_TABLE_SHEET, { views: [{ rightToLeft: true, state: "frozen", ySplit: 1 }] });
  sheet.addRows(siteTableRows(rows));
  sheet.columns.forEach((c) => (c.width = 16));
  sheet.getRow(1).alignment = { wrapText: true, vertical: "top" };

  return new Response(new Uint8Array(await workbook.xlsx.writeBuffer()), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="site-data-${year}.xlsx"`,
      "Cache-Control": "private, no-store",
    },
  });
}
