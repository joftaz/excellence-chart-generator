import Image from "next/image";
import { PartnerLogos } from "@/components/PartnerLogos";
import { SearchBox } from "@/components/SearchBox";
import { SummarySection } from "@/components/SummarySection";
import { SITE_NAME } from "@/lib/site";

// Placeholder copy from Figma ("lorem ipsum"), kept until final texts arrive.
const INTRO_LEAD = "משפט פתיחה על הפרויקט מה ניתן לעשות בממשק וכוליי הולך לכאן בכמה שורות";
const INTRO_BODY =
  "לורם איפסום דולור סיט אמט, קונסקטורר אדיפיסינג אלית הועניב היושב כאנה ניצאחו נמרגי שהכים תוק, הדש שנרא התידם הכייר וק. קוואזי במר מודוף, פרקנט בראיט ולחת צורק מונחף, בגורמי מגמש.";

const pillButton =
  "flex h-[60px] items-center justify-center rounded-[61px] border-2 border-black bg-charcoal whitespace-nowrap px-2 text-center font-display text-[24px] font-normal tracking-normal text-white";

export default function HomePage() {
  return (
    <>
      <section className="mx-auto flex max-w-[1176px] flex-col items-center px-5 pb-16 pt-[57px] text-center lg:pb-[114px]">
        <Image src="/images/emblem.svg" alt="מדד בגרות הייטק" width={174} height={174} priority unoptimized />
        <PartnerLogos className="mt-[35px] h-auto w-full max-w-[503px]" />

        <h1 className="mt-[47px] font-display text-[40px] font-normal leading-tight tracking-normal text-slate lg:text-[68px]">
          {SITE_NAME}
        </h1>

        <p className="mt-[47px] text-[20px] leading-8 lg:text-[24px]">
          {INTRO_LEAD}
          <br />
          {INTRO_BODY}
        </p>

        <div className="mt-[47px] flex w-full flex-col items-center gap-4 lg:w-auto lg:flex-row lg:gap-[47px]">
          <a href="/explorer" className={`${pillButton} w-full lg:w-[246px]`}>
            כלי מחקר השוואתי
          </a>
          <SearchBox className="w-full lg:w-[430px]" />
        </div>
      </section>

      <SummarySection fullReportButton />
    </>
  );
}
