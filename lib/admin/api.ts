import { isAdmin } from "./auth";

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Returns a 401 response for visitors without an admin session, otherwise null. */
export async function guard(): Promise<Response | null> {
  return (await isAdmin()) ? null : json({ error: "נדרשת כניסה" }, 401);
}
