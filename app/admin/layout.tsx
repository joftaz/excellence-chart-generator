import type { Metadata } from "next";
import Link from "next/link";
import { isAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "ניהול - מדד בגרות הייטק", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const signedIn = await isAdmin();
  return (
    <div className="mx-auto max-w-[1000px] px-5 py-8 text-[18px] leading-7">
      {signedIn && (
        <nav className="mb-8 flex flex-wrap items-center gap-6 border-b border-gray-4 pb-4">
          <Link href="/admin" className="underline">שנים</Link>
          <Link href="/admin/settings" className="underline">הגדרות</Link>
          <form action="/api/admin/logout" method="post" className="ms-auto">
            <button type="submit" className="text-gray-text underline">יציאה</button>
          </form>
        </nav>
      )}
      {children}
    </div>
  );
}
