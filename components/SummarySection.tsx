import { SummaryCards } from "./SummaryCards";
import { latestMaterialId } from "@/lib/admin/files";
import { rankingsZipUrl } from "@/lib/rankings";
import type { SummaryCard } from "@/lib/site";

const pillButton =
  "flex h-[60px] items-center justify-center whitespace-nowrap rounded-[61px] border-2 border-black bg-charcoal px-2 text-center font-display text-[24px] font-normal tracking-normal text-white";

// Placeholder copy from Figma.
const INTRO_LEAD = "משפט פתיחה על הפרויקט מה ניתן לעשות בממשק וכוליי הולך לכאן בכמה שורות";

export async function SummarySection({ cards, fullReportButton = false }: { cards?: SummaryCard[]; fullReportButton?: boolean }) {
  // The full report button points at the newest "full-report" material uploaded in the admin (if any).
  const reportId = fullReportButton ? await latestMaterialId("full-report").catch(() => null) : null;
  return (
    <section className="bg-sky px-5 py-16 lg:pb-10 lg:pt-[69px]">
      <div className="mx-auto flex max-w-[1176px] flex-col items-center gap-[58px] text-center">
        <div className="flex flex-col items-center gap-[17px]">
          <h2 className="font-display text-[32px] font-normal leading-tight tracking-normal text-slate lg:text-[40px]">גרפים מסכמים של דו״ח המצוינות</h2>
          <p className="text-[20px] leading-8 lg:text-[24px]">{INTRO_LEAD}</p>
        </div>

        <div className="flex w-full flex-col items-center gap-[25px]">
          <SummaryCards cards={cards} />
          <a href={rankingsZipUrl()} download="graphs.zip" className="flex h-[41px] w-[153px] items-center justify-center rounded-[9px] border border-gray-4 bg-white text-[18px] leading-8 text-gray-text">
            הורדת הגרפים
          </a>
          {fullReportButton && (
            <a href={reportId ? `/api/files/${reportId}` : "#"} className={`${pillButton} w-full max-w-[350px]`}>
              הורדת דו״ח המצוינות המלא
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
