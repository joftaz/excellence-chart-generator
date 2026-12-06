import { COUNT_KEYS, type CountKey } from "./columns";

// All rates are computed here from raw counts; nothing derived is stored in the DB.

export type Gender = "all" | "girls" | "boys";
export type Subject = "math" | "tech" | "physics" | "cs";

export const SUBJECT_KEY: Record<Subject, CountKey> = {
  math: "math5",
  tech: "tech",
  physics: "physics5",
  cs: "cs5",
};

/** Raw counts of one authority (or group) in one year; null = unknown. */
export type YearCounts = { year: number } & Partial<Record<CountKey | `${CountKey}Girls`, number | null>>;

const girlsKey = (key: CountKey) => `${key}Girls` as const;

/** Count for a gender slice. Boys = total − girls. */
export function countFor(row: YearCounts, key: CountKey, gender: Gender): number | null {
  const total = row[key] ?? null;
  const girls = row[girlsKey(key)] ?? null;
  if (gender === "all") return total;
  if (gender === "girls") return girls;
  return total === null || girls === null ? null : total - girls;
}

/** Share (0-100) of the 12th-grade learners of that gender slice who reached `key`. */
export function ratePct(row: YearCounts, key: CountKey, gender: Gender): number | null {
  const n = countFor(row, key, gender);
  const learners = countFor(row, "learners", gender);
  if (n === null || learners === null || learners <= 0) return null;
  return (n / learners) * 100;
}

export type SeriesPoint = { year: number; value: number | null };

/** One value per year, ascending; a missing year or unknown value is null (drawn as a gap). */
export function series(rows: YearCounts[], subject: Subject, gender: Gender): SeriesPoint[] {
  return [...rows]
    .sort((a, b) => a.year - b.year)
    .map((row) => ({ year: row.year, value: ratePct(row, SUBJECT_KEY[subject], gender) }));
}

/** Girls' share (0-100) among those who reached `key`. */
export function girlsSharePct(row: YearCounts, key: CountKey): number | null {
  const total = row[key] ?? null;
  const girls = row[girlsKey(key)] ?? null;
  if (total === null || girls === null || total <= 0) return null;
  return (girls / total) * 100;
}

/** Girls' and boys' shares (0-100) of those who reached the subject; the two always add up to 100. */
export function genderShareSeries(rows: YearCounts[], subject: Subject, gender: "girls" | "boys"): SeriesPoint[] {
  return [...rows]
    .sort((a, b) => a.year - b.year)
    .map((row) => {
      const girls = girlsSharePct(row, SUBJECT_KEY[subject]);
      return { year: row.year, value: girls === null ? null : gender === "girls" ? girls : 100 - girls };
    });
}

/** Sum counts of several authorities (for district / sector / national aggregates). */
export function aggregate(rows: YearCounts[], year: number): YearCounts {
  const out: YearCounts = { year };
  for (const key of COUNT_KEYS) {
    for (const field of [key, girlsKey(key)] as const) {
      const values = rows.map((r) => r[field]).filter((v): v is number => typeof v === "number");
      out[field] = values.length ? values.reduce((a, b) => a + b, 0) : null;
    }
  }
  return out;
}

/** The latest `count` years present in `rows` (ascending). */
export function latestYears(rows: { year: number }[], count: number): number[] {
  return [...new Set(rows.map((r) => r.year))].sort((a, b) => a - b).slice(-count);
}
