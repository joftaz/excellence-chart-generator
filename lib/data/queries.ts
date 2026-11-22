import { asc, eq, inArray } from "drizzle-orm";
import { authority, authorityYear, type AuthorityRow, type AuthorityYearRow } from "@/db/schema";
import { getDb } from "@/lib/db";
import { districtRows } from "./explorer";
import type { YearCounts } from "./metrics";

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

export type AuthorityRows = { code: number; name: string; rows: AuthorityYearRow[] };

/** Year rows of the chosen authorities (the explorer compares only a few at once). */
export async function getAuthoritiesRows(codes: number[]): Promise<AuthorityRows[]> {
  if (!codes.length) return [];
  const db = getDb();
  const auths = await db.select({ code: authority.code, name: authority.name }).from(authority).where(inArray(authority.code, codes));
  const rows = await db.select().from(authorityYear).where(inArray(authorityYear.authorityCode, codes)).orderBy(asc(authorityYear.year));
  // Keep the order the caller asked for (it decides the line colours).
  return codes.flatMap((code) => {
    const a = auths.find((x) => x.code === code);
    return a ? [{ ...a, rows: rows.filter((r) => r.authorityCode === code) }] : [];
  });
}

/**
 * Raw counts per district and year, summed from the authorities (for now; a dedicated district table
 * replaces this when the 2025 data arrives, see docs/phase-4-plan.md). Rates are computed later in code.
 */
export async function getDistrictRows(): Promise<Record<string, YearCounts[]>> {
  const rows = await getDb()
    .select({ district: authority.district, row: authorityYear })
    .from(authorityYear)
    .innerJoin(authority, eq(authority.code, authorityYear.authorityCode));
  return districtRows(rows.map(({ district, row }) => ({ ...row, district })));
}
