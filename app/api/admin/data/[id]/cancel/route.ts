import { eq, and } from "drizzle-orm";
import { release } from "@/db/schema";
import { guard, json } from "@/lib/admin/api";
import { getDb } from "@/lib/db";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  await getDb().update(release).set({ status: "cancelled", staged: null }).where(and(eq(release.id, Number((await params).id)), eq(release.status, "draft")));
  return json({ ok: true });
}
