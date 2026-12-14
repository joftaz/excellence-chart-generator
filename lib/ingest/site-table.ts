import type { CountField, CountKey } from "@/lib/data/columns";

/**
 * Parser for the sheet "פלט - טבלה לאתר" of the annual update tool (one row per authority, one year per file).
 * This is the standard upload format from 2025 on. Columns are found by header text, not by position,
 * so the tool may add or move columns without breaking the import.
 */

export type SiteAuthority = {
  code: number;
  name: string;
  district: string;
  sector: string;
  subSector: string | null;
  sizeClass: string | null;
  population: number | null;
  cluster: number | null;
  /** "city" | "regional" | null */
  authorityType: "city" | "regional" | null;
  published: boolean;
};

export type SiteYear = { authorityCode: number; year: number } & Partial<Record<CountField, number | null>>;
export type SiteIssue = { row: number; message: string };
export type SiteTable = { authorities: SiteAuthority[]; years: SiteYear[]; issues: SiteIssue[] };

type Cell = unknown;

const clean = (v: Cell): string | null => {
  if (v === null || v === undefined || typeof v === "object") return null;
  const s = String(v).replace(/\s+/g, " ").trim();
  return s === "" ? null : s;
};

const num = (v: Cell): number | null => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const s = clean(v);
  if (s === null || s.startsWith("#")) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

const bool = (v: Cell): boolean => {
  if (typeof v === "boolean") return v;
  const s = clean(v)?.toLowerCase();
  return !(s === "false" || s === "לא" || s === "0");
};

/** Which count a header belongs to; null for rates, shares, helper and potential columns. */
export function countOf(header: string): { key: CountKey; girls: boolean } | null {
  const h = header.replace(/\s+/g, " ").replace(/״/g, '"').trim();
  if (/^(שיעור|חלק|סימון|מספר נתונים|מספר סטיות|פירוט)/.test(h) || h.includes("פוטנציאל")) return null;
  const girls = /\s*-\s*בנות$/.test(h);
  const base = h.replace(/\s*-\s*בנות$/, "");
  const key = ((): CountKey | null => {
    if (base === 'לומדים בי"ב') return "learners";
    if (base.startsWith("5-5-0 -")) return "p550";
    if (base.startsWith("5-5-4 -")) return "p554";
    if (base.includes('אנגלית 4 יח"ל') && base.includes("מתמטיקה 5")) return "pEnglish4";
    if (base.includes("ומתמטיקה 5") && base.includes("פיסיקה או מדעי המחשב") && !base.includes("ולא")) return "tech";
    if (base.startsWith("זכאים לבגרות שנבחנו באנגלית ברמה של 5")) return "english5";
    if (base.startsWith("זכאים לבגרות שנבחנו במתמטיקה ברמה של 5")) return "math5";
    if (base.startsWith("זכאים לבגרות שנבחנו בפיסיקה ברמה של 5")) return "physics5";
    if (base.startsWith("זכאים לבגרות שנבחנו במדעי המחשב ברמה של 5")) return "cs5";
    return null;
  })();
  return key ? { key, girls } : null;
}

/** The tool writes "עירונית" or "מועצה אזורית" (an authority without a municipal status is left empty). */
export function typeOf(v: string | null): "city" | "regional" | null {
  if (!v) return null;
  if (v.includes("אזורית")) return "regional";
  return v.includes("עירונית") ? "city" : null;
}

const IDENTITY = {
  year: (h: string) => h.includes("מחזור סיום"),
  district: (h: string) => h.startsWith("מחוז חינוך"),
  code: (h: string) => h.startsWith("סמל רשות מקומית"),
  name: (h: string) => h.startsWith("שם רשות"),
  published: (h: string) => h.startsWith("פרסום רשות"),
  authorityType: (h: string) => h.startsWith("סוג רשות"),
  sector: (h: string) => h === "מגזר",
  subSector: (h: string) => h === "תת מגזר",
  sizeClass: (h: string) => h.startsWith("גודל יישוב"),
  population: (h: string) => h.startsWith("מספר תושבים"),
  cluster: (h: string) => h.startsWith("אשכול"),
};

