"use client";

import { useCallback, useEffect, useRef } from "react";
import { RANKING_IMAGES, rankingDownloadUrl, rankingPreviewUrl } from "@/lib/rankings";

const navButton =
  "absolute top-1/2 flex h-[60px] w-[50px] -translate-y-1/2 items-center justify-center rounded-[9px] bg-white text-ink shadow-card hover:bg-sky focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const actionButton =
  "flex h-12 w-[182px] items-center justify-center rounded-[9px] border border-gray-4 bg-white text-[24px] leading-8 text-gray-text hover:bg-sky focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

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
        <div className="relative flex h-full flex-col items-center justify-center gap-8 px-[70px] lg:px-[130px]" onClick={(e) => e.target === e.currentTarget && onIndexChange(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- hosted static graphs, possibly on an external CDN */}
          <img src={rankingPreviewUrl(current.slug)} alt={current.title} className="max-h-[calc(100dvh-170px)] w-auto max-w-full bg-white object-contain" />

          <button type="button" onClick={() => go(-1)} aria-label="הגרף הקודם" className={`${navButton} right-3 lg:right-[85px]`}>
            <Chevron flip />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="הגרף הבא" className={`${navButton} left-3 lg:left-[85px]`}>
            <Chevron />
          </button>

          <div className="flex flex-wrap items-center justify-center gap-x-[42px] gap-y-3">
            <button type="button" onClick={() => onIndexChange(null)} className={actionButton}>
              סגירה
            </button>
            <a href={rankingDownloadUrl(current.slug)} download={`${current.slug}.png`} className={actionButton}>
              שמירת גרף
            </a>
            <span dir="ltr" aria-live="polite" className="text-[24px] leading-8 text-white">
              {(index ?? 0) + 1}/{count}
            </span>
          </div>
        </div>
      )}
    </dialog>
  );
}
