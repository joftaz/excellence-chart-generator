import { and, count, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { authorityYear, release } from "@/db/schema";
import { requireAdmin } from "@/lib/admin/auth";
import { listFiles, MATERIAL_SLOTS } from "@/lib/admin/files";
import { getDb } from "@/lib/db";
import { RANKING_IMAGES } from "@/lib/rankings";
import type { Report } from "@/lib/ingest/apply";
import { DataUpload, UndoButton } from "@/components/admin/DataUpload";
import { DeleteFile, GraphSlot, MaterialUpload } from "@/components/admin/FileUploads";

export const dynamic = "force-dynamic";

const STATUS: Record<string, string> = { published: "פורסם", undone: "בוטל", cancelled: "בוטלה טיוטה", draft: "טיוטה" };
const h2 = "mt-12 font-display text-[28px] font-normal leading-tight tracking-normal text-slate";

export default async function YearPage({ params }: { params: Promise<{ year: string }> }) {
  await requireAdmin();
  const year = Number((await params).year);
  if (!Number.isInteger(year) || year < 2000 || year > 2100) notFound();

  const db = getDb();
  const [releases, files, [draft], [current]] = await Promise.all([
    db.select({ id: release.id, status: release.status, sourceName: release.sourceName, createdAt: release.createdAt, publishedAt: release.publishedAt }).from(release).where(eq(release.year, year)).orderBy(desc(release.id)).limit(15),
    listFiles(year),
    db.select().from(release).where(and(eq(release.year, year), eq(release.status, "draft"))).orderBy(desc(release.id)).limit(1),
    db.select({ rows: count() }).from(authorityYear).where(eq(authorityYear.year, year)),
  ]);
  const latestPublished = releases.find((r) => r.status === "published")?.id;
  const graphBySlot = new Map(files.filter((f) => f.kind === "graph").map((f) => [f.slot, { id: f.id, name: f.name, size: f.size, mime: f.mime }]));
  const materials = files.filter((f) => f.kind === "material");
  const when = (d: Date | null) => (d ? new Intl.DateTimeFormat("he-IL", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jerusalem" }).format(d) : "");

  return (
    <>
      <p><Link href="/admin" className="underline">← כל השנים</Link></p>
      <h1 className="mt-2 font-display text-[44px] font-normal leading-tight tracking-normal text-slate">שנת {year}</h1>

      <h2 className={h2}>נתונים</h2>
      <p className="mb-4 text-gray-text">מעלים את הטבלה, רואים דוח בדיקה, ורק אז מפרסמים. הנתונים מתעדכנים באתר מיד אחרי הפרסום.</p>
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[10px] border border-gray-4 p-4">
        {current.rows > 0 ? (
          <>
            <span>הנתונים שבאתר לשנת {year}: {current.rows} רשויות.</span>
            <a href={`/api/admin/data/export?year=${year}`} download className="inline-flex h-[40px] items-center rounded-[10px] border-2 border-black px-4 text-[16px]">הורדת הנתונים (xlsx)</a>
          </>
        ) : (
          <span>אין עדיין באתר נתונים לשנת {year}.</span>
        )}
      </div>
      <DataUpload year={year} draft={draft ? { id: draft.id, sourceName: draft.sourceName, report: draft.report as Report } : null} />
      {releases.length > 0 && (
        <ul className="mt-6 flex flex-col gap-1 text-[16px]">
          {releases.map((r) => (
            <li key={r.id}>{when(r.publishedAt ?? r.createdAt)} · {STATUS[r.status] ?? r.status} · {r.sourceName} {r.id === latestPublished && <> · <UndoButton id={r.id} /></>}</li>
          ))}
        </ul>
      )}

      <h2 className={h2}>גרפים מסכמים</h2>
      <p className="mb-4 text-gray-text">שמונת הגרפים בכרטיסים. בכל כרטיס: «העלאת קובץ» מעלה תמונה (כל פורמט תמונה), ולחיצה על התמונה שהועלתה פותחת אותה בגודל מלא. באתר מוצג הגרף האחרון שהועלה.</p>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {RANKING_IMAGES.map((r) => <GraphSlot key={r.slug} year={year} slot={r.slug} title={r.title} file={graphBySlot.get(r.slug) ?? null} />)}
      </ul>

      <h2 className={h2}>קבצים נוספים</h2>
      <p className="mb-4 text-gray-text">למשל הדו״ח המלא, שהכפתור בעמוד הבית מוביל אליו. בוחרים קובץ ואז לוחצים «העלאה».</p>
      <MaterialUpload year={year} slots={[...MATERIAL_SLOTS]} />
      {materials.length === 0 && <p className="mt-4 text-gray-text">עדיין לא הועלו קבצים לשנת {year}.</p>}
      {materials.length > 0 && (
        <ul className="mt-4 flex flex-col gap-1">
          {materials.map((f) => (
            <li key={f.id}><a href={`/api/files/${f.id}`} className="underline">{f.name}</a> · {MATERIAL_SLOTS.find((s) => s.slot === f.slot)?.label ?? "אחר"} · {Math.round(f.size / 1024)}KB · <DeleteFile id={f.id} name={f.name} /></li>
          ))}
        </ul>
      )}
    </>
  );
}
