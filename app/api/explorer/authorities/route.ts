import { MAX_AUTHORITIES } from "@/lib/data/explorer";
import { getAuthoritiesRows } from "@/lib/data/queries";

/** GET /api/explorer/authorities?codes=1,2,3: year rows of the chosen authorities, in that order. */
export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get("codes") ?? "";
  const codes = [...new Set(raw.split(",").filter((c) => /^\d+$/.test(c)).map(Number))].slice(0, MAX_AUTHORITIES);
  return Response.json(await getAuthoritiesRows(codes), { headers: { "Cache-Control": "public, max-age=300" } });
}
