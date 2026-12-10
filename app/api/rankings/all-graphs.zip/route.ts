import { NextResponse } from "next/server";
import { zipSync } from "fflate";
import { latestBySlot } from "@/lib/admin/files";
import { RANKING_IMAGES } from "@/lib/rankings";

const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/svg+xml": "svg", "image/webp": "webp", "image/gif": "gif" };

/** All summary graphs in one zip: the admin's uploads where they exist, the shipped PNGs for the rest. */
export async function GET(req: Request) {
  const uploads = await Promise.all(RANKING_IMAGES.map((r) => latestBySlot("graph", r.slug).catch(() => null)));
  if (uploads.every((u) => !u)) return NextResponse.redirect(new URL("/rankings/all-graphs.zip", req.url), { status: 307, headers: { "Cache-Control": "public, max-age=300" } });

  const files: Record<string, Uint8Array> = {};
  for (const [i, r] of RANKING_IMAGES.entries()) {
    const up = uploads[i];
    if (up) files[`${r.slug}.${EXT[up.mime] ?? "bin"}`] = new Uint8Array(up.data);
    else {
      const res = await fetch(new URL(`/rankings/${r.slug}.png`, req.url));
      if (res.ok) files[`${r.slug}.png`] = new Uint8Array(await res.arrayBuffer());
    }
  }
  // Images are already compressed: store them without compression.
  const zip = zipSync(Object.fromEntries(Object.entries(files).map(([name, data]) => [name, [data, { level: 0 }]])));
  return new Response(new Uint8Array(zip), { headers: { "Content-Type": "application/zip", "Content-Disposition": 'attachment; filename="graphs.zip"', "Cache-Control": "public, max-age=300" } });
}
