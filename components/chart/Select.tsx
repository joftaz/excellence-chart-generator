import type { SelectHTMLAttributes } from "react";

/** Native select with the dropdown arrow on the right edge (the start side in RTL), as the designer asked. */
export function Select({ className = "", children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative block">
      <select {...props} className={`appearance-none rounded-[10px] border-2 border-black bg-white pe-2 ps-9 text-[18px] text-ink ${className}`}>
        {children}
      </select>
      <svg aria-hidden viewBox="0 0 12 8" className="pointer-events-none absolute start-2.5 top-1/2 size-3 -translate-y-1/2 text-ink" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="m1 1.5 5 5 5-5" />
      </svg>
    </span>
  );
}