/** Rows of the sheet, first row = header. Row numbers in issues are 1-based sheet rows. */
export function parseSiteTable(rows: Cell[][]): SiteTable {
  const [header = [], ...data] = rows;
  const heads = header.map((h) => (clean(h) ?? "").replace(/\s+/g, " "));
  const at = (test: (h: string) => boolean) => heads.findIndex(test);

  const idx = Object.fromEntries(Object.entries(IDENTITY).map(([k, test]) => [k, at(test)])) as Record<keyof typeof IDENTITY, number>;
  const required: (keyof typeof IDENTITY)[] = ["year", "district", "code", "name", "sector"];
  const missing = required.filter((k) => idx[k] < 0);
  if (missing.length) throw new Error(`Unexpected table layout: no column found for ${missing.join(", ")}`);

  const counts: { index: number; field: CountField }[] = [];
  heads.forEach((h, index) => {
    const c = countOf(h);
    if (c) counts.push({ index, field: (c.girls ? `${c.key}Girls` : c.key) as CountField });
  });
  const seen = new Set(counts.map((c) => c.field));
  for (const need of ["learners", "learnersGirls", "math5", "math5Girls", "tech", "techGirls"] as CountField[]) {
    if (!seen.has(need)) throw new Error(`Unexpected table layout: no column found for ${need}`);
  }

  const issues: SiteIssue[] = [];
  const authorities = new Map<number, SiteAuthority>();
  const years = new Map<string, SiteYear>();

  data.forEach((row, i) => {
    const sheetRow = i + 2;
    if (!row || row.every((c) => clean(c) === null)) return;
    const year = num(row[idx.year]);
    const code = num(row[idx.code]);
    const name = clean(row[idx.name]);
    if (year === null || !Number.isInteger(year)) return void issues.push({ row: sheetRow, message: "missing or invalid year" });
    if (code === null || !Number.isInteger(code)) return void issues.push({ row: sheetRow, message: "missing or invalid authority code" });
    if (!name) return void issues.push({ row: sheetRow, message: `authority ${code}: missing name` });

    const key = `${code}:${year}`;
    if (years.has(key)) issues.push({ row: sheetRow, message: `duplicate authority ${code} year ${year}; last row wins` });

    const record: SiteYear = { authorityCode: code, year };
    for (const { index, field } of counts) {
      const value = num(row[index]);
      if (value !== null && (value < 0 || !Number.isInteger(value))) {
        issues.push({ row: sheetRow, message: `${name}: invalid count in "${heads[index]}": ${String(row[index])}` });
        continue;
      }
      record[field] = value;
    }
    // A girls count above its total is a source error; keep the total, drop nothing silently.
    for (const k of ["learners", "english5", "math5", "physics5", "cs5", "tech", "p550", "p554", "pEnglish4"] as CountKey[]) {
      const total = record[k];
      const girls = record[`${k}Girls` as CountField];
      if (typeof total === "number" && typeof girls === "number" && girls > total) issues.push({ row: sheetRow, message: `${name} ${year}: girls (${girls}) above total (${total}) in ${k}` });
    }
    years.set(key, record);

    const sub = idx.subSector >= 0 ? clean(row[idx.subSector]) : null;
    const cluster = idx.cluster >= 0 ? num(row[idx.cluster]) : null;
    authorities.set(code, {
      code,
      name,
      district: clean(row[idx.district]) ?? "",
      sector: clean(row[idx.sector]) ?? "",
      subSector: sub && sub !== "0" ? sub : null,
      sizeClass: idx.sizeClass >= 0 ? clean(row[idx.sizeClass]) : null,
      population: idx.population >= 0 ? num(row[idx.population]) : null,
      // Cluster 0 means "unknown" in the source
      cluster: cluster && cluster > 0 ? cluster : null,
      authorityType: idx.authorityType >= 0 ? typeOf(clean(row[idx.authorityType])) : null,
      published: idx.published >= 0 ? bool(row[idx.published]) : true,
    });
  });

  for (const a of authorities.values()) if (!a.district || !a.sector) issues.push({ row: 0, message: `authority ${a.code} ${a.name}: missing district or sector` });
  return { authorities: [...authorities.values()], years: [...years.values()], issues };
}
