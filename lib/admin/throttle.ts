import { eq } from "drizzle-orm";
import { setting } from "@/db/schema";
import { getDb } from "@/lib/db";

// Login attempts per client address, kept in the settings table (the hosting has no shared memory between requests).
const MAX_FAILURES = 6;
const WINDOW_MS = 15 * 60 * 1000;

type State = { count: number; first: number; lockedUntil?: number };
const key = (ip: string) => `login_fail:${ip}`;

export const clientIp = (h: Headers) => (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";

async function read(ip: string): Promise<State | null> {
  const [row] = await getDb().select().from(setting).where(eq(setting.key, key(ip)));
  return (row?.value as State | undefined) ?? null;
}

export async function isLocked(ip: string): Promise<boolean> {
  const s = await read(ip).catch(() => null);
  return Boolean(s?.lockedUntil && s.lockedUntil > Date.now());
}

export async function recordFailure(ip: string): Promise<void> {
  const now = Date.now();
  const s = await read(ip).catch(() => null);
  const fresh = !s || now - s.first > WINDOW_MS;
  const count = fresh ? 1 : s.count + 1;
  const next: State = { count, first: fresh ? now : s.first, lockedUntil: count >= MAX_FAILURES ? now + WINDOW_MS : undefined };
  await getDb().insert(setting).values({ key: key(ip), value: next }).onConflictDoUpdate({ target: setting.key, set: { value: next } }).catch(() => {});
}

export async function clearFailures(ip: string): Promise<void> {
  await getDb().delete(setting).where(eq(setting.key, key(ip))).catch(() => {});
}
