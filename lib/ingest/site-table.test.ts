import { describe, expect, it } from "vitest";
import { countOf, parseSiteTable, typeOf } from "./site-table";

const header = ["מחזור סיום", "מחוז חינוך", "סמל רשות מקומית", "שם רשות מקומית", "פרסום רשות באתר", "מגזר", "תת מגזר", "מספר תושבים נוכחי", 'אשכול למ"ס נוכחי', 'לומדים בי"ב', 'לומדים בי"ב - בנות', 'זכאים לבגרות שנבחנו במתמטיקה ברמה של 5 יח"ל', 'זכאים לבגרות שנבחנו במתמטיקה ברמה של 5 יח"ל - בנות', 'זכאים לבגרות שנבחנו באנגלית 5 יח"ל ומתמטיקה 5 יח"ל ופיסיקה או מדעי המחשב ברמה של 5 יח"ל', 'זכאים לבגרות שנבחנו באנגלית 5 יח"ל ומתמטיקה 5 יח"ל ופיסיקה או מדעי המחשב ברמה של 5 יח"ל - בנות', 'שיעור מהלומדים בי"ב - מתמטיקה 5 יח"ל'];

describe("countOf", () => {
  it("recognises counts and ignores rates", () => {
    expect(countOf('זכאים לבגרות שנבחנו במתמטיקה ברמה של 5 יח"ל - בנות')).toEqual({ key: "math5", girls: true });
    expect(countOf('5-5-0 - זכאים לבגרות שנבחנו באנגלית 5 יח"ל ומתמטיקה 5 יח"ל ולא פיסיקה או מדעי המחשב ברמה של 5 יח"ל')).toEqual({ key: "p550", girls: false });
    expect(countOf('מספר זכאים לבגרות שנבחנו במתמטיקה 5 יח"ל אנגלית 4 יח"ל ומדעי המחשב 5 יח"ל או פיסיקה 5 יח"ל-בנות')?.key).toBe("pEnglish4");
    expect(countOf('זכאים לבגרות שנבחנו באנגלית 5 יח"ל ומתמטיקה 5 יח"ל ופיסיקה או מדעי המחשב ברמה של 5 יח"ל')).toEqual({ key: "tech", girls: false });
    expect(countOf('שיעור מהלומדים בי"ב - מתמטיקה 5 יח"ל')).toBeNull();
    expect(countOf('פוטנציאל לבגרות הייטק - סה"כ תלמידים')).toBeNull();
  });
});

describe("typeOf", () => {
  it("maps the tool's authority type", () => {
    expect([typeOf("עירונית"), typeOf("מועצה אזורית"), typeOf(""), typeOf(null), typeOf("אחר")]).toEqual(["city", "regional", null, null, null]);
  });
});

describe("parseSiteTable", () => {
  const rows = [
    header,
    [2025, "צפון", 4739, "אבו סנאן", true, "ערבי", "ערבי", 14543, 3, 180, 84, 20, 10, 13, 5, 0.1],
    [2025, "מרכז", 0, "מקווה ישראל", false, "יהודי", 0, 0, 0, 100, 40, 5, 6, 1, 1, 0.1],
    [],
  ];
  it("reads authorities and counts by header, and keeps the publish flag", () => {
    const { authorities, years, issues } = parseSiteTable(rows);
    expect(authorities.map((a) => [a.code, a.published, a.cluster])).toEqual([[4739, true, 3], [0, false, null]]);
    expect(years[0]).toMatchObject({ authorityCode: 4739, year: 2025, learners: 180, learnersGirls: 84, math5: 20, math5Girls: 10, tech: 13, techGirls: 5 });
    expect(issues.map((i) => i.message).join()).toContain("girls (6) above total (5)");
  });
  it("rejects a layout without the required columns", () => {
    expect(() => parseSiteTable([["a", "b"], [1, 2]])).toThrow(/Unexpected table layout/);
  });
});
