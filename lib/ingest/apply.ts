import { and, eq, getTableColumns, inArray, sql } from "drizzle-orm";
import { authority, authorityYear, type AuthorityRow, type AuthorityYearRow } from "@/db/schema";
import { getDb } from "@/lib/db";
import { COUNT_KEYS } from "@/lib/data/columns";
import type { SiteAuthority, SiteTable, SiteYear } from "./site-table";

type Db = ReturnType<typeof getDb>;
const yearColumns = getTableColumns(authorityYear);

export type ReportIssue = { level: "error" | "warning"; message: string };

/** What the admin sees before publishing. */
export type Report = {
  year: number;
  rows: number;
  newAuthorities: string[];
  changedAuthorities: { name: string; fields: string[] }[];
  unpublished: string[];
  yearRows: { new: number; changed: number; unchanged: number };
  /** First changed counts (before → after), for a quick look */
  cellChanges: { authority: string; field: string; before: number | null; after: number | null }[];
  totalCellChanges: number;
  /** National rates of the uploaded rows (sum of all rows) next to the previous year's */
  national: { math5Pct: number | null; techPct: number | null; prevYear: number | null; prevMath5Pct: number | null; prevTechPct: number | null };
  issues: ReportIssue[];
};

const FIELDS = COUNT_KEYS.flatMap((k) => [k, `${k}Girls`]) as (keyof AuthorityYearRow)[];
const AUTHORITY_FIELDS = ["name", "district", "sector", "subSector", "sizeClass", "population", "cluster", "authorityType", "published"] as const;

const nationalRates = (rows: Partial<AuthorityYearRow>[]) => {
  const sum = (k: "learners" | "math5" | "tech") => rows.reduce((a, r) => a + (r[k] ?? 0), 0);
  const learners = sum("learners");
  return learners > 0 ? { math5Pct: (sum("math5") / learners) * 100, techPct: (sum("tech") / learners) * 100 } : { math5Pct: null, techPct: null };
};

/** Compares an uploaded table with the database without writing anything. */
export async function buildReport(table: SiteTable, year: number, db: Db = getDb()): Promise<Report> {
  const issues: ReportIssue[] = table.issues.map((i) => ({ level: "warning", message: i.row ? `שורה ${i.row}: ${i.message}` : i.message }));
  const wrongYear = table.years.filter((y) => y.year !== year);
  if (wrongYear.length) issues.unshift({ level: "error", message: `בקובץ ${wrongYear.length} שורות של שנה אחרת (${[...new Set(wrongYear.map((y) => y.year))].join(", ")}); נבחרה שנת ${year}` });
  if (!table.years.length) issues.unshift({ level: "error", message: "לא נמצאו שורות נתונים בקובץ" });

  const codes = table.authorities.map((a) => a.code);
  const [storedAuthorities, storedYears, previousYears] = await Promise.all([
    codes.length ? db.select().from(authority).where(inArray(authority.code, codes)) : [],
    codes.length ? db.select().from(authorityYear).where(and(eq(authorityYear.year, year), inArray(authorityYear.authorityCode, codes))) : [],
    db.select().from(authorityYear).where(eq(authorityYear.year, year - 1)),
  ]);
  const aByCode = new Map(storedAuthorities.map((a) => [a.code, a]));
  const yByCode = new Map(storedYears.map((y) => [y.authorityCode, y]));
  const nameOf = new Map(table.authorities.map((a) => [a.code, a.name]));

  const newAuthorities: string[] = [];
  const changedAuthorities: Report["changedAuthorities"] = [];
  for (const a of table.authorities) {
    const old = aByCode.get(a.code);
    if (!old) newAuthorities.push(a.name);
    else {
      const fields = AUTHORITY_FIELDS.filter((f) => (old[f] ?? null) !== (a[f] ?? null));
      if (fields.length) changedAuthorities.push({ name: a.name, fields: [...fields] });
    }
  }

  const yearRows = { new: 0, changed: 0, unchanged: 0 };
  const cellChanges: Report["cellChanges"] = [];
  let totalCellChanges = 0;
  for (const row of table.years.filter((y) => y.year === year)) {
    const old = yByCode.get(row.authorityCode);
    if (!old) {
      yearRows.new++;
      continue;
    }
    let changed = false;
    for (const f of FIELDS) {
      if (!(f in row)) continue;
      const after = (row[f as keyof SiteYear] as number | null | undefined) ?? null;
      const before = (old[f] as number | null) ?? null;
      if (after !== before) {
        changed = true;
        totalCellChanges++;
        if (cellChanges.length < 60) cellChanges.push({ authority: nameOf.get(row.authorityCode) ?? String(row.authorityCode), field: String(f), before, after });
      }
    }
    if (changed) yearRows.changed++;
    else yearRows.unchanged++;
  }

  const national = nationalRates(table.years.filter((y) => y.year === year) as Partial<AuthorityYearRow>[]);
  const prev = nationalRates(previousYears);
  if (national.techPct !== null && prev.techPct !== null && Math.abs(national.techPct - prev.techPct) > 4) {
    issues.push({ level: "warning", message: `שיעור בגרות הייטק ארצי ${national.techPct.toFixed(1)}% לעומת ${prev.techPct.toFixed(1)}% בשנה הקודמת. כדאי לוודא שהקובץ שלם` });
  }
  const missingLearners = table.years.filter((y) => !y.learners).length;
  if (missingLearners) issues.push({ level: "warning", message: `ב-${missingLearners} שורות אין מספר לומדים` });

  return {
    year,
    rows: table.years.length,
    newAuthorities,
    changedAuthorities,
    unpublished: table.authorities.filter((a) => !a.published).map((a) => a.name),
    yearRows,
    cellChanges,
    totalCellChanges,
    national: { ...national, prevYear: previousYears.length ? year - 1 : null, prevMath5Pct: prev.math5Pct, prevTechPct: prev.techPct },
    issues,
  };
}

