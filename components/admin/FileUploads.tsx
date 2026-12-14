"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

const btn = "inline-flex h-[46px] cursor-pointer items-center justify-center rounded-[10px] bg-charcoal px-5 font-display text-[20px] tracking-normal text-white disabled:cursor-not-allowed disabled:opacity-50";
const btnOutline = "inline-flex h-[40px] cursor-pointer items-center justify-center rounded-[10px] border-2 border-black bg-white px-4 text-[16px]";

export type UploadedFile = { id: number; name: string; size: number; mime: string };

const kb = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)}MB` : `${Math.max(1, Math.round(n / 1024))}KB`);

async function upload(body: FormData): Promise<string | null> {
  const res = await fetch("/api/admin/files", { method: "POST", body });
  if (res.ok) return null;
  return (await res.json().catch(() => ({}))).error ?? "ההעלאה נכשלה";
}

/** One of the 8 summary graphs: clear status, a visible upload button and a clickable preview of the uploaded file. */
export function GraphSlot({ year, slot, title, file }: { year: number; slot: string; title: string; file: UploadedFile | null }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onPick(f: File | undefined) {
    if (!f) return;
    setBusy(true);
    setError("");
    const body = new FormData();
    body.set("year", String(year));
    body.set("kind", "graph");
    body.set("slot", slot);
    body.set("file", f);
    const err = await upload(body);
    setBusy(false);
    if (input.current) input.current.value = "";
    if (err) setError(err);
    else router.refresh();
  }

  return (
    <li className="flex flex-col gap-3 rounded-[10px] border border-gray-4 p-3">
      <div className="flex items-start justify-between gap-2">
        <strong className="font-normal">{title}</strong>
        <span className={`shrink-0 rounded-full px-2 text-[14px] leading-6 ${file ? "bg-[#e6f4ea] text-[#137333]" : "bg-[#fdecea] text-[#b42318]"}`}>{file ? "הועלה" : "לא הועלה"}</span>
      </div>

      {file ? (
        <a href={`/api/files/${file.id}`} target="_blank" rel="noreferrer" title="לחיצה לפתיחת התצוגה המלאה" className="block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/files/${file.id}`} alt={`תצוגה מקדימה: ${title}`} className="h-[150px] w-full rounded bg-sky object-contain" />
          <span className="mt-1 block text-[14px] text-gray-text underline">לחיצה להגדלה</span>
        </a>
      ) : (
        <div className="grid h-[150px] place-items-center rounded border-2 border-dashed border-gray-4 px-3 text-center text-[16px] text-gray-text">
          עדיין לא הועלה קובץ לשנת {year}
        </div>
      )}

      {file && <p className="break-all text-[14px] text-gray-text">{file.name} · {kb(file.size)}</p>}

      <input ref={input} type="file" accept="image/*" disabled={busy} onChange={(e) => void onPick(e.target.files?.[0])} className="sr-only" id={`graph-${slot}`} />
      <label htmlFor={`graph-${slot}`} className={`${file ? btnOutline : btn} ${busy ? "pointer-events-none opacity-50" : ""}`}>
        {busy ? "מעלה…" : file ? "החלפת קובץ" : "העלאת קובץ"}
      </label>
      {error && <p role="alert" className="text-[#b42318]">{error}</p>}
    </li>
  );
}

export function MaterialUpload({ year, slots }: { year: number; slots: { slot: string; label: string }[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        setBusy(true);
        setError("");
        const err = await upload(new FormData(form));
        setBusy(false);
        if (err) setError(err);
        else {
          form.reset();
          setFileName("");
          router.refresh();
        }
      }}
      className="flex flex-col gap-4 rounded-[10px] border border-gray-4 p-4"
    >
      <input type="hidden" name="year" value={year} />
      <input type="hidden" name="kind" value="material" />
      <div className="flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1">מה הקובץ
          <select name="slot" className="h-[46px] rounded-[10px] border-2 border-black bg-white px-3">
            {slots.map((s) => <option key={s.slot} value={s.slot}>{s.label}</option>)}
            <option value="">אחר (נשמר לשנה, בלי קישור באתר)</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">שם לתצוגה (לא חובה)
          <input name="name" className="h-[46px] rounded-[10px] border-2 border-black px-3" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input id="material-file" name="file" type="file" required className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} />
        <label htmlFor="material-file" className={btnOutline}>1. בחירת קובץ</label>
        <span className="min-w-0 break-all text-[16px] text-gray-text">{fileName || "לא נבחר קובץ"}</span>
      </div>
      <div>
        <button type="submit" disabled={busy || !fileName} className={btn}>{busy ? "מעלה…" : "2. העלאה"}</button>
      </div>
      {error && <p role="alert" className="text-[#b42318]">{error}</p>}
    </form>
  );
}

export function DeleteFile({ id, name }: { id: number; name: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        if (!confirm(`למחוק את ${name}?`)) return;
        await fetch(`/api/admin/files/${id}`, { method: "DELETE" });
        router.refresh();
      }}
      className="underline"
    >
      מחיקה
    </button>
  );
}
