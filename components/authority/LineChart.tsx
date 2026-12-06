"use client";

import { useMemo, useState } from "react";
import { BrushChart, type ChartLine } from "@/components/chart/BrushChart";
import { Check } from "@/components/chart/Check";
import { Select } from "@/components/chart/Select";
import { genderShareSeries, latestYears, series, type Gender, type Subject, type YearCounts } from "@/lib/data/metrics";
import { GENDER_LABEL, GENDER_VIEWS, type GenderView } from "@/lib/data/explorer";
import { SUBJECTS } from "@/lib/subjects";

const YEARS_SHOWN = 11;

type Props = { rows: YearCounts[]; authorityName: string };

export function LineChart({ rows, authorityName }: Props) {
  const [subjects, setSubjects] = useState<Record<Subject, boolean>>({ math: true, tech: true, physics: true, cs: true });
  const [view, setView] = useState<GenderView>("all");

  // Designer's request: the comparison view starts with only the high-tech subject checked, so the viewer can add subjects one by one.
  function changeView(next: GenderView) {
    if (next === "compare") setSubjects({ math: false, tech: true, physics: false, cs: false });
    setView(next);
  }

  const years = useMemo(() => latestYears(rows, YEARS_SHOWN), [rows]);

  // Comparison view: one solid (girls) and one dashed (boys) line per chosen subject.
  const lines = useMemo<ChartLine[]>(() => {
    const genders: Gender[] = view === "compare" ? ["girls", "boys"] : [view];
    return SUBJECTS.filter((s) => subjects[s.id]).flatMap((s) =>
      genders.map((g) => {
        const byYear = new Map((view === "compare" ? genderShareSeries(rows, s.id, g as "girls" | "boys") : series(rows, s.id, g)).map((p) => [p.year, p.value]));
        return {
          key: `${s.id}-${g}`,
          label: view === "compare" ? `${s.label}, ${GENDER_LABEL[g]}` : s.label,
          color: s.color,
          dashed: view === "compare" && g === "boys",
          chipLabel: view === "compare" ? GENDER_LABEL[g] : undefined,
          points: years.map((y) => byYear.get(y) ?? null),
        };
      }),
    );
  }, [rows, years, view, subjects]);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
        <label className="flex shrink-0 items-center">
          <span className="sr-only">פילוח לפי מגדר</span>
          <Select value={view} onChange={(e) => changeView(e.target.value as GenderView)} className="h-[44px] min-w-[165px]">
            {GENDER_VIEWS.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </Select>
        </label>
        <fieldset className="flex flex-wrap gap-x-8 gap-y-3">
          <legend className="sr-only">מקצועות להצגה</legend>
          {SUBJECTS.map((s) => (
            <Check
              key={s.id}
              checked={subjects[s.id]}
              onChange={(v) => setSubjects((prev) => ({ ...prev, [s.id]: v }))}
              color={s.color}
              label={s.label}
              display
            />
          ))}
        </fieldset>
      </div>

      <div className="mt-6">
        <BrushChart
          years={years}
          lines={lines}
          ariaLabel={`גרף שיעור הזכאים בבגרות ב${authorityName}`}
          caption={view === "compare" ? `חלקם של תלמידות ותלמידים מבין הזכאים לתעודת בגרות הכוללת 5 יח״ל, ${authorityName}` : `שיעור הזכאים לתעודת בגרות הכוללת 5 יח״ל, ${authorityName}`}
        />
      </div>
    </div>
  );
}
