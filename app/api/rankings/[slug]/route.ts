import { NextResponse } from "next/server";
import { latestBySlot } from "@/lib/admin/files";
import { RANKING_IMAGES } from "@/lib/rankings";

/** A summary graph: the newest upload from the admin, or the file shipped with the site. ?full=1 asks for the original (the shipped PNG). */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!RANKING_IMAGES.some((r) => r.slug === slug)) return new Response("Not found", { status: 404 });
  const full = new URL(req.url).searchParams.has("full");
  const file = await latestBySlot("graph", slug).catch(() => null);
  if (file) {
    return new Response(new Uint8Array(file.data), {
      headers: {
        "Content-Type": file.mime,
        "Cache-Control": "public, max-age=300",
        "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(file.name)}`,
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",
      },
    });
  }
  return NextResponse.redirect(new URL(`/rankings/${slug}.${full ? "png" : "webp"}`, req.url), { status: 307, headers: { "Cache-Control": "public, max-age=300" } });
}
