import Link from "next/link";
import { sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin/auth";
import { getDb } from "@/lib/db";
import { NewYearForm } from "@/components/admin/NewYearForm";

export const dynamic = "force-dynamic";

type YearRow = { year: number; authorities: number; published: number; graphs: number; files: number; draft: number };

export default async function AdminHome() {
  await requireAdmin();
  const { rows } = await getDb().execute<YearRow>(sql`
    with years as (
      select year from authority_year union select year from release union select year from site_file
    )
    select y.year::int as year,
      (select count(*)::int from authority_year a where a.year = y.year) as authorities,
      (select count(*)::int from release r where r.year = y.year and r.status = 'published') as published,
      (select count(*)::int from site_file f where f.year = y.year and f.kind = 'graph') as graphs,
      (select count(*)::int from site_file f where f.year = y.year and f.kind = 'material') as files,
      (select count(*)::int from release r where r.year = y.year and r.status = 'draft') as draft
    from years y order by y.year desc`);

  return (
    <>
      <h1 className="font-display text-[36px] font-normal leading-tight tracking-normal text-slate">ניהול שנים</h1>
      <p className="mt-2 text-gray-text">בוחרים שנה כדי להעלות נתונים, גרפים וקבצים. אפשר גם לעדכן שנה קיימת.</p>
      <table className="mt-6 w-full text-start">
        <thead>
          <tr className="border-b border-gray-4 text-start">
            <th className="py-2 text-start">שנה</th><th className="text-start">רשויות עם נתונים</th><th className="text-start">גרפים</th><th className="text-start">קבצים</th><th className="text-start">טיוטה</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.year} className="border-b border-gray-4/50">
              <td className="py-3"><Link href={`/admin/year/${r.year}`} className="font-display text-[24px] tracking-normal underline">{r.year}</Link></td>
              <td>{r.authorities}</td><td>{r.graphs} / 8</td><td>{r.files}</td><td>{r.draft ? "יש טיוטה" : "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <NewYearForm />
    </>
  );
}
