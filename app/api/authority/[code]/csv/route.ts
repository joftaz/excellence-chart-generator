import { getAuthorityData } from "@/lib/data/queries";
import { authorityCsv } from "@/lib/data/csv";


export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const data = /^\d+$/.test(code) ? await getAuthorityData(Number(code)) : null;
  if (!data) return new Response("Not found", { status: 404 });

  return new Response(authorityCsv(data.authority, data.rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="authority-${data.authority.code}.csv"; filename*=UTF-8''${encodeURIComponent(data.authority.name)}.csv`,
    },
  });
}
