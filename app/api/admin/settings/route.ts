import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { authority } from "@/db/schema";
import { guard, json } from "@/lib/admin/api";
import { EXPLORER_DEFAULTS, setSetting } from "@/lib/admin/settings";
import { MAX_AUTHORITIES } from "@/lib/data/explorer";
import { getDb } from "@/lib/db";

/** POST JSON: { explorerDefaults: number[] } or { authorityCode: number, published: boolean }. */
export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { explorerDefaults?: unknown; authorityCode?: unknown; published?: unknown } | null;
  if (!body) return json({ error: "בקשה לא תקינה" }, 400);

  if (Array.isArray(body.explorerDefaults)) {
    const codes = body.explorerDefaults.filter((c): c is number => Number.isInteger(c)).slice(0, MAX_AUTHORITIES);
    await setSetting(EXPLORER_DEFAULTS, codes);
  } else if (Number.isInteger(body.authorityCode) && typeof body.published === "boolean") {
    await getDb().update(authority).set({ published: body.published }).where(eq(authority.code, body.authorityCode as number));
  } else return json({ error: "בקשה לא תקינה" }, 400);

  revalidatePath("/", "layout");
  return json({ ok: true });
}
