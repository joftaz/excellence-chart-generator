"use client";

import { useId, useState } from "react";

/** Small "i" button with an explanation popover; opens on hover, focus and click, closes on Escape. */
export function InfoTip({ title, children }: { title: string; children: React.ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-label={`הסבר: ${title}`}
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        className="grid size-5 place-items-center rounded-full border-[1.5px] border-ink text-[12px] font-bold leading-none text-ink focus-visible:ring-2 focus-visible:ring-royal/50"
      >
        i
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          dir="rtl"
          className="absolute bottom-[calc(100%+12px)] left-[-8px] z-10 whitespace-normal w-[220px] rounded-[10px] bg-white p-3 text-start text-[13px] font-normal leading-[1.4] shadow-[0_2px_12px_rgb(0_0_0/0.18)] lg:w-[280px]"
        >
          <strong className="block text-[14px] font-bold">{title}</strong>
          {children}
          <span aria-hidden className="absolute -bottom-1.5 left-[14px] size-3 rotate-45 bg-white shadow-[2px_2px_3px_rgb(0_0_0/0.08)]" />
        </span>
      )}
    </span>
  );
}
