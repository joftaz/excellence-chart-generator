import { and, asc, eq, inArray } from "drizzle-orm";
import { authority, authorityYear, districtYear, type AuthorityRow, type AuthorityYearRow } from "@/db/schema";
import { getDb } from "@/lib/db";
import { districtRows, TYPE_LABEL } from "./explorer";
import { ratePct, type YearCounts } from "./metrics";

export type AuthorityListItem = { code: number; name: string };

export async function listAuthorities(): Promise<AuthorityListItem[]> {
  return getDb().select({ code: authority.code, name: authority.name }).from(authority).where(eq(authority.published, true)).orderBy(asc(authority.name));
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
  const [auth] = await db.select().from(authority).where(and(eq(authority.code, code), eq(authority.published, true)));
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
  const auths = await db.select({ code: authority.code, name: authority.name }).from(authority).where(and(inArray(authority.code, codes), eq(authority.published, true)));
  const rows = await db.select().from(authorityYear).where(inArray(authorityYear.authorityCode, codes)).orderBy(asc(authorityYear.year));
  // Keep the order the caller asked for (it decides the line colours).
  return codes.flatMap((code) => {
    const a = auths.find((x) => x.code === code);
    return a ? [{ ...a, rows: rows.filter((r) => r.authorityCode === code) }] : [];
  });
}

/**
 * Raw counts per district and year from the dedicated district table (filled by `npm run districts:build`
 * until the 2025 data arrives, see docs/phase-4-plan.md). Rates are computed later in code.
 */
export async function getDistrictRows(): Promise<Record<string, YearCounts[]>> {
  const rows = await getDb().select().from(districtYear).orderBy(asc(districtYear.district), asc(districtYear.year));
  const out: Record<string, YearCounts[]> = {};
  for (const { district, ...counts } of rows) (out[district] ??= []).push(counts);
  return out;
}

/** Raw counts of city authorities and regional councils per year (summed from the authorities; the label is the line's name). */
export async function getTypeRows(): Promise<Record<string, YearCounts[]>> {
  const rows = await getDb()
    .select({ type: authority.authorityType, row: authorityYear })
    .from(authorityYear)
    .innerJoin(authority, eq(authority.code, authorityYear.authorityCode));
  const labelled = rows.flatMap(({ type, row }) => (type === "city" || type === "regional" ? [{ ...row, district: TYPE_LABEL[type] }] : []));
  return districtRows(labelled);
}

/**
 * The authorities the explorer opens with: the three with the highest high-tech eligibility rate in the latest year
 * (among those with at least `minLearners` learners, so tiny places do not top the list). To be made editable in the admin.
 */
export async function getLeadingAuthorityCodes(count = 3, minLearners = 100): Promise<number[]> {
  const db = getDb();
  const all = await db.select().from(authorityYear);
  const hidden = new Set((await db.select({ code: authority.code }).from(authority).where(eq(authority.published, false))).map((a) => a.code));
  const latestYear = max(all.map((r) => r.year));
  return all
    .filter((r) => !hidden.has(r.authorityCode))
    .filter((r) => r.year === latestYear && (r.learners ?? 0) >= minLearners)
    .map((r) => ({ code: r.authorityCode, rate: ratePct(r, "tech", "all") ?? -1 }))
    .sort((a, b) => b.rate - a.rate)
    .slice(0, count)
    .map((r) => r.code);
}
