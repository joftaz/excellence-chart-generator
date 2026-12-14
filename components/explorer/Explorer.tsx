"use client";

import { useEffect, useMemo, useState } from "react";
import { AuthorityPicker } from "./AuthorityPicker";
import { BrushChart } from "@/components/chart/BrushChart";
import { Check } from "@/components/chart/Check";
import { Select } from "@/components/chart/Select";
import {
  AUTHORITY_COLORS,
  DISTRICT_COLORS,
  FALLBACK_COLOR,
  GENDER_VIEWS,
  GROUP_OPTIONS,
  MAX_AUTHORITIES,
  SUBJECT_OPTIONS,
  placeLines,
  TYPE_COLORS,
  toQuery,
  yearsOf,
  type ExplorerState,
  type DistrictGroup,
  type ExplorerTab,
  type GenderView,
  type Place,
} from "@/lib/data/explorer";
import { explorerCsv } from "@/lib/data/explorer-csv";
import type { AuthorityRows } from "@/lib/data/queries";
import type { Subject, YearCounts } from "@/lib/data/metrics";
import type { Searchable } from "@/lib/search";

type Props = {
  authorities: Searchable[];
  districts: Record<string, YearCounts[]>;
  /** City authorities vs regional councils, summed per year */
  types: Record<string, YearCounts[]>;
  /** Rows of the authorities in the URL, already loaded by the server */
  initialSelected: AuthorityRows[];
  initial: ExplorerState;
  /** True when the address already names authorities: then neither the defaults nor the saved choice apply */
  urlHadAuthorities: boolean;
};

const STORAGE_KEY = "explorer:authorities";

const selectClass = "h-[50px] min-w-[150px]";

