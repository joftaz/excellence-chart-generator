"use client";

import Image from "next/image";
import { useState } from "react";
import { RankingViewer } from "./RankingViewer";
import { rankingIndexForIcon } from "@/lib/rankings";
import { SUMMARY_CARDS, type SummaryCard } from "@/lib/site";

// Each card opens the ranking viewer on its graph.
export function SummaryCards({ cards = SUMMARY_CARDS }: { cards?: SummaryCard[] }) {
  const [viewing, setViewing] = useState<number | null>(null);

  return (
    <>
      <ul className="grid w-full max-w-[889px] grid-cols-2 justify-items-center gap-3 lg:flex lg:flex-wrap lg:justify-center lg:gap-x-[23px] lg:gap-y-[25px]">
        {cards.map((card) => (
          <li key={card.icon} className="w-full max-w-[205px]">
            <button
              type="button"
              onClick={() => setViewing(rankingIndexForIcon(card.icon))}
              className="flex h-[193px] w-full cursor-pointer flex-col items-center justify-center gap-[21px] rounded-[14px] bg-white px-4 pb-[17px] pt-[21px] text-center shadow-card hover:shadow-md lg:px-6"
            >
              <Image src={`/images/${card.icon}.svg`} alt="" width={card.width} height={card.height} unoptimized className="h-auto max-w-full" />
              <span className="w-full text-[18px] leading-7 lg:w-[169px]">{card.title}</span>
            </button>
          </li>
        ))}
      </ul>
      <RankingViewer index={viewing} onIndexChange={setViewing} />
    </>
  );
}
