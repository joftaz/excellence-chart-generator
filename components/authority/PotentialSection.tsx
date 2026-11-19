import type { AuthorityYearRow } from "@/db/schema";

const ROWS = [
  { key: "p550", label: "ללא פיזיקה/מדמ״ח" },
  { key: "p554", label: "ללא 5 יח״ל מתמטיקה" },
  { key: "pEnglish4", label: "ללא 5 יח״ל אנגלית" },
] as const;

// Placeholder copy from Figma until the final text arrives.
const INTRO_LEAD = "משפט פתיחה על הפרויקט מה ניתן לעשות בממשק וכוליי הולך לכאן בכמה שורות";
const INTRO_BODY =
  "לורם איפסום דולור סיט אמט, קונסקטורר אדיפיסינג אלית הועניב היושב כאנה ניצאחו נמרגי שהכים תוק, הדש שנרא התידם הכייר וק. קוואזי במר מודוף, פרקנט בראיט ולחת צורק מונחף, בגורמי מגמש.";

export function PotentialSection({ row, maxTotal }: { row: AuthorityYearRow | undefined; maxTotal: number }) {
  return (
    <section className="px-5 pb-16 pt-14 lg:pb-[100px] lg:pt-[73px]">
      <div className="mx-auto max-w-[1176px] text-center">
        <h2 className="font-display text-[32px] font-normal leading-tight tracking-normal text-slate lg:text-[40px]">פוטנציאל, מה זה בכלל?</h2>
        <p className="mt-6 text-[20px] leading-8 lg:text-[24px]">
          {INTRO_LEAD}
          <br />
          {INTRO_BODY}
        </p>

        {/* Laid out left-to-right like the design: label | girls | total | bar */}
        <div dir="ltr" className="mx-auto mt-12 max-w-[1151px] text-start">
          <div className="flex items-end gap-2 pb-1 text-[16px] lg:gap-4 lg:text-[18px]">
            <span className="min-w-0 flex-1 lg:flex-none lg:basis-[270px]" />
            <span className="w-[52px] text-[#830b5f] lg:w-[62px]">תלמידות</span>
            <span className="w-[44px] lg:w-[52px]">סה״כ</span>
          </div>
          <ul className="flex flex-col gap-[28px]">
            {ROWS.map(({ key, label }) => {
              const total = row?.[key] ?? null;
              const girls = row?.[`${key}Girls`] ?? null;
              const barPct = total !== null && maxTotal > 0 ? (total / maxTotal) * 100 : 0;
              const girlsPct = total && girls !== null ? (girls / total) * 100 : 0;
              return (
                <li key={key} className="flex flex-wrap items-center gap-x-2 gap-y-1 lg:flex-nowrap lg:gap-4">
                  <span className="w-full text-[20px] leading-8 lg:w-[270px] lg:whitespace-nowrap lg:text-[24px]" dir="rtl">
                    {label}
                  </span>
                  <span className="w-[52px] text-[20px] font-bold text-[#830b5f] lg:w-[62px] lg:text-[22px]">{girls ?? "—"}</span>
                  <span className="w-[44px] text-[20px] font-bold text-[#333] lg:w-[52px] lg:text-[22px]">{total ?? "—"}</span>
                  <div
                    className="h-[30px] min-w-0 flex-1"
                    role="img"
                    aria-label={`${label}: ${total ?? "אין נתונים"} סה״כ, מתוכם ${girls ?? "אין נתונים"} תלמידות`}
                  >
                    <div className="flex h-full bg-[#333]" style={{ width: `${barPct}%`, minWidth: total ? 4 : 0 }}>
                      <div className="h-full bg-[#830b5f]" style={{ width: `${girlsPct}%` }} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
