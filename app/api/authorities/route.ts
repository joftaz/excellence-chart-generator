import { NextResponse } from "next/server";
import { listAuthorities } from "@/lib/data/queries";

// Read from the database per request (no DB at image build time); caching is done via Cache-Control.
export const dynamic = "force-dynamic";

export async function GET() {
  const items = await listAuthorities();
  return NextResponse.json(items, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}
