import { and, desc, eq } from "drizzle-orm";
import { siteFile } from "@/db/schema";
import { getDb } from "@/lib/db";

/**
 * File storage for the admin. Files live in the database for now (kept small by the hosting's 4.5 MB request limit);
 * the Hasadna S3 comes later, and only this module has to change (save / read / delete by id).
 */
export const MAX_FILE_BYTES = 4 * 1024 * 1024;

export type FileMeta = Omit<typeof siteFile.$inferSelect, "data">;
const meta = { id: siteFile.id, year: siteFile.year, kind: siteFile.kind, slot: siteFile.slot, name: siteFile.name, mime: siteFile.mime, size: siteFile.size, createdAt: siteFile.createdAt };

export async function listFiles(year: number): Promise<FileMeta[]> {
  return getDb().select(meta).from(siteFile).where(eq(siteFile.year, year)).orderBy(desc(siteFile.id));
}

export async function saveFile(f: { year: number; kind: "graph" | "material"; slot: string | null; name: string; mime: string; data: Buffer }): Promise<number> {
  const db = getDb();
  return db.transaction(async (tx) => {
    // One graph per slot and year: a new upload replaces the old one.
    if (f.kind === "graph" && f.slot) await tx.delete(siteFile).where(and(eq(siteFile.year, f.year), eq(siteFile.kind, "graph"), eq(siteFile.slot, f.slot)));
    const [row] = await tx.insert(siteFile).values({ year: f.year, kind: f.kind, slot: f.slot, name: f.name, mime: f.mime, size: f.data.length, data: f.data }).returning({ id: siteFile.id });
    return row.id;
  });
}

export async function deleteFile(id: number): Promise<void> {
  await getDb().delete(siteFile).where(eq(siteFile.id, id));
}

export async function readFile(id: number) {
  const [row] = await getDb().select().from(siteFile).where(eq(siteFile.id, id));
  return row ?? null;
}

/** The newest uploaded file of a slot (any year), or null: the site falls back to the files shipped with it. */
export async function latestBySlot(kind: "graph" | "material", slot: string) {
  const [row] = await getDb().select().from(siteFile).where(and(eq(siteFile.kind, kind), eq(siteFile.slot, slot))).orderBy(desc(siteFile.year), desc(siteFile.id)).limit(1);
  return row ?? null;
}

export async function latestMaterialId(slot: string): Promise<number | null> {
  const [row] = await getDb().select({ id: siteFile.id }).from(siteFile).where(and(eq(siteFile.kind, "material"), eq(siteFile.slot, slot))).orderBy(desc(siteFile.year), desc(siteFile.id)).limit(1);
  return row?.id ?? null;
}

/** Named material slots the site links to; any other material is kept for the year but not linked. */
export const MATERIAL_SLOTS = [
  { slot: "full-report", label: "דו״ח המצוינות המלא" },
  { slot: "methodology", label: "מתודולוגיה" },
] as const;
