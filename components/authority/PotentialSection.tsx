import type { AuthorityYearRow } from "@/db/schema";
import { InfoTip } from "./InfoTip";

// Placeholder copy from Figma until the final explanation arrives.
const INFO_PLACEHOLDER = "הסבר הולך לכאן עם כל המידע הרלוונטי וכוליי שירצו להכניס עד 4-5 שורות";

const ROWS: { key: "p550" | "p554" | "pEnglish4"; label: string; info?: string }[] = [
  { key: "p550", label: "ללא פיזיקה/מדמ״ח", info: INFO_PLACEHOLDER },
  { key: "p554", label: "ללא 5 יח״ל מתמטיקה" },
  { key: "pEnglish4", label: "ללא 5 יח״ל אנגלית" },
];

// Placeholder copy from Figma until the final text arrives.
const INTRO_LEAD = "משפט פתיחה על הפרויקט מה ניתן לעשות בממשק וכוליי הולך לכאן בכמה שורות";
const INTRO_BODY =
  "לורם איפסום דולור סיט אמט, קונסקטורר אדיפיסינג אלית הועניב היושב כאנה ניצאחו נמרגי שהכים תוק, הדש שנרא התידם הכייר וק. קוואזי במר מודוף, פרקנט בראיט ולחת צורק מונחף, בגורמי מגמש.";

export function PotentialSection({ row }: { row: AuthorityYearRow | undefined }) {
  // Bars are scaled to this authority's own largest total (=100%), so small authorities still fill the container.
  const maxTotal = Math.max(0, ...ROWS.map(({ key }) => row?.[key] ?? 0));
  return (
    <section className="px-5 pb-16 pt-14 lg:pb-[140px] lg:pt-[73px]">
      <div className="mx-auto max-w-[1176px] text-center">
        <h2 className="font-display text-[32px] font-normal leading-tight tracking-normal text-slate lg:text-[40px]">פוטנציאל, מה זה בכלל?</h2>
        <p className="mt-6 text-[20px] leading-8 lg:text-[24px]">
          {INTRO_LEAD}
          <br />
          {INTRO_BODY}
        </p>

        {/* Laid out left-to-right like the design: label | girls | total | bar */}
        <div dir="ltr" className="mx-auto mt-12 max-w-[1151px] text-start">
          <div className="flex items-end gap-2 pb-1 text-[16px] lg:gap-0 lg:text-[18px]">
            <span className="hidden lg:block lg:shrink-0 lg:basis-[236px]" />
            {/* Right-aligned over the girls number; the text may extend to the left, over the empty label column */}
            <span className="relative h-6 w-[52px] shrink-0 lg:w-[120px]">
              <span className="absolute bottom-0 right-0 whitespace-nowrap text-[#830b5f] lg:pe-[5px]">תלמידות</span>
            </span>
            <span className="w-[44px] shrink-0 whitespace-nowrap text-end lg:ms-[40px] lg:w-[90px]">סה״כ</span>
          </div>
          <ul className="flex flex-col gap-[28px] lg:gap-[33px]">
            {ROWS.map(({ key, label, info }) => {
              const total = row?.[key] ?? null;
              const girls = row?.[`${key}Girls`] ?? null;
              const barPct = total !== null && maxTotal > 0 ? (total / maxTotal) * 100 : 0;
              const girlsPct = total && girls !== null ? (girls / total) * 100 : 0;
              return (
                <li key={key} className="flex flex-wrap items-center gap-x-2 gap-y-1 lg:flex-nowrap lg:gap-0">
                  <span className="flex w-full items-center gap-2 text-[20px] leading-8 lg:w-[236px] lg:justify-end lg:whitespace-nowrap lg:text-[26px]" dir="rtl">
                    {label}
                    {info && <InfoTip title={label}>{info}</InfoTip>}
                  </span>
                  <span className="w-[52px] shrink-0 text-end text-[20px] tabular-nums text-[#830b5f] lg:w-[120px] lg:pe-[5px] lg:text-[20px]">{girls ?? "—"}</span>
                  <span className="w-[44px] shrink-0 text-end text-[20px] tabular-nums text-[#333] lg:ms-[40px] lg:w-[90px] lg:text-[20px]">{total ?? "—"}</span>
                  <div
                    className="h-[30px] min-w-0 flex-1 lg:ms-[40px] lg:max-w-[560px]"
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
