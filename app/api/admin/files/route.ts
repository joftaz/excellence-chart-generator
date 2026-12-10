import { revalidatePath } from "next/cache";
import { guard, json } from "@/lib/admin/api";
import { MAX_FILE_BYTES, saveFile } from "@/lib/admin/files";
import { RANKING_IMAGES } from "@/lib/rankings";

/** POST multipart (year, kind graph|material, slot, name, file). Graphs: an image for one of the 8 slots. Materials: any file. */
export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const form = await req.formData();
  const year = Number(form.get("year"));
  const kind = form.get("kind");
  const slot = String(form.get("slot") ?? "") || null;
  const file = form.get("file");
  if (!Number.isInteger(year) || year < 2000 || year > 2100) return json({ error: "שנה לא תקינה" }, 400);
  if (kind !== "graph" && kind !== "material") return json({ error: "סוג קובץ לא תקין" }, 400);
  if (!(file instanceof File) || file.size === 0) return json({ error: "לא נבחר קובץ" }, 400);
  if (file.size > MAX_FILE_BYTES) return json({ error: "הקובץ גדול מ-4MB" }, 413);
  if (kind === "graph") {
    if (!slot || !RANKING_IMAGES.some((r) => r.slug === slot)) return json({ error: "גרף לא מוכר" }, 400);
    if (!file.type.startsWith("image/")) return json({ error: "גרף חייב להיות קובץ תמונה (PNG, JPG, SVG, WebP…)" }, 415);
  }
  const name = String(form.get("name") ?? "").trim() || file.name;
  const id = await saveFile({ year, kind, slot, name, mime: file.type || "application/octet-stream", data: Buffer.from(await file.arrayBuffer()) });
  revalidatePath("/", "layout");
  return json({ id });
}
