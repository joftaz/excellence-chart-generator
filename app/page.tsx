import Image from "next/image";
import { PartnerLogos } from "@/components/PartnerLogos";
import { SearchBox } from "@/components/SearchBox";
import { SummaryCards } from "@/components/SummaryCards";
import { SITE_NAME } from "@/lib/site";

// Placeholder copy from Figma ("lorem ipsum"), kept until final texts arrive.
const INTRO_LEAD = "משפט פתיחה על הפרויקט מה ניתן לעשות בממשק וכוליי הולך לכאן בכמה שורות";
const INTRO_BODY =
  "לורם איפסום דולור סיט אמט, קונסקטורר אדיפיסינג אלית הועניב היושב כאנה ניצאחו נמרגי שהכים תוק, הדש שנרא התידם הכייר וק. קוואזי במר מודוף, פרקנט בראיט ולחת צורק מונחף, בגורמי מגמש.";

const pillButton =
  "flex h-[60px] items-center justify-center rounded-[61px] border-2 border-royal bg-charcoal whitespace-nowrap px-2 text-center font-display text-[24px] font-normal tracking-normal text-white";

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
          <a href="#" className={`${pillButton} w-full lg:w-[246px]`}>
            כלי מחקר השוואתי
          </a>
          <SearchBox />
        </div>
      </section>

      <section className="bg-sky px-5 py-16 lg:pb-10 lg:pt-[69px]">
        <div className="mx-auto flex max-w-[1176px] flex-col items-center gap-[58px] text-center">
          <div className="flex flex-col items-center gap-[17px]">
            <h2 className="font-display text-[32px] font-normal leading-tight tracking-normal text-slate lg:text-[40px]">
              גרפים מסכמים של דו״ח המצוינות
            </h2>
            <p className="text-[20px] leading-8 lg:text-[24px]">{INTRO_LEAD}</p>
          </div>

          <div className="flex w-full flex-col items-center gap-[25px]">
            <SummaryCards />
            <a
              href="#"
              className="flex h-[41px] w-[153px] items-center justify-center rounded-[9px] border border-gray-4 bg-white text-[18px] leading-8 text-gray-text"
            >
              הורדת הגרפים
            </a>
            <a href="#" className={`${pillButton} w-full max-w-[350px]`}>
              הורדת דו״ח המצוינות המלא
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
