import Image from "next/image";
import { SUMMARY_CARDS, type SummaryCard } from "@/lib/site";

// Static in phase 2: the cards are not links yet.
export function SummaryCards({ cards = SUMMARY_CARDS }: { cards?: SummaryCard[] }) {
  return (
    <ul className="grid w-full max-w-[889px] grid-cols-2 justify-items-center gap-3 lg:flex lg:flex-wrap lg:justify-center lg:gap-x-[23px] lg:gap-y-[25px]">
      {cards.map((card) => (
        <li
          key={card.icon}
          className="flex h-[193px] w-full max-w-[205px] flex-col items-center justify-center gap-[21px] rounded-[14px] bg-white px-4 pb-[17px] pt-[21px] text-center shadow-card lg:px-6"
        >
          <Image
            src={`/images/${card.icon}.svg`}
            alt=""
            width={card.width}
            height={card.height}
            unoptimized
            className="h-auto max-w-full"
          />
          <p className="w-full text-[18px] leading-7 lg:w-[169px]">{card.title}</p>
        </li>
      ))}
    </ul>
  );
}
