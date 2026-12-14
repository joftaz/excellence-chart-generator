"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { normalizeHe, type Searchable } from "@/lib/search";

type Props = {
  items: Searchable[];
  value: Searchable | null;
  color: string;
  /** Authorities already chosen in the other slots */
  taken: number[];
  placeholder: string;
  onChange: (item: Searchable | null) => void;
};

// One slot of the comparison: a button that opens a searchable list (ARIA combobox + listbox).
export function AuthorityPicker({ items, value, color, taken, placeholder, onChange }: Props) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const q = normalizeHe(query);
    return items.filter((i) => !taken.includes(i.code) && (!q || normalizeHe(i.name).includes(q)));
  }, [items, query, taken]);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const close = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  function choose(item: Searchable) {
    onChange(item);
    setOpen(false);
    setQuery("");
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={root} className="relative">
      <div className="flex h-[50px] w-full items-center rounded-[10px] border-2 border-black bg-white lg:w-[240px]">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => {
            setOpen((o) => !o);
            setActive(0);
          }}
          className="flex h-full min-w-0 flex-1 items-center gap-3 px-3 text-start text-[18px] text-ink"
        >
          <svg aria-hidden viewBox="0 0 12 8" className="size-3 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="m1 1.5 5 5 5-5" />
          </svg>
          <span aria-hidden className="size-[18px] shrink-0 rounded-full" style={{ background: color }} />
          <span className={`min-w-0 flex-1 truncate ${value ? "" : "text-gray-text"}`}>{value ? value.name : placeholder}</span>
        </button>
        {value && (
          <button type="button" aria-label={`הסרת ${value.name} מההשוואה`} onClick={() => onChange(null)} className="h-full px-3 text-[20px] text-gray-text">
            ×
          </button>
        )}
      </div>

      {open && (
        <div className="absolute start-0 top-[54px] z-20 w-full rounded-[10px] bg-white shadow-[0_2px_14px_rgb(0_0_0/0.2)] lg:w-[240px]">
          <input
            ref={input}
            type="text"
            role="combobox"
            aria-expanded
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={results[active] ? `${id}-${results[active].code}` : undefined}
            aria-label="חיפוש רשות מקומית"
            placeholder="חיפוש רשות מקומית"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            className="mx-3 mt-3 h-10 w-[calc(100%-24px)] border-b-2 border-black bg-transparent text-[18px] outline-none"
          />
          <ul id={`${id}-list`} role="listbox" aria-label="רשויות מקומיות" className="max-h-[380px] overflow-y-auto py-2">
            {results.length === 0 && <li className="px-4 py-2 text-[16px] text-gray-text">לא נמצאו רשויות</li>}
            {results.map((item, i) => (
              <li
                key={item.code}
                id={`${id}-${item.code}`}
                role="option"
                aria-selected={i === active}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => choose(item)}
                className={`cursor-pointer px-4 py-1.5 text-[18px] ${i === active ? "bg-[#fdf3cf]" : ""}`}
              >
                {item.name}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
