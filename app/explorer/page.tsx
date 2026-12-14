import type { Metadata } from "next";
import Image from "next/image";
import { Explorer } from "@/components/explorer/Explorer";
import { SearchBox } from "@/components/SearchBox";
import { PartnerLogos } from "@/components/PartnerLogos";
import { parseState } from "@/lib/data/explorer";
import { getSetting, EXPLORER_DEFAULTS } from "@/lib/admin/settings";
import { getAuthoritiesRows, getDistrictRows, getLeadingAuthorityCodes, getTypeRows, listAuthorities } from "@/lib/data/queries";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: `בואו לחקור את המצוינות בישראל - ${SITE_NAME}` };

// Placeholder copy from Figma until the final text arrives.
const INTRO = "הסבר פתיחה על הכלי המחקרי מה ניתן לעשות בו וכוליי הולך לכאן בכמה שורות";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ExplorerPage({ searchParams }: Props) {
  const initial = parseState(await searchParams);
  // Without authorities in the address: the ones set in the admin, else the three leading ones (the viewer's last choice replaces them on the client).
  const configured = initial.codes.length ? [] : ((await getSetting<number[]>(EXPLORER_DEFAULTS).catch(() => null)) ?? []);
  const codes = initial.codes.length ? initial.codes : configured.length ? configured : await getLeadingAuthorityCodes();
  const [authorities, districts, types, initialSelected] = await Promise.all([listAuthorities(), getDistrictRows(), getTypeRows(), getAuthoritiesRows(codes)]);

  return (
    <section className="px-5 pb-16 pt-6 lg:pb-1 lg:pt-[37px]">
      <div className="relative mx-auto max-w-[1200px]">
        {/* Emblem (right) and partner logos (left), as on the authority page */}
        <div className="pointer-events-none flex flex-col items-center gap-4 min-[1680px]:absolute min-[1680px]:inset-x-[-191px] min-[1680px]:top-0 min-[1680px]:flex-row min-[1680px]:items-start min-[1680px]:justify-between lg:mb-6 min-[1680px]:mb-0 lg:flex-row lg:items-start lg:justify-between">
          {/* Right: emblem, with the search box to its left at the height of the logos (designer's request, 14.12). On mobile everything stacks: emblem, logos, search. */}
          <div className="contents lg:flex lg:items-start lg:gap-5">
            <Image src="/images/emblem.svg" alt="מדד בגרות הייטק" width={140} height={140} unoptimized priority className="pointer-events-auto size-[110px] lg:size-[140px]" />
            <SearchBox defaultValue="" className="pointer-events-auto order-last w-full lg:order-none lg:w-[308px] min-[1680px]:-mt-[9px]" />
          </div>
          <PartnerLogos className="pointer-events-auto h-auto w-full max-w-[503px] min-[1680px]:-mt-[9px]" />
        </div>

        {/* At 1680px+ the emblem and logos are positioned outside the column: leave room for them */}
        <div aria-hidden className="hidden min-[1680px]:block min-[1680px]:h-[140px]" />
        <h1 className="mt-8 text-center font-display text-[40px] font-normal leading-tight tracking-normal text-slate lg:mt-[10px] lg:text-[68px] lg:leading-[81px]">
          בואו לחקור את המצוינות בישראל
        </h1>
        <p className="mx-auto mt-6 max-w-[1000px] text-center text-[20px] leading-8 lg:mt-[40px] lg:text-[24px]">{INTRO}</p>

        <div className="mt-10 lg:mt-[34px]">
          <Explorer authorities={authorities} districts={districts} types={types} initialSelected={initialSelected} initial={initial} urlHadAuthorities={initial.codes.length > 0} />
        </div>
      </div>
    </section>
  );
}
