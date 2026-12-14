import { isAdmin } from "@/lib/admin/auth";
import { readFile } from "@/lib/admin/files";

/**
 * Download of an uploaded file. Public only for what the site itself shows: the summary graphs and material that
 * is linked from the site (it has a slot). Everything else (e.g. material kept "without a link") needs an admin session.
 * Images are shown inline in a sandbox (an uploaded SVG cannot run scripts); everything else is downloaded.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const file = Number.isInteger(id) ? await readFile(id) : null;
  if (!file) return new Response("Not found", { status: 404 });
  const isPublic = file.kind === "graph" || (file.kind === "material" && file.slot !== null);
  if (!isPublic && !(await isAdmin())) return new Response("Not found", { status: 404 });

  const image = file.mime.startsWith("image/");
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mime,
      "Content-Disposition": `${image ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",
      "Cache-Control": isPublic ? "public, max-age=300" : "private, no-store",
    },
  });
}
