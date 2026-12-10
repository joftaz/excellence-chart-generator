import { eq } from "drizzle-orm";
import { setting } from "@/db/schema";
import { getDb } from "@/lib/db";

export async function getSetting<T>(key: string): Promise<T | null> {
  const [row] = await getDb().select().from(setting).where(eq(setting.key, key));
  return (row?.value as T | undefined) ?? null;
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  await getDb().insert(setting).values({ key, value }).onConflictDoUpdate({ target: setting.key, set: { value } });
}

/** Authority codes the explorer opens with; empty = the three leading authorities. */
export const EXPLORER_DEFAULTS = "explorer_defaults";
