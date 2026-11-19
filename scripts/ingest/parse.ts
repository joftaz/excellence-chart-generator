import { COUNT_COLUMNS, IDENTITY_COLUMNS, type CountField } from "@/lib/data/columns";

export type ParsedAuthority = {
  code: number;
  name: string;
  district: string;
  sector: string;
  subSector: string | null;
  sizeClass: string | null;
  population: number | null;
  cluster: number | null;
};

export type ParsedYear = { authorityCode: number; year: number } & Partial<Record<CountField, number | null>>;

export type Issue = { row: number; message: string };

export type ParseResult = {
  authorities: ParsedAuthority[];
  years: ParsedYear[];
  issues: Issue[];
};

type Cell = unknown;

const clean = (v: Cell): string | null => {
  if (v === null || v === undefined) return null;
  const s = String(v).replace(/\s+/g, " ").trim();
  return s === "" ? null : s;
};

const num = (v: Cell): number | null => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const s = clean(v);
  if (s === null || s.startsWith("#")) return null; // #N/A, #DIV/0!
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

/** Throws if the header row no longer matches the expected workbook layout. */
export function validateHeader(header: Cell[]): void {
  const problems: string[] = [];
  for (const [field, { index, includes }] of Object.entries(IDENTITY_COLUMNS)) {
    if (!String(header[index] ?? "").includes(includes)) {
      problems.push(`column ${index} (${field}) should contain "${includes}", got "${header[index] ?? ""}"`);
    }
  }
  for (const { index, key, girls, includes } of COUNT_COLUMNS) {
    const h = String(header[index] ?? "").replace(/\s+/g, " ").trim();
    const isRate = h.startsWith("שיעור");
    const isGirls = /בנות$/.test(h);
    if (!h.includes(includes) || isRate || isGirls !== girls) {
      problems.push(`column ${index} (${key}${girls ? " girls" : ""}) does not match "${includes}": "${h}"`);
    }
  }
  if (problems.length) throw new Error(`Unexpected workbook layout:\n  ${problems.join("\n  ")}`);
}

/**
 * Parse rows of the "2014 - 2024" tab (first row = header). Row numbers in issues are 1-based sheet rows.
 * Authority attributes (name, cluster, population…) are taken from the latest year of each authority.
 */
export function parseRows(rows: Cell[][]): ParseResult {
  const [header, ...data] = rows;
  validateHeader(header);

  const issues: Issue[] = [];
  const years = new Map<string, ParsedYear>();
  const authorities = new Map<number, { year: number; value: ParsedAuthority }>();
  const I = IDENTITY_COLUMNS;

  data.forEach((row, i) => {
    const sheetRow = i + 2;
    if (!row || row.every((c) => clean(c) === null)) return;

    const year = num(row[I.year.index]);
    const code = num(row[I.code.index]);
    const name = clean(row[I.name.index]);
    if (year === null || !Number.isInteger(year)) return void issues.push({ row: sheetRow, message: "missing or invalid year" });
    if (code === null || !Number.isInteger(code)) return void issues.push({ row: sheetRow, message: "missing or invalid authority code" });
    if (!name) return void issues.push({ row: sheetRow, message: `authority ${code}: missing name` });

    const key = `${code}:${year}`;
    if (years.has(key)) issues.push({ row: sheetRow, message: `duplicate authority ${code} year ${year}; last row wins` });

    const record: ParsedYear = { authorityCode: code, year };
    for (const { index, key: countKey, girls } of COUNT_COLUMNS) {
      const raw = row[index];
      const value = num(raw);
      if (value !== null && (value < 0 || !Number.isInteger(value))) {
        issues.push({ row: sheetRow, message: `${name} ${year}: invalid count in column ${index}: ${String(raw)}` });
        continue;
      }
      record[(girls ? `${countKey}Girls` : countKey) as CountField] = value;
    }
    years.set(key, record);

    const subSector = clean(row[I.subSector.index]);
    const previous = authorities.get(code);
    if (!previous || previous.year <= year) {
      authorities.set(code, {
        year,
        value: {
          code,
          name,
          district: clean(row[I.district.index]) ?? "",
          sector: clean(row[I.sector.index]) ?? "",
          subSector: subSector && subSector !== "0" && subSector !== "0.0" ? subSector : null,
          sizeClass: clean(row[I.sizeClass.index]),
          population: num(row[I.population.index]),
          cluster: num(row[I.cluster.index]),
        },
      });
    }
  });

  for (const { value } of authorities.values()) {
    if (!value.district || !value.sector) issues.push({ row: 0, message: `authority ${value.code} ${value.name}: missing district or sector` });
  }

  return { authorities: [...authorities.values()].map((a) => a.value), years: [...years.values()], issues };
}
