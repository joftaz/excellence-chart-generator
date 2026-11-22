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

type Props = { row: AuthorityYearRow | undefined; yearsLabel: string };

export function GirlsSection({ row, yearsLabel }: Props) {
  // Bars are scaled to this authority's own largest value (=100%), so small authorities still fill the container.
  const maxGirls = Math.max(0, ...SUBJECTS.map((s) => row?.[`${SUBJECT_KEY[s.id]}Girls`] ?? 0));
  return (
    <section className="bg-[#faf6f9] px-5 py-14 lg:pb-[86px] lg:pt-[73px]">
      <div className="mx-auto max-w-[1117px] text-center">
        <h2 className="font-display text-[32px] font-normal leading-tight tracking-normal text-slate lg:text-[40px]">שיעור תלמידות ומספר זכאיות</h2>
        <p className="mt-5 text-[18px] leading-8 lg:mt-[13px] lg:text-[20px]">שיעור הזכאיות לתעודת בגרות הכוללת 5 יח״ל, {yearsLabel}</p>

        {/* Left-to-right like the design: label | % | pie | bar (anchored left) + count at the bar's end */}
        <ul dir="ltr" className="mt-10 flex flex-col gap-6 lg:mt-[45px] lg:gap-[25px]">
          {SUBJECTS.map((s) => {
            const key = SUBJECT_KEY[s.id];
            const girls = row?.[`${key}Girls`] ?? null;
            const share = row ? girlsSharePct(row, key) : null;
            const ratio = girls !== null && maxGirls > 0 ? girls / maxGirls : 0;
            return (
              <li key={s.id} className="flex items-center gap-3 lg:gap-[29px]">
                <span
                  dir="rtl"
                  className="w-[78px] shrink-0 text-end font-display text-[16px] font-normal leading-tight tracking-normal lg:w-[160px] lg:whitespace-nowrap lg:text-[26px]"
                  style={{ color: s.color }}
                >
                  {s.label}
                </span>
                <span className="w-[52px] shrink-0 text-end text-[16px] font-bold tabular-nums lg:w-[58px] lg:text-[20px]" style={{ color: s.strong }}>
                  {share === null ? "—" : `${share.toFixed(1)}%`}
                </span>
                <Pie pct={share} color={s.strong} />
                <div className="flex min-w-0 flex-1 items-center lg:-ms-[6px]" role="img" aria-label={`${s.label}: ${girls ?? "אין נתונים"} זכאיות`}>
                  {/* Bar length is relative to the largest authority; the count sits right after the bar. */}
                  <div className="h-5" style={{ width: `calc((100% - 90px) * ${ratio})`, minWidth: girls ? 3 : 0, background: "#830b5f" }} />
                  <span className="ms-4 text-[18px] font-bold tabular-nums text-[#830b5f] lg:text-[22px]">{girls ?? "—"}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
