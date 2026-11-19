import type { AuthorityYearRow } from "@/db/schema";
import { girlsSharePct, SUBJECT_KEY } from "@/lib/data/metrics";
import { SUBJECTS } from "@/lib/subjects";

function Pie({ pct, color }: { pct: number | null; color: string }) {
  const r = 30;
  const angle = ((pct ?? 0) / 100) * 2 * Math.PI;
  const x = r + r * Math.sin(angle);
  const y = r - r * Math.cos(angle);
  return (
    <svg viewBox="0 0 60 60" className="size-[44px] shrink-0 lg:size-[60px]" aria-hidden>
      <circle cx={r} cy={r} r={r} fill="#e1dfe4" />
      {pct !== null && pct > 0 && (pct >= 100 ? <circle cx={r} cy={r} r={r} fill={color} /> : <path d={`M${r} ${r} L${r} 0 A${r} ${r} 0 ${pct > 50 ? 1 : 0} 1 ${x} ${y} Z`} fill={color} />)}
    </svg>
  );
}

type Props = { row: AuthorityYearRow | undefined; maxGirls: number; yearsLabel: string };

export function GirlsSection({ row, maxGirls, yearsLabel }: Props) {
  return (
    <section className="bg-[#faf6f9] px-5 py-14 lg:pb-[92px] lg:pt-[78px]">
      <div className="mx-auto max-w-[1117px] text-center">
        <h2 className="font-display text-[32px] font-normal leading-tight tracking-normal text-slate lg:text-[40px]">שיעור תלמידות ומספר זכאיות</h2>
        <p className="mt-5 text-[18px] leading-8 lg:text-[20px]">שיעור הזכאיות לתעודת בגרות הכוללת 5 יח״ל, {yearsLabel}</p>

        <ul className="mt-10 flex flex-col gap-6 lg:mt-12 lg:gap-[25px]">
          {SUBJECTS.map((s) => {
            const key = SUBJECT_KEY[s.id];
            const girls = row?.[`${key}Girls`] ?? null;
            const share = row ? girlsSharePct(row, key) : null;
            const width = girls !== null && maxGirls > 0 ? Math.max((girls / maxGirls) * 100, girls > 0 ? 0.5 : 0) : 0;
            return (
              <li key={s.id} className="flex items-center gap-3 lg:gap-6">
                <span className="w-[44px] shrink-0 text-[18px] font-bold text-[#830b5f] lg:w-[60px] lg:text-[22px]">{girls ?? "—"}</span>
                <div className="h-5 min-w-0 flex-1" role="img" aria-label={`${s.label}: ${girls ?? "אין נתונים"} זכאיות`}>
                  <div className="h-full bg-[#830b5f]" style={{ width: `${width}%` }} />
                </div>
                <Pie pct={share} color={s.color} />
                <span className="w-[56px] shrink-0 text-[16px] font-bold lg:w-[78px] lg:text-[20px]" style={{ color: s.color }}>
                  {share === null ? "—" : `${share.toFixed(1)}%`}
                </span>
                <span className="w-[78px] shrink-0 text-start font-display text-[16px] font-normal leading-tight tracking-normal lg:w-[150px] lg:whitespace-nowrap lg:text-[26px]" style={{ color: s.color }}>
                  {s.label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
