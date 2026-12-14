import { aggregate, genderShareSeries, latestYears, series, type Gender, type Subject, type YearCounts } from "./metrics";

// Pure helpers of the explorer (research tool): views, place colours, district totals, chart lines.

export type GenderView = "all" | "girls" | "boys" | "compare";
export const GENDER_VIEWS: { id: GenderView; label: string }[] = [
  { id: "all", label: "כלל הזכאים" },
  { id: "girls", label: "תלמידות בלבד" },
  { id: "boys", label: "תלמידים בלבד" },
  { id: "compare", label: "גרף השוואתי" },
];
export const GENDER_LABEL: Partial<Record<Gender, string>> = { girls: "תלמידות", boys: "תלמידים" };

/** The explorer compares at most this many local authorities. */
export const MAX_AUTHORITIES = 3;
/** Colours of the (up to 3) chosen authorities, in the order they were picked (Figma dots). */
export const AUTHORITY_COLORS = ["#f59a2a", "#6b95d6", "#2f9e17"];
/** Colours of the districts' lines. */
export const DISTRICT_COLORS: Record<string, string> = {
  מרכז: "#86b14a",
  "תל אביב": "#f59a2a",
  חיפה: "#6b95d6",
  צפון: "#8a1c6b",
  דרום: "#8a90a0",
  ירושלים: "#d38b9c",
  התיישבותי: "#2d2d3a",
};
/** First tab: compare the educational districts, or city authorities against regional councils. */
export type DistrictGroup = "district" | "type";
export const GROUP_OPTIONS: { id: DistrictGroup; label: string }[] = [
  { id: "district", label: "מחוזות" },
  { id: "type", label: "ר.עירוניות/מ. אזוריות" },
];
export const TYPE_LABEL = { city: "רשויות מקומיות", regional: "מועצות אזוריות" } as const;
export const TYPE_COLORS: Record<string, string> = { [TYPE_LABEL.city]: "#86b14a", [TYPE_LABEL.regional]: "#f59a2a" };
export const FALLBACK_COLOR = "#6a7282";

/** Sums the raw counts of all rows that belong to one district, per year (rates are computed later, never averaged). */
export function districtRows(rows: (YearCounts & { district: string })[]): Record<string, YearCounts[]> {
  const byDistrict = new Map<string, Map<number, YearCounts[]>>();
  for (const row of rows) {
    const years = byDistrict.get(row.district) ?? new Map<number, YearCounts[]>();
    years.set(row.year, [...(years.get(row.year) ?? []), row]);
    byDistrict.set(row.district, years);
  }
  const out: Record<string, YearCounts[]> = {};
  for (const [district, years] of byDistrict) {
    out[district] = [...years.entries()].sort(([a], [b]) => a - b).map(([year, list]) => aggregate(list, year));
  }
  return out;
}

export type Place = { key: string; label: string; color: string; rows: YearCounts[] };

export type PlaceLine = {
  key: string;
  label: string;
  color: string;
  dashed: boolean;
  chipLabel?: string;
  points: (number | null)[];
};

/** One line per place; the comparison view gives each place a solid (girls) and a dashed (boys) line. */
export function placeLines(places: Place[], years: number[], subject: Subject, view: GenderView): PlaceLine[] {
  const genders: Gender[] = view === "compare" ? ["girls", "boys"] : [view];
  return places.flatMap((p) =>
    genders.map((g) => {
      const compare = view === "compare";
      // The comparison view shows each gender's share of those who reached the subject (girls + boys = 100%).
      const byYear = new Map((compare ? genderShareSeries(p.rows, subject, g as "girls" | "boys") : series(p.rows, subject, g)).map((s) => [s.year, s.value]));
      return {
        key: `${p.key}-${g}`,
        label: compare ? `${p.label}, ${GENDER_LABEL[g]}` : p.label,
        color: p.color,
        dashed: compare && g === "boys",
        // The tooltip names the place (and the group in the comparison view)
        chipLabel: compare ? `${p.label} · ${GENDER_LABEL[g]}` : p.label,
        points: years.map((y) => byYear.get(y) ?? null),
      };
    }),
  );
}

/** The years to draw: the latest `count` years present in any of the places (the design shows 2014-2024). */
export function yearsOf(places: Place[], count = 11): number[] {
  return latestYears(places.flatMap((p) => p.rows), count);
}

// --- State in the URL, so a view can be shared and the download matches what is on screen ---

export type ExplorerTab = "district" | "authority";
export type ExplorerState = { tab: ExplorerTab; group: DistrictGroup; subject: Subject; view: GenderView; codes: number[]; hidden: string[] };

export const SUBJECT_OPTIONS: { id: Subject; label: string }[] = [
  { id: "tech", label: "בגרות הייטק" },
  { id: "math", label: "מתמטיקה 5 יח״ל" },
  { id: "physics", label: "פיזיקה 5 יח״ל" },
  { id: "cs", label: "מדמ״ח 5 יח״ל" },
];

export function parseState(params: Record<string, string | string[] | undefined>): ExplorerState {
  const one = (k: string) => (Array.isArray(params[k]) ? params[k]![0] : params[k]) ?? "";
  const pick = <T extends string>(v: string, allowed: readonly T[], fallback: T): T => (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
  return {
    tab: pick(one("tab"), ["district", "authority"], "district"),
    group: pick(one("group"), GROUP_OPTIONS.map((g) => g.id), "district"),
    subject: pick(one("subject"), SUBJECT_OPTIONS.map((s) => s.id), "tech"),
    view: pick(one("view"), GENDER_VIEWS.map((v) => v.id), "all"),
    codes: [...new Set(one("authorities").split(",").filter((c) => /^\d+$/.test(c)).map(Number))].slice(0, MAX_AUTHORITIES),
    hidden: one("hide").split(",").filter(Boolean),
  };
}

export function toQuery(s: ExplorerState): string {
  const q = new URLSearchParams();
  if (s.tab !== "district") q.set("tab", s.tab);
  if (s.group !== "district") q.set("group", s.group);
  if (s.subject !== "tech") q.set("subject", s.subject);
  if (s.view !== "all") q.set("view", s.view);
  if (s.codes.length) q.set("authorities", s.codes.join(","));
  if (s.hidden.length) q.set("hide", s.hidden.join(","));
  const str = q.toString();
  return str ? `?${str}` : "";
}
