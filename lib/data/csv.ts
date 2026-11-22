import type { AuthorityRow, AuthorityYearRow } from "@/db/schema";
import { girlsSharePct, ratePct, SUBJECT_KEY, type Gender, type Subject } from "./metrics";
import { SUBJECTS } from "@/lib/subjects";

const GENDERS: { id: Gender; label: string }[] = [
  { id: "all", label: "כלל התלמידים" },
  { id: "boys", label: "תלמידים" },
  { id: "girls", label: "תלמידות" },
];

const POTENTIAL = [
  { key: "p550", label: "פוטנציאל: ללא פיזיקה/מדמ״ח" },
  { key: "p554", label: "פוטנציאל: ללא 5 יח״ל מתמטיקה" },
  { key: "pEnglish4", label: "פוטנציאל: ללא 5 יח״ל אנגלית" },
] as const;

export const cell = (v: number | string | null | undefined): string => {
  if (v === null || v === undefined) return "";
  const s = typeof v === "number" ? String(Math.round(v * 10) / 10) : v;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** The numbers shown on the authority page, one row per year (UTF-8 with BOM so Excel reads Hebrew). */
export function authorityCsv(auth: AuthorityRow, rows: AuthorityYearRow[]): string {
  const header = ["שנה", "רשות מקומית"];
  for (const s of SUBJECTS) for (const g of GENDERS) header.push(`${s.label} - שיעור זכאים (%) - ${g.label}`);
  for (const s of SUBJECTS) header.push(`${s.label} - מספר זכאים`, `${s.label} - מתוכם תלמידות`, `${s.label} - שיעור תלמידות מהזכאים (%)`);
  for (const p of POTENTIAL) header.push(`${p.label} - סה״כ`, `${p.label} - תלמידות`);

  const lines = [header.map(cell).join(",")];
  for (const row of [...rows].sort((a, b) => a.year - b.year)) {
    const out: (number | string | null)[] = [row.year, auth.name];
    for (const s of SUBJECTS) for (const g of GENDERS) out.push(ratePct(row, SUBJECT_KEY[s.id as Subject], g.id));
    for (const s of SUBJECTS) {
      const key = SUBJECT_KEY[s.id as Subject];
      out.push(row[key], row[`${key}Girls`], girlsSharePct(row, key));
    }
    for (const p of POTENTIAL) out.push(row[p.key], row[`${p.key}Girls`]);
    lines.push(out.map(cell).join(","));
  }
  return "﻿" + lines.join("\r\n") + "\r\n";
}
