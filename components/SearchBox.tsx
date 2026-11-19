"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useMemo, useRef, useState } from "react";
import { searchAuthorities, type Searchable } from "@/lib/search";

type Props = {
  /** Authority name to pre-fill (authority page) */
  defaultValue?: string;
  className?: string;
};

// Accessible combobox (ARIA 1.2 list autocomplete). The list is fetched on first focus.
export function SearchBox({ defaultValue = "", className = "" }: Props) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState(defaultValue);
  const [items, setItems] = useState<Searchable[] | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const loading = useRef(false);

  const results = useMemo(() => (items ? searchAuthorities(items, query) : []), [items, query]);
  const showList = open && query.trim() !== "" && results.length > 0;

  async function load() {
    if (items || loading.current) return;
    loading.current = true;
    try {
      const res = await fetch("/api/authorities");
      if (res.ok) setItems(await res.json());
    } finally {
      loading.current = false;
    }
  }

  function choose(item: Searchable) {
    setQuery(item.name);
    setOpen(false);
    router.push(`/authority/${item.code}`);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      if (showList && results[active]) {
        e.preventDefault();
        choose(results[active]);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className={`relative ${className}`}>
      <div
        role="search"
        className="flex h-[60px] w-full items-center gap-[15px] rounded-[61px] border-2 border-royal bg-white py-2.5 pe-[8px] ps-[15px]"
      >
        <Image src="/images/search.svg" alt="" width={20} height={20} unoptimized aria-hidden />
        <input
          type="text"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList ? `${listId}-${active}` : undefined}
          aria-label="חיפוש רשות מקומית"
          placeholder="חיפוש רשות מקומית"
          autoComplete="off"
          value={query}
          onFocus={() => {
            void load();
            setOpen(true);
          }}
          onBlur={() => setOpen(false)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
            void load();
          }}
          onKeyDown={onKeyDown}
          className="min-w-0 flex-1 bg-transparent font-display text-[24px] font-normal tracking-normal text-slate outline-none placeholder:text-slate"
        />
      </div>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="רשויות מקומיות"
          className="absolute inset-x-0 top-full z-20 mt-2 max-h-[320px] overflow-auto rounded-[20px] bg-white py-2 text-start shadow-[0_4px_16px_rgb(0_0_0/0.15)]"
        >
          {results.map((item, i) => (
            <li
              key={item.code}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // mousedown (not click) so the input blur doesn't close the list first
              onMouseDown={(e) => {
                e.preventDefault();
                choose(item);
              }}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-6 py-2 text-[20px] leading-8 ${i === active ? "bg-sky" : ""}`}
            >
              {item.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
