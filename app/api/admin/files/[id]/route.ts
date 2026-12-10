import { revalidatePath } from "next/cache";
import { guard, json } from "@/lib/admin/api";
import { deleteFile } from "@/lib/admin/files";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  await deleteFile(Number((await params).id));
  revalidatePath("/", "layout");
  return json({ ok: true });
}
