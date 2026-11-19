import { asc, eq } from "drizzle-orm";
import { authority, authorityYear, type AuthorityRow, type AuthorityYearRow } from "@/db/schema";
import { getDb } from "@/lib/db";

export type AuthorityListItem = { code: number; name: string };

export async function listAuthorities(): Promise<AuthorityListItem[]> {
  return getDb().select({ code: authority.code, name: authority.name }).from(authority).orderBy(asc(authority.name));
}

export type AuthorityData = {
  authority: AuthorityRow;
  /** All years of this authority, ascending */
  rows: AuthorityYearRow[];
  /** Most recent year in the dataset (the "current" year of the report) */
  latestYear: number;
  /** Max over all authorities in `latestYear`, used to scale the bars */
  maxGirlsEligible: number;
  maxPotentialTotal: number;
};

const max = (values: (number | null | undefined)[]) => values.reduce<number>((m, v) => (typeof v === "number" && v > m ? v : m), 0);

export async function getAuthorityData(code: number): Promise<AuthorityData | null> {
  const db = getDb();
  const [auth] = await db.select().from(authority).where(eq(authority.code, code));
  if (!auth) return null;

  const rows = await db.select().from(authorityYear).where(eq(authorityYear.authorityCode, code)).orderBy(asc(authorityYear.year));

  const all = await db.select().from(authorityYear);
  const latestYear = max(all.map((r) => r.year));
  const latest = all.filter((r) => r.year === latestYear);

  return {
    authority: auth,
    rows,
    latestYear,
    maxGirlsEligible: max(latest.flatMap((r) => [r.math5Girls, r.techGirls, r.physics5Girls, r.cs5Girls])),
    maxPotentialTotal: max(latest.flatMap((r) => [r.p550, r.p554, r.pEnglish4])),
  };
}
