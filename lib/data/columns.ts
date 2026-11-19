// Mapping of the Ministry workbook (tab "2014 - 2024") to our raw-count fields.
// Only raw counts are stored; every rate is computed in code (lib/data/metrics.ts).

export const COUNT_KEYS = [
  "learners", // לומדים בי"ב
  "eligible", // זכאים לבגרות
  "excellent", // מצטיינים
  "english5", // באנגלית ברמה של 5 יח"ל
  "math5", // במתמטיקה ברמה של 5 יח"ל
  "physics5", // בפיסיקה ברמה של 5 יח"ל
  "cs5", // במדעי המחשב ברמה של 5 יח"ל
  "tech", // אנגלית 5 + מתמטיקה 5 + (פיסיקה או מדעי המחשב 5)  == "הייטק"
  "p550", // 5-5-0: אנגלית 5 + מתמטיקה 5, ללא פיסיקה/מדמ"ח
  "p554", // 5-5-4: אנגלית 5 + פיסיקה/מדמ"ח 5, מתמטיקה 4
  "pEnglish4", // מתמטיקה 5 + פיסיקה/מדמ"ח 5, אנגלית 4
] as const;

export type CountKey = (typeof COUNT_KEYS)[number];
export type CountField = CountKey | `${CountKey}Girls`;

type ColumnSpec = {
  /** 0-based column index in the sheet */
  index: number;
  key: CountKey;
  girls: boolean;
  /** Substring the header must contain (guards against a reshuffled workbook) */
  includes: string;
};

const spec = (index: number, key: CountKey, girls: boolean, includes: string): ColumnSpec => ({
  index,
  key,
  girls,
  includes,
});

export const COUNT_COLUMNS: ColumnSpec[] = [
  spec(9, "learners", false, 'לומדים בי"ב'),
  spec(10, "learners", true, 'לומדים בי"ב'),
  spec(11, "eligible", false, "זכאים לבגרות"),
  spec(12, "eligible", true, "זכאים לבגרות"),
  spec(15, "excellent", false, "מצטיינים"),
  spec(16, "excellent", true, "מצטיינים"),
  spec(19, "english5", false, "באנגלית ברמה של 5"),
  spec(20, "english5", true, "באנגלית ברמה של 5"),
  spec(23, "math5", false, "במתמטיקה ברמה של 5"),
  spec(24, "math5", true, "במתמטיקה ברמה של 5"),
  spec(27, "physics5", false, "בפיסיקה ברמה של 5"),
  spec(28, "physics5", true, "בפיסיקה ברמה של 5"),
  spec(31, "cs5", false, "במדעי המחשב ברמה של 5"),
  spec(32, "cs5", true, "במדעי המחשב ברמה של 5"),
  spec(35, "tech", false, "באנגלית 5 יח\"ל ומתמטיקה 5 יח\"ל ופיסיקה או מדעי המחשב"),
  spec(36, "tech", true, "באנגלית 5 יח\"ל ומתמטיקה 5 יח\"ל ופיסיקה או מדעי המחשב"),
  spec(39, "p550", false, "5-5-0 - זכאים"),
  spec(40, "p550", true, "5-5-0 - זכאים"),
  spec(43, "p554", false, "5-5-4 - זכאים לבגרות שנבחנו באנגלית 5"),
  spec(44, "p554", true, "5-5-4 - זכאים לבגרות שנבחנו באנגלית 5"),
  spec(47, "pEnglish4", false, "אנגלית 4 יח\"ל"),
  spec(48, "pEnglish4", true, "אנגלית 4 יח\"ל"),
];

export const IDENTITY_COLUMNS = {
  year: { index: 0, includes: "מחזור סיום" },
  district: { index: 1, includes: "מחוז" },
  code: { index: 2, includes: "סמל רשות" },
  name: { index: 3, includes: "שם רשות" },
  sector: { index: 4, includes: "מגזר" },
  subSector: { index: 5, includes: "תת מגזר" },
  sizeClass: { index: 6, includes: "גודל יישוב" },
  population: { index: 7, includes: "מספר תושבים" },
  cluster: { index: 8, includes: "אשכול" },
} as const;

export const DEFAULT_SHEET = "2014 - 2024";
