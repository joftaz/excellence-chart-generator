import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { release } from "@/db/schema";
import { guard, json } from "@/lib/admin/api";
import { applyTable, type Report } from "@/lib/ingest/apply";
import type { SiteTable } from "@/lib/ingest/site-table";
import { rebuildDistricts } from "@/lib/data/districts";
import { getDb } from "@/lib/db";

export const maxDuration = 60;

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  const id = Number((await params).id);
  const db = getDb();
  const [rel] = await db.select().from(release).where(eq(release.id, id));
  if (!rel || rel.status !== "draft" || !rel.staged) return json({ error: "אין טיוטה לפרסום" }, 404);
  if ((rel.report as Report).issues.some((i) => i.level === "error")) return json({ error: "יש שגיאות בדוח, לא ניתן לפרסם" }, 409);

  const previous = await applyTable(rel.staged as SiteTable, rel.year, db);
  await rebuildDistricts();
  await db.update(release).set({ status: "published", publishedAt: new Date(), staged: null, previous }).where(eq(release.id, id));
  revalidatePath("/", "layout");
  return json({ ok: true });
}
