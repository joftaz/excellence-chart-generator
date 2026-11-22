import { cell } from "./csv";
import { GENDER_LABEL, type GenderView, type Place } from "./explorer";
import { countFor, ratePct, SUBJECT_KEY, type Gender, type Subject } from "./metrics";
import { SUBJECT_OPTIONS } from "./explorer";

const GROUP_LABEL: Record<Gender, string> = { all: "כלל התלמידים", girls: GENDER_LABEL.girls!, boys: GENDER_LABEL.boys! };

/** What the explorer shows, one row per place x year x group (UTF-8 with BOM so Excel reads Hebrew). */
export function explorerCsv(places: Place[], years: number[], subject: Subject, view: GenderView): string {
  const key = SUBJECT_KEY[subject];
  const subjectLabel = SUBJECT_OPTIONS.find((s) => s.id === subject)?.label ?? subject;
  const groups: Gender[] = view === "compare" ? ["girls", "boys"] : [view];
  const lines = [["שנה", "מקום", "מקצוע", "קבוצה", "מספר זכאים", 'לומדים בי"ב', "שיעור זכאים (%)"].map(cell).join(",")];
  for (const place of places) {
    for (const year of years) {
      const row = place.rows.find((r) => r.year === year);
      if (!row) continue;
      for (const g of groups) {
        lines.push([year, place.label, subjectLabel, GROUP_LABEL[g], countFor(row, key, g), countFor(row, "learners", g), ratePct(row, key, g)].map(cell).join(","));
      }
    }
  }
  return "﻿" + lines.join("\r\n") + "\r\n";
}