export type Snapshot = {
  /** authority_year rows that existed before (replaced by the release) */
  years: AuthorityYearRow[];
  /** codes of authority_year rows the release created */
  createdYearCodes: number[];
  /** authority rows that existed before */
  authorities: AuthorityRow[];
  /** codes of authorities the release created */
  createdAuthorityCodes: number[];
};

/** Writes the table (authorities are added or updated; only the uploaded authorities' rows of this year change). Returns what is needed to undo it. */
export async function applyTable(table: SiteTable, year: number, db: Db = getDb()): Promise<Snapshot> {
  const rows = table.years.filter((y) => y.year === year);
  const codes = table.authorities.map((a) => a.code);
  return db.transaction(async (tx) => {
    const oldAuthorities = codes.length ? await tx.select().from(authority).where(inArray(authority.code, codes)) : [];
    const oldYears = codes.length ? await tx.select().from(authorityYear).where(and(eq(authorityYear.year, year), inArray(authorityYear.authorityCode, codes))) : [];
    const snapshot: Snapshot = {
      years: oldYears,
      createdYearCodes: rows.map((r) => r.authorityCode).filter((c) => !oldYears.some((o) => o.authorityCode === c)),
      authorities: oldAuthorities,
      createdAuthorityCodes: codes.filter((c) => !oldAuthorities.some((o) => o.code === c)),
    };
    for (let i = 0; i < table.authorities.length; i += 200) {
      await tx
        .insert(authority)
        .values(table.authorities.slice(i, i + 200) as SiteAuthority[])
        .onConflictDoUpdate({
          target: authority.code,
          set: {
            name: sql`excluded.name`,
            district: sql`excluded.district`,
            sector: sql`excluded.sector`,
            subSector: sql`excluded.sub_sector`,
            sizeClass: sql`excluded.size_class`,
            population: sql`excluded.population`,
            cluster: sql`excluded.cluster`,
            authorityType: sql`excluded.authority_type`,
            published: sql`excluded.published`,
          },
        });
    }
    for (let i = 0; i < rows.length; i += 200) {
      const batch = rows.slice(i, i + 200);
      await tx
        .insert(authorityYear)
        .values(batch)
        .onConflictDoUpdate({
          target: [authorityYear.authorityCode, authorityYear.year],
          set: Object.fromEntries(
            Object.keys(batch[0])
              .filter((k) => k !== "authorityCode" && k !== "year")
              .map((k) => [k, sql.raw(`excluded."${yearColumns[k as keyof typeof yearColumns].name}"`)]),
          ),
        });
    }
    return snapshot;
  });
}

/** Restores the values a release replaced and removes what it created. */
export async function undoSnapshot(snapshot: Snapshot, year: number, db: Db = getDb()): Promise<void> {
  await db.transaction(async (tx) => {
    if (snapshot.createdYearCodes.length) await tx.delete(authorityYear).where(and(eq(authorityYear.year, year), inArray(authorityYear.authorityCode, snapshot.createdYearCodes)));
    for (const row of snapshot.years) {
      await tx.update(authorityYear).set(row).where(and(eq(authorityYear.authorityCode, row.authorityCode), eq(authorityYear.year, row.year)));
    }
    for (const a of snapshot.authorities) await tx.update(authority).set(a).where(eq(authority.code, a.code));
    for (const code of snapshot.createdAuthorityCodes) {
      const [{ n }] = await tx.select({ n: sql<number>`count(*)::int` }).from(authorityYear).where(eq(authorityYear.authorityCode, code));
      if (n === 0) await tx.delete(authority).where(eq(authority.code, code));
    }
  });
}
