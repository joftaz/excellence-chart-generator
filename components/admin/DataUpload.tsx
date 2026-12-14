"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Report } from "@/lib/ingest/apply";

const btn = "h-[46px] rounded-[10px] bg-charcoal px-5 font-display text-[20px] tracking-normal text-white disabled:opacity-50";
const FIELD_LABEL: Record<string, string> = { learners: "לומדים", math5: "מתמטיקה 5", tech: "הייטק", english5: "אנגלית 5", physics5: "פיזיקה 5", cs5: "מדמ״ח 5", p550: "5-5-0", p554: "5-5-4", pEnglish4: "5-4-5" };
const fieldLabel = (f: string) => (FIELD_LABEL[f.replace(/Girls$/, "")] ?? f) + (f.endsWith("Girls") ? " (בנות)" : "");
const pct = (v: number | null) => (v === null ? "-" : `${v.toFixed(1)}%`);

export function ReportView({ report }: { report: Report }) {
  const errors = report.issues.filter((i) => i.level === "error");
  const warnings = report.issues.filter((i) => i.level === "warning");
  return (
    <div className="mt-4 flex flex-col gap-3 rounded-[10px] border border-gray-4 p-4">
      <p>נקראו {report.rows} שורות לשנת {report.year}. רשויות חדשות: {report.newAuthorities.length}. שורות חדשות: {report.yearRows.new}, ששונו: {report.yearRows.changed}, ללא שינוי: {report.yearRows.unchanged}.</p>
      <p>ממוצע ארצי בקובץ: מתמטיקה 5 יח״ל {pct(report.national.math5Pct)}, בגרות הייטק {pct(report.national.techPct)}
        {report.national.prevYear && ` (ב-${report.national.prevYear}: ${pct(report.national.prevMath5Pct)} ו-${pct(report.national.prevTechPct)})`}.</p>
      {report.unpublished.length > 0 && <p>לא יפורסמו באתר: {report.unpublished.join(", ")}.</p>}
      {report.newAuthorities.length > 0 && <p>רשויות חדשות: {report.newAuthorities.join(", ")}.</p>}
      {report.changedAuthorities.length > 0 && <p>פרטי רשות ששונו: {report.changedAuthorities.slice(0, 12).map((a) => a.name).join(", ")}{report.changedAuthorities.length > 12 ? ` ועוד ${report.changedAuthorities.length - 12}` : ""}.</p>}
      {errors.map((i, n) => <p key={n} role="alert" className="text-[#b42318]">שגיאה: {i.message}</p>)}
      {warnings.map((i, n) => <p key={n} className="text-[#9a6700]">שים לב: {i.message}</p>)}
      {report.totalCellChanges > 0 && (
        <details>
          <summary className="cursor-pointer underline">{report.totalCellChanges} ערכים ישתנו (מוצגים {report.cellChanges.length} הראשונים)</summary>
          <ul className="mt-2 max-h-[300px] overflow-y-auto text-[16px]">
            {report.cellChanges.map((c, n) => <li key={n}>{c.authority}, {fieldLabel(c.field)}: {c.before ?? "-"} ← {c.after ?? "-"}</li>)}
          </ul>
        </details>
      )}
    </div>
  );
}

export function DataUpload({ year, draft }: { year: number; draft: { id: number; sourceName: string | null; report: Report } | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");

  async function call(url: string, init?: RequestInit) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(url, init);
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? "הפעולה נכשלה");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "הפעולה נכשלה");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          void call("/api/admin/data", { method: "POST", body: new FormData(form) }).then(() => {
            form.reset();
            setFileName("");
          });
        }}
        className="flex flex-wrap items-end gap-3"
      >
        <input type="hidden" name="year" value={year} />
        <div className="flex w-full flex-col gap-2">
          <span>קובץ xlsx (הגיליון «פלט - טבלה לאתר», או כל קובץ הכלי)</span>
          <div className="flex flex-wrap items-center gap-3">
            <input id="data-file" name="file" type="file" accept=".xlsx" required className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} />
            <label htmlFor="data-file" className="inline-flex h-[40px] cursor-pointer items-center rounded-[10px] border-2 border-black bg-white px-4 text-[16px]">1. בחירת קובץ</label>
            <span className="min-w-0 break-all text-[16px] text-gray-text">{fileName || "לא נבחר קובץ"}</span>
            <button type="submit" disabled={busy || !fileName} className={btn}>{busy ? "בודק…" : "2. העלאה ובדיקה"}</button>
          </div>
        </div>
      </form>
      <p className="mt-2 text-[16px] text-gray-text">אפשר להעלות רק חלק מהרשויות: רשויות שלא בקובץ לא משתנות. עד 4MB.</p>
      {error && <p role="alert" className="mt-3 text-[#b42318]">{error}</p>}

      {draft && (
        <div className="mt-6">
          <h3 className="font-display text-[24px] font-normal tracking-normal">טיוטה: {draft.sourceName}</h3>
          <ReportView report={draft.report} />
          <div className="mt-4 flex gap-3">
            <button type="button" disabled={busy || draft.report.issues.some((i) => i.level === "error")} onClick={() => void call(`/api/admin/data/${draft.id}/publish`, { method: "POST" })} className={btn}>פרסום באתר</button>
            <button type="button" disabled={busy} onClick={() => void call(`/api/admin/data/${draft.id}/cancel`, { method: "POST" })} className="h-[46px] rounded-[10px] border-2 border-black px-5">ביטול</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function UndoButton({ id }: { id: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          if (!confirm("לבטל את הפרסום ולהחזיר את הנתונים הקודמים?")) return;
          setBusy(true);
          const res = await fetch(`/api/admin/data/${id}/undo`, { method: "POST" });
          const body = await res.json().catch(() => ({}));
          setBusy(false);
          if (!res.ok) return setError(body.error ?? "הפעולה נכשלה");
          router.refresh();
        }}
        className="underline disabled:opacity-50"
      >
        ביטול הפרסום
      </button>
      {error && <span role="alert" className="ms-3 text-[#b42318]">{error}</span>}
    </>
  );
}