export function Explorer({ authorities, districts, types, initialSelected, initial, urlHadAuthorities }: Props) {
  const [tab, setTab] = useState<ExplorerTab>(initial.tab);
  const [subject, setSubject] = useState<Subject>(initial.subject);
  const [view, setView] = useState<GenderView>(initial.view);
  const [group, setGroup] = useState<DistrictGroup>(initial.group);
  const [hidden, setHidden] = useState<string[]>(initial.hidden);
  // Chosen authorities, in pick order (it fixes the line colours); a slot is null while empty.
  const [selected, setSelected] = useState<(AuthorityRows | null)[]>(() =>
    Array.from({ length: MAX_AUTHORITIES }, (_, i) => initialSelected[i] ?? null),
  );
  const [failed, setFailed] = useState(false);

  const codes = selected.flatMap((s) => (s ? [s.code] : []));

  // Keep the address bar in sync, so the view can be shared (no navigation, no server round trip).
  useEffect(() => {
    window.history.replaceState(null, "", `/explorer${toQuery({ tab, group, subject, view, codes, hidden })}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, group, subject, view, hidden, codes.join(",")]);

  // Remember the viewer's last set of authorities (only after they changed it themselves).
  const remember = (next: (AuthorityRows | null)[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, next.flatMap((s) => (s ? [s.code] : [])).join(","));
    } catch {}
  };

  // First visit without authorities in the address: show the viewer's last set instead of the defaults.
  useEffect(() => {
    if (urlHadAuthorities) return;
    let saved: number[] = [];
    try {
      saved = (localStorage.getItem(STORAGE_KEY) ?? "").split(",").filter((c) => /^\d+$/.test(c)).map(Number).slice(0, MAX_AUTHORITIES);
    } catch {}
    if (!saved.length) return;
    fetch(`/api/explorer/authorities?codes=${saved.join(",")}`)
      .then((res) => (res.ok ? (res.json() as Promise<AuthorityRows[]>) : []))
      .then((rows) => rows.length && setSelected(Array.from({ length: MAX_AUTHORITIES }, (_, i) => rows[i] ?? null)))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pick(slot: number, item: Searchable | null) {
    setFailed(false);
    if (!item) {
      const next = selected.map((s, i) => (i === slot ? null : s));
      setSelected(next);
      return remember(next);
    }
    try {
      const res = await fetch(`/api/explorer/authorities?codes=${item.code}`);
      const [data] = (await res.json()) as AuthorityRows[];
      if (!res.ok || !data) throw new Error("no data");
      const next = selected.map((s, i) => (i === slot ? data : s));
      setSelected(next);
      remember(next);
    } catch {
      setFailed(true);
    }
  }

  // First tab: the districts, or city authorities against regional councils (chosen in the dropdown).
  const groupRows = group === "type" ? types : districts;
  const groupColors = group === "type" ? TYPE_COLORS : DISTRICT_COLORS;
  const districtNames = Object.keys(groupRows);
  const places = useMemo<Place[]>(() => {
    if (tab === "district") {
      return districtNames
        .filter((d) => !hidden.includes(d))
        .map((d) => ({ key: d, label: d, color: groupColors[d] ?? FALLBACK_COLOR, rows: groupRows[d] }));
    }
    return selected.flatMap((s, i) => (s ? [{ key: String(s.code), label: s.name, color: AUTHORITY_COLORS[i], rows: s.rows }] : []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, groupRows, hidden, selected]);

  const years = useMemo(() => yearsOf(places), [places]);
  const lines = useMemo(() => placeLines(places, years, subject, view), [places, years, subject, view]);
  const subjectLabel = SUBJECT_OPTIONS.find((s) => s.id === subject)!.label;

  function download() {
    const blob = new Blob([explorerCsv(places, years, subject, view)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `explorer-${tab}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div>
      <div className="flex flex-col items-center gap-4 lg:relative lg:h-[50px] lg:flex-row lg:justify-center">
        <div role="tablist" aria-label="סוג ההשוואה" className="flex overflow-hidden rounded-[6px] border border-gray-4">
          {(
            [
              ["district", GROUP_OPTIONS.find((g) => g.id === group)!.label],
              ["authority", "רשות מקומית"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`h-[44px] min-w-[160px] px-5 font-display text-[22px] font-normal tracking-normal ${tab === id ? "bg-charcoal text-white" : "bg-white text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={download}
          disabled={!lines.length}
          className="flex h-[41px] w-[138px] items-center justify-center rounded-[9px] border border-gray-4 bg-white text-[18px] text-gray-text disabled:opacity-50 lg:absolute lg:end-0"
        >
          הורדת נתונים
        </button>
      </div>

      <div className={`mt-8 flex flex-col gap-4 lg:flex-row lg:items-center ${tab === "district" ? "lg:flex-wrap xl:flex-nowrap lg:gap-3" : "lg:flex-wrap lg:gap-5"}`}>
        {tab === "district" && (
          <label>
            <span className="sr-only">קבוצות להשוואה</span>
            <Select
              value={group}
              onChange={(e) => {
                setGroup(e.target.value as DistrictGroup);
                setHidden([]);
              }}
              className={`${selectClass} w-full lg:w-auto`}
            >
              {GROUP_OPTIONS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </Select>
          </label>
        )}
        <label>
          <span className="sr-only">מקצוע</span>
          <Select value={subject} onChange={(e) => setSubject(e.target.value as Subject)} className={`${selectClass} w-full lg:w-auto`}>
            {SUBJECT_OPTIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </Select>
        </label>
        <label>
          <span className="sr-only">פילוח לפי מגדר</span>
          <Select value={view} onChange={(e) => setView(e.target.value as GenderView)} className={`${selectClass} w-full lg:w-auto`}>
            {GENDER_VIEWS.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </Select>
        </label>

        {tab === "authority" &&
          selected.map((s, i) => (
            <AuthorityPicker
              key={i}
              items={authorities}
              value={s ? { code: s.code, name: s.name } : null}
              color={AUTHORITY_COLORS[i]}
              taken={codes.filter((c) => c !== s?.code)}
              placeholder={i === 0 ? "בחר רשות להשוואה" : "הוספת רשות להשוואה"}
              onChange={(item) => void pick(i, item)}
            />
          ))}

        {tab === "district" && (
          <fieldset className="flex flex-wrap gap-x-5 gap-y-3 xl:flex-nowrap lg:gap-x-3">
            <legend className="sr-only">{group === "type" ? "קבוצות להצגה" : "מחוזות להצגה"}</legend>
            {districtNames.map((d) => (
              <Check
                key={d}
                checked={!hidden.includes(d)}
                onChange={(v) => setHidden((prev) => (v ? prev.filter((x) => x !== d) : [...prev, d]))}
                color={groupColors[d] ?? FALLBACK_COLOR}
                label={d}
                display
              />
            ))}
          </fieldset>
        )}
      </div>

      {failed && (
        <p role="alert" className="mt-4 text-[18px] text-[#b42318]">
          לא הצלחנו לטעון את נתוני הרשות. נסו שוב.
        </p>
      )}

      <div className="mt-8">
        {lines.length ? (
          <BrushChart
            years={years}
            lines={lines}
            ariaLabel={`גרף השוואת ${tab === "district" ? (group === "type" ? "רשויות עירוניות ומועצות אזוריות" : "מחוזות") : "רשויות"}: ${subjectLabel}`}
            caption={`שיעור הזכאים, ${subjectLabel}`}
          />
        ) : (
          <p className="py-24 text-center text-[24px]">{tab === "authority" ? "בחרו רשות אחת או יותר כדי להשוות" : "בחרו לפחות קבוצה אחת להשוואה"}</p>
        )}
      </div>
    </div>
  );
}
