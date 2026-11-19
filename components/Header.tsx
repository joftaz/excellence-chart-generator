"use client";

import Link from "next/link";
import { useState } from "react";
import { NAV_LINKS, SITE_NAME } from "@/lib/site";

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="bg-slate text-[18px] leading-7 text-white">
      <div className="flex min-h-[60px] items-center justify-between px-5 lg:ps-8 lg:pe-[46px]">
        <Link href="/" className="py-4 lg:py-0">
          {SITE_NAME}
        </Link>

        <button
          type="button"
          className="p-2 lg:hidden"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label="תפריט"
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden className="block h-0.5 w-6 bg-white" />
          <span aria-hidden className="mt-1.5 block h-0.5 w-6 bg-white" />
          <span aria-hidden className="mt-1.5 block h-0.5 w-6 bg-white" />
        </button>

        <nav
          id="site-nav"
          aria-label="ראשי"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-[60px] z-10 flex-col gap-1 bg-slate px-5 pb-4 lg:static lg:flex lg:flex-row lg:gap-8 lg:bg-transparent lg:p-0`}
        >
          {NAV_LINKS.map((link) => (
            <a key={link.label} href={link.href} className="py-2 text-gray-4 hover:text-white lg:py-0">
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
