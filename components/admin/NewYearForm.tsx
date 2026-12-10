"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function NewYearForm() {
  const router = useRouter();
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const valid = /^20\d\d$/.test(year);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) router.push(`/admin/year/${year}`);
      }}
      className="mt-10 flex items-end gap-3"
    >
      <label className="flex flex-col gap-1">שנה חדשה או קיימת
        <input value={year} onChange={(e) => setYear(e.target.value)} inputMode="numeric" className="h-[50px] w-[140px] rounded-[10px] border-2 border-black px-3" />
      </label>
      <button type="submit" disabled={!valid} className="h-[50px] rounded-[10px] bg-charcoal px-6 font-display text-[22px] tracking-normal text-white disabled:opacity-50">פתיחה</button>
    </form>
  );
}
