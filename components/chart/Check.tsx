"use client";

export function Check({
  checked,
  onChange,
  color,
  label,
  display = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  color: string;
  label: string;
  display?: boolean;
}) {
  return (
    <label className="flex cursor-pointer select-none items-center gap-2.5 whitespace-nowrap">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className="grid size-[22px] place-items-center rounded-[6px] border-2 peer-focus-visible:ring-2 peer-focus-visible:ring-royal/50"
        style={{ borderColor: color, background: checked ? color : "#fff" }}
      >
        {checked && (
          <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 6.5 4.8 9 10 3.2" />
          </svg>
        )}
      </span>
      <span className={display ? "font-display text-[22px] font-normal tracking-normal lg:text-[22px]" : "text-[20px]"} style={display ? { color } : undefined}>
        {label}
      </span>
    </label>
  );
}
