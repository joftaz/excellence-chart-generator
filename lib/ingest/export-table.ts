import type { AuthorityRow, AuthorityYearRow } from "@/db/schema";
import type { CountKey } from "@/lib/data/columns";

/**
 * The site's current data of one year in the layout of the upload sheet "פלט - טבלה לאתר", so an admin can
 * check it, fix it in Excel and upload it again (parseSiteTable reads it back).
 * "eligible" and "excellent" are shown for checking only; an upload leaves them as they are.
 */
const COUNT_HEADERS: [CountKey, string][] = [
  ["learners", 'לומדים בי"ב'],
  ["eligible", "זכאים לבגרות"],
  ["excellent", "מצטיינים"],
  ["english5", 'זכאים לבגרות שנבחנו באנגלית ברמה של 5 יח"ל'],
  ["math5", 'זכאים לבגרות שנבחנו במתמטיקה ברמה של 5 יח"ל'],
  ["physics5", 'זכאים לבגרות שנבחנו בפיסיקה ברמה של 5 יח"ל'],
  ["cs5", 'זכאים לבגרות שנבחנו במדעי המחשב ברמה של 5 יח"ל'],
  ["tech", 'זכאים לבגרות שנבחנו באנגלית 5 יח"ל ומתמטיקה 5 יח"ל ופיסיקה או מדעי המחשב ברמה של 5 יח"ל'],
  ["p550", '5-5-0 - זכאים לבגרות שנבחנו באנגלית 5 יח"ל ומתמטיקה 5 יח"ל ללא פיסיקה ומדעי המחשב'],
  ["p554", '5-5-4 - זכאים לבגרות שנבחנו באנגלית 5 יח"ל ופיסיקה או מדעי המחשב, מתמטיקה 4 יח"ל'],
  ["pEnglish4", 'זכאים במתמטיקה 5 יח"ל אנגלית 4 יח"ל ופיסיקה או מדעי המחשב 5 יח"ל'],
];

const IDENTITY_HEADERS = ["מחזור סיום", "מחוז חינוך", "סמל רשות מקומית", "שם רשות מקומית", "פרסום רשות באתר", "סוג רשות", "מגזר", "תת מגזר", "גודל יישוב", "מספר תושבים", 'אשכול למ"ס'];

const TYPE_TEXT: Record<string, string> = { city: "עירונית", regional: "מועצה אזורית" };

export function siteTableRows(rows: { authority: AuthorityRow; counts: AuthorityYearRow }[]): (string | number | boolean | null)[][] {
  const header = [...IDENTITY_HEADERS, ...COUNT_HEADERS.flatMap(([, label]) => [label, `${label} - בנות`])];
  return [
    header,
    ...rows.map(({ authority: a, counts }) => [
      counts.year,
      a.district,
      a.code,
      a.name,
      a.published,
      a.authorityType ? (TYPE_TEXT[a.authorityType] ?? null) : null,
      a.sector,
      a.subSector,
      a.sizeClass,
      a.population,
      a.cluster,
      ...COUNT_HEADERS.flatMap(([key]) => [counts[key], counts[`${key}Girls`]]),
    ]),
  ];
}
