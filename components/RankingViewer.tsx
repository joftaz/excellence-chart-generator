"use client";

import { useCallback, useEffect, useRef } from "react";
import { RANKING_IMAGES, rankingDownloadUrl, rankingPreviewUrl } from "@/lib/rankings";

// Desktop: big arrows on the sides. Mobile: small arrows in the controls row under the graph.
const navButton =
  "absolute top-1/2 hidden h-[60px] w-[50px] lg:flex -translate-y-1/2 items-center justify-center rounded-[9px] bg-white text-ink shadow-card hover:bg-sky focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const miniNav =
  "flex size-11 items-center justify-center rounded-[9px] bg-white text-ink shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:hidden";
const actionButton =
  "flex h-11 min-w-[140px] flex-1 items-center justify-center rounded-[9px] border border-gray-4 bg-white text-[18px] leading-8 text-gray-text lg:h-12 lg:w-[182px] lg:flex-none lg:text-[24px] hover:bg-sky focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function Chevron({ flip }: { flip?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden className={flip ? "rotate-180" : undefined}>
      <path d="M12.5 4.5 7 10l5.5 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Full-screen carousel of the static summary graphs. `index` null = closed. */
export function RankingViewer({ index, onIndexChange }: { index: number | null; onIndexChange: (i: number | null) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const count = RANKING_IMAGES.length;
  const open = index !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const go = useCallback((delta: number) => onIndexChange((((index ?? 0) + delta) % count + count) % count), [index, count, onIndexChange]);

  // Warm the cache for the neighbours.
  useEffect(() => {
    if (index === null) return;
    for (const d of [-1, 1]) new Image().src = rankingPreviewUrl(RANKING_IMAGES[(index + d + count) % count].slug);
  }, [index, count]);

  const current = index === null ? null : RANKING_IMAGES[index];

  return (
    <dialog
      ref={dialogRef}
      aria-label="גרפים מסכמים"
      onClose={() => onIndexChange(null)}
      onClick={(e) => e.target === e.currentTarget && onIndexChange(null)}
      onKeyDown={(e) => {
        // RTL: the left arrow goes forward.
        if (e.key === "ArrowLeft") go(1);
        if (e.key === "ArrowRight") go(-1);
      }}
      className="m-0 h-dvh max-h-none w-dvw max-w-none bg-transparent p-0 backdrop:bg-[#43464d]"
    >
      {current && (
        <div className="relative flex h-full flex-col items-center justify-center gap-5 px-3 lg:gap-8 lg:px-[130px]" onClick={(e) => e.target === e.currentTarget && onIndexChange(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- hosted static graphs, possibly on an external CDN */}
          <img src={rankingPreviewUrl(current.slug)} alt={current.title} className="max-h-[calc(100dvh-200px)] w-full bg-white object-contain lg:max-h-[calc(100dvh-170px)] lg:w-auto lg:max-w-full" />

          <button type="button" onClick={() => go(-1)} aria-label="הגרף הקודם" className={`${navButton} lg:right-[85px]`}>
            <Chevron flip />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="הגרף הבא" className={`${navButton} lg:left-[85px]`}>
            <Chevron />
          </button>

          <div className="flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-3 lg:w-auto lg:gap-x-[42px]">
            {/* Mobile: previous | counter | next in one row; on desktop the arrows are on the sides */}
            <div className="flex w-full items-center justify-between lg:contents">
              <button type="button" onClick={() => go(-1)} aria-label="הגרף הקודם" className={miniNav}>
                <Chevron flip />
              </button>
              <span dir="ltr" aria-live="polite" className="text-[18px] leading-8 text-white lg:text-[20px]">
                {(index ?? 0) + 1}/{count}
              </span>
              <button type="button" onClick={() => go(1)} aria-label="הגרף הבא" className={miniNav}>
                <Chevron />
              </button>
            </div>
            <a href={rankingDownloadUrl(current.slug)} download={`${current.slug}.png`} className={actionButton}>
              שמירת גרף
            </a>
            <button type="button" onClick={() => onIndexChange(null)} className={actionButton}>
              סגירה
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
