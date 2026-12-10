"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const btn = "h-[46px] rounded-[10px] bg-charcoal px-5 font-display text-[20px] tracking-normal text-white disabled:opacity-50";

async function upload(body: FormData): Promise<string | null> {
  const res = await fetch("/api/admin/files", { method: "POST", body });
  if (res.ok) return null;
  return (await res.json().catch(() => ({}))).error ?? "ההעלאה נכשלה";
}

/** One of the 8 summary graphs: current image (or the shipped one) and a replace control. */
export function GraphSlot({ year, slot, title, currentId }: { year: number; slot: string; title: string; currentId: number | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <li className="flex flex-col gap-2 rounded-[10px] border border-gray-4 p-3">
      <strong className="font-normal">{title}</strong>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={currentId ? `/api/files/${currentId}` : `/rankings/${slot}.webp`} alt={title} className="h-[130px] w-full rounded bg-sky object-contain" />
      <p className="text-[16px] text-gray-text">{currentId ? `הועלה לשנת ${year}` : "טרם הועלה לשנה זו (מוצג הגרף הקיים באתר)"}</p>
      <label className="text-[16px]">
        <span className="sr-only">החלפת הגרף {title}</span>
        <input
          type="file"
          accept="image/*"
          disabled={busy}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setBusy(true);
            setError("");
            const body = new FormData();
            body.set("year", String(year));
            body.set("kind", "graph");
            body.set("slot", slot);
            body.set("file", file);
            const err = await upload(body);
            setBusy(false);
            if (err) setError(err);
            else router.refresh();
          }}
          className="max-w-full"
        />
      </label>
      {busy && <p>מעלה…</p>}
      {error && <p role="alert" className="text-[#b42318]">{error}</p>}
    </li>
  );
}

export function MaterialUpload({ year, slots }: { year: number; slots: { slot: string; label: string }[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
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
          router.refresh();
        }
      }}
      className="flex flex-wrap items-end gap-3"
    >
      <input type="hidden" name="year" value={year} />
      <input type="hidden" name="kind" value="material" />
      <label className="flex flex-col gap-1">מה זה
        <select name="slot" className="h-[46px] rounded-[10px] border-2 border-black bg-white px-3">
          {slots.map((s) => <option key={s.slot} value={s.slot}>{s.label}</option>)}
          <option value="">אחר (נשמר לשנה, בלי קישור באתר)</option>
        </select>
      </label>
      <label className="flex flex-col gap-1">שם לתצוגה (לא חובה)
        <input name="name" className="h-[46px] rounded-[10px] border-2 border-black px-3" />
      </label>
      <label className="flex flex-col gap-1">קובץ
        <input name="file" type="file" required className="max-w-full" />
      </label>
      <button type="submit" disabled={busy} className={btn}>{busy ? "מעלה…" : "העלאה"}</button>
      {error && <p role="alert" className="w-full text-[#b42318]">{error}</p>}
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
