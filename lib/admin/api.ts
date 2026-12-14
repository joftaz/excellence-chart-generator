import { headers } from "next/headers";
import { isAdmin } from "./auth";

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** True when a request that carries an Origin header comes from this site (blocks cross-site form posts as a second layer behind SameSite cookies). */
export async function sameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Returns an error response for requests that are not from a signed-in admin on this site, otherwise null. */
export async function guard(): Promise<Response | null> {
  if (!(await sameOrigin())) return json({ error: "בקשה לא מורשית" }, 403);
  return (await isAdmin()) ? null : json({ error: "נדרשת כניסה" }, 401);
}
