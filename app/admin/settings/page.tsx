import { asc } from "drizzle-orm";
import { authority } from "@/db/schema";
import { requireAdmin } from "@/lib/admin/auth";
import { EXPLORER_DEFAULTS, getSetting } from "@/lib/admin/settings";
import { getDb } from "@/lib/db";
import { ExplorerDefaults, PublishToggles } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";
const h2 = "mt-10 font-display text-[28px] font-normal leading-tight tracking-normal text-slate";

export default async function SettingsPage() {
  await requireAdmin();
  const [authorities, defaults] = await Promise.all([
    getDb().select({ code: authority.code, name: authority.name, published: authority.published }).from(authority).orderBy(asc(authority.name)),
    getSetting<number[]>(EXPLORER_DEFAULTS),
  ]);
  return (
    <>
      <h1 className="font-display text-[36px] font-normal leading-tight tracking-normal text-slate">הגדרות</h1>
      <h2 className={h2}>רשויות שבהן נפתח הכלי ההשוואתי</h2>
      <p className="mb-4 text-gray-text">אם לא נבחרו, נפתח עם שלוש הרשויות המובילות בבגרות הייטק. מי שכבר השתמש בכלי רואה את הבחירה האחרונה שלו.</p>
      <ExplorerDefaults authorities={authorities} defaults={defaults ?? []} />
      <h2 className={h2}>פרסום רשויות</h2>
      <PublishToggles authorities={authorities} />
    </>
  );
}
