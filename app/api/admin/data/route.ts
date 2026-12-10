import { eq, and } from "drizzle-orm";
import { release } from "@/db/schema";
import { buildReport } from "@/lib/ingest/apply";
import { parseSiteTable } from "@/lib/ingest/site-table";
import { readSheetFromBuffer } from "@/lib/ingest/read-workbook";
import { guard, json } from "@/lib/admin/api";
import { MAX_FILE_BYTES } from "@/lib/admin/files";
import { getDb } from "@/lib/db";

export const maxDuration = 60;

/** POST multipart (year, file): reads the table, saves a draft release and returns its processing report. Nothing is published yet. */
export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;

  const form = await req.formData();
  const year = Number(form.get("year"));
  const file = form.get("file");
  if (!Number.isInteger(year) || year < 2000 || year > 2100) return json({ error: "שנה לא תקינה" }, 400);
  if (!(file instanceof File) || file.size === 0) return json({ error: "לא נבחר קובץ" }, 400);
  if (file.size > MAX_FILE_BYTES) return json({ error: "הקובץ גדול מ-4MB. אפשר להעלות רק את גיליון \"פלט - טבלה לאתר\"" }, 413);

  let table;
  try {
    table = parseSiteTable(await readSheetFromBuffer(await file.arrayBuffer()));
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "לא ניתן לקרוא את הקובץ" }, 422);
  }

  const db = getDb();
  const report = await buildReport(table, year, db);
  // A newer upload replaces the earlier unpublished one for the same year.
  await db.update(release).set({ status: "cancelled", staged: null }).where(and(eq(release.year, year), eq(release.status, "draft")));
  const [row] = await db.insert(release).values({ year, status: "draft", sourceName: file.name, report, staged: table }).returning({ id: release.id });
  return json({ id: row.id, report });
}
