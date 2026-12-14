"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

type A = { code: number; name: string; published: boolean };
const btn = "h-[46px] rounded-[10px] bg-charcoal px-5 font-display text-[20px] tracking-normal text-white disabled:opacity-50";

async function post(body: unknown): Promise<string | null> {
  const res = await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return res.ok ? null : ((await res.json().catch(() => ({}))).error ?? "השמירה נכשלה");
}

export function ExplorerDefaults({ authorities, defaults }: { authorities: A[]; defaults: number[] }) {
  const router = useRouter();
  const published = authorities.filter((a) => a.published);
  const [codes, setCodes] = useState<string[]>([0, 1, 2].map((i) => String(defaults[i] ?? "")));
  const [msg, setMsg] = useState("");
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {codes.map((c, i) => (
          <label key={i} className="flex flex-col gap-1">רשות {i + 1}
            <select value={c} onChange={(e) => setCodes((prev) => prev.map((x, j) => (j === i ? e.target.value : x)))} className="h-[46px] min-w-[200px] rounded-[10px] border-2 border-black bg-white px-3">
              <option value="">(לא נבחרה)</option>
              {published.map((a) => <option key={a.code} value={a.code}>{a.name}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-4">
        <button type="button" className={btn} onClick={async () => { const err = await post({ explorerDefaults: codes.filter(Boolean).map(Number) }); setMsg(err ?? "נשמר"); router.refresh(); }}>שמירה</button>
        <button type="button" className="underline" onClick={async () => { setCodes(["", "", ""]); const err = await post({ explorerDefaults: [] }); setMsg(err ?? "הוחזר לברירת המחדל (שלוש המובילות)"); router.refresh(); }}>חזרה לברירת מחדל</button>
        <span role="status">{msg}</span>
      </div>
    </div>
  );
}

export function PublishToggles({ authorities }: { authorities: A[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [state, setState] = useState(() => new Map(authorities.map((a) => [a.code, a.published])));
  const [error, setError] = useState("");
  // Nothing is listed before the user searches (a partial list would look like the whole list).
  const shown = useMemo(() => (query.trim() ? authorities.filter((a) => a.name.includes(query.trim())).slice(0, 60) : []), [authorities, query]);
  return (
    <div>
      <label className="flex flex-col gap-1">חיפוש רשות
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="h-[46px] max-w-[320px] rounded-[10px] border-2 border-black px-3" />
      </label>
      {error && <p role="alert" className="mt-2 text-[#b42318]">{error}</p>}
      {!query.trim() && <p className="mt-3 text-gray-text">הקלידו שם רשות כדי לראות אותה ולשנות את הפרסום שלה.</p>}
      {query.trim() && shown.length === 0 && <p className="mt-3 text-gray-text">לא נמצאה רשות.</p>}
      <ul className="mt-3 grid gap-x-8 gap-y-1 sm:grid-cols-2">
        {shown.map((a) => (
          <li key={a.code}>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={state.get(a.code) ?? true}
                onChange={async (e) => {
                  const published = e.target.checked;
                  setState((prev) => new Map(prev).set(a.code, published));
                  const err = await post({ authorityCode: a.code, published });
                  if (err) {
                    setError(err);
                    setState((prev) => new Map(prev).set(a.code, !published));
                  } else router.refresh();
                }}
                className="size-5"
              />
              {a.name}
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[16px] text-gray-text">מסומן = מפורסם באתר. רשות לא מסומנת לא מופיעה בחיפוש, בעמוד שלה ובכלי ההשוואתי.</p>
    </div>
  );
}
