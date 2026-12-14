import Image from "next/image";
import { LineChart } from "./LineChart";
import { ClusterScale } from "./ClusterScale";
import { GirlsSection } from "./GirlsSection";
import { PotentialSection } from "./PotentialSection";
import { PartnerLogos } from "@/components/PartnerLogos";
import { SearchBox } from "@/components/SearchBox";
import { SummarySection } from "@/components/SummarySection";
import type { AuthorityData } from "@/lib/data/queries";
import { latestYears } from "@/lib/data/metrics";

const pillButton =
  "flex h-[60px] items-center justify-center whitespace-nowrap rounded-[61px] border-2 border-black bg-charcoal px-2 text-center font-display text-[24px] font-normal tracking-normal text-white";

export function AuthorityView({ data }: { data: AuthorityData }) {
  const { authority, rows, latestYear } = data;
  const years = latestYears(rows, 11);
  const yearsLabel = years.length ? `${years[0]}-${years.at(-1)}` : "";
  const currentRow = rows.find((r) => r.year === latestYear);

  return (
    <>
      <section className="px-5 pb-16 pt-6 lg:pb-[73px] lg:pt-[37px]">
        <div className="relative mx-auto max-w-[1200px]">
          {/* Emblem (right) and partner logos (left). From 1680px they sit outside the 1200px column, as in the design. */}
          <div className="pointer-events-none flex flex-col items-center gap-4 min-[1680px]:absolute min-[1680px]:inset-x-[-191px] min-[1680px]:top-0 min-[1680px]:flex-row min-[1680px]:items-start min-[1680px]:justify-between lg:mb-6 min-[1680px]:mb-0 lg:flex-row lg:items-start lg:justify-between">
            {/* Emblem, then the search box and the explorer button in one row to its left, at the height of the logos (designer's request, 14.12). On mobile everything stacks: emblem, logos, search, button. */}
            <div className="contents lg:flex lg:min-w-0 lg:flex-wrap lg:items-start lg:gap-x-5 lg:gap-y-4 xl:shrink-0 xl:flex-nowrap">
              <Image src="/images/emblem.svg" alt="מדד בגרות הייטק" width={140} height={140} unoptimized priority className="pointer-events-auto size-[110px] lg:size-[140px]" />
              <SearchBox defaultValue="" className="pointer-events-auto order-last w-full lg:order-none lg:w-[308px] min-[1680px]:-mt-[9px]" />
              <a href="/explorer" className={`${pillButton} pointer-events-auto order-last w-full lg:order-none lg:w-[246px] min-[1680px]:-mt-[9px]`}>
                כלי מחקר השוואתי
              </a>
            </div>
            <PartnerLogos className="pointer-events-auto h-auto w-full max-w-[503px] lg:w-[503px] lg:min-w-0 lg:shrink min-[1680px]:-mt-[9px]" />
          </div>

          {/* At 1680px+ the emblem, search, button and logos sit outside the column: leave room for them */}
          <div aria-hidden className="hidden min-[1680px]:block min-[1680px]:h-[140px]" />
          <h1 className="mt-8 font-display text-[48px] font-normal leading-none tracking-normal text-slate lg:mt-[28px] lg:text-[68px] lg:leading-[81px]">{authority.name}</h1>

          <div className="mt-6 flex flex-col gap-4 lg:mt-0 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-[18px] leading-8 lg:text-[20px]">
              שיעור הזכאים לתעודת בגרות הכוללת 5 יח״ל במתמטיקה, הייטק, פיזיקה ומדעי המחשב, {yearsLabel}
            </p>
            <a
              href={`/api/authority/${authority.code}/csv`}
              download
              className="flex h-[41px] w-[138px] shrink-0 items-center justify-center rounded-[9px] border border-gray-4 bg-white text-[18px] leading-8 text-gray-text"
            >
              הורדת נתונים
            </a>
          </div>

          <div className="mt-6 lg:mt-[18px]">
            {rows.length ? (
              <LineChart authorityName={authority.name} rows={rows} />
            ) : (
              <p className="py-20 text-center text-[24px]">אין נתונים להצגה עבור רשות זו</p>
            )}
          </div>

          <div className="mt-6 flex flex-col items-center gap-8 lg:mt-[13px] lg:flex-row lg:items-start lg:justify-between">
            <ClusterScale cluster={authority.cluster} />
            <PartnerLogos className="h-auto w-full max-w-[503px] lg:mt-5" />
          </div>
        </div>
      </section>

      <GirlsSection row={currentRow} yearsLabel={yearsLabel} />
      <PotentialSection row={currentRow} />
      <SummarySection fullReportButton />
    </>
  );
}
