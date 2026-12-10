import { revalidatePath } from "next/cache";
import { and, desc, eq } from "drizzle-orm";
import { release } from "@/db/schema";
import { guard, json } from "@/lib/admin/api";
import { undoSnapshot, type Snapshot } from "@/lib/ingest/apply";
import { rebuildDistricts } from "@/lib/data/districts";
import { getDb } from "@/lib/db";

export const maxDuration = 60;

/** Undoes a published release, only while it is the latest published one of its year (so releases are undone in order). */
export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  const id = Number((await params).id);
  const db = getDb();
  const [rel] = await db.select().from(release).where(eq(release.id, id));
  if (!rel || rel.status !== "published" || !rel.previous) return json({ error: "לא ניתן לבטל פרסום זה" }, 404);
  const [latest] = await db.select({ id: release.id }).from(release).where(and(eq(release.year, rel.year), eq(release.status, "published"))).orderBy(desc(release.id)).limit(1);
  if (latest.id !== id) return json({ error: "אפשר לבטל רק את הפרסום האחרון של השנה" }, 409);

  await undoSnapshot(rel.previous as Snapshot, rel.year, db);
  await rebuildDistricts();
  await db.update(release).set({ status: "undone", previous: null }).where(eq(release.id, id));
  revalidatePath("/", "layout");
  return json({ ok: true });
}
