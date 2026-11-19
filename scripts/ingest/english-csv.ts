export type EnglishPotential = { name: string; total: number | null; girls: number | null };

const COL_NAME = 0;
const COL_TOTAL = 16; // "5-5-0 - מספר כולל ללא אנגלית"
const COL_GIRLS = 17; // "5-5-0 - ללא אנגלית - בנות"

const toNum = (s: string | undefined): number | null => {
  const t = (s ?? "").trim();
  if (t === "" || t.startsWith("#")) return null; // #N/A, #DIV/0!
  const n = Number(t);
  return Number.isInteger(n) && n >= 0 ? n : null;
};

/** Minimal CSV reader (handles quoted fields) for data/2024/authorities-2024.csv. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((f) => f !== "")) rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export function parseEnglishCsv(text: string): EnglishPotential[] {
  const [header, ...rows] = parseCsv(text.replace(/^﻿/, ""));
  if (!String(header?.[COL_TOTAL] ?? "").includes("ללא אנגלית")) {
    throw new Error(`Unexpected CSV layout: column ${COL_TOTAL} is "${header?.[COL_TOTAL] ?? ""}"`);
  }
  return rows.map((r) => ({ name: r[COL_NAME].replace(/\s+/g, " ").trim(), total: toNum(r[COL_TOTAL]), girls: toNum(r[COL_GIRLS]) }));
}
