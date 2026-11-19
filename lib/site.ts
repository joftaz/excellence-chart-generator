export const SITE_NAME = "דו״ח המצוינות של ישראל";

// Placeholder destinations; the header links are expected to change.
export const NAV_LINKS = [
  { label: "החלטת ממשלה", href: "#" },
  { label: "מתודולוגיה", href: "#" },
  { label: "יצירת קשר", href: "#" },
] as const;

export type SummaryCard = {
  title: string;
  icon: string;
  width: number;
  height: number;
};

// Visual order in RTL: first item is rightmost in the first row.
export const SUMMARY_CARDS: SummaryCard[] = [
  { title: "ממוצע ארצי ושיעור תלמידות", icon: "card-national-average", width: 110, height: 64 },
  { title: "פוטנציאל עפ״י מחוזות", icon: "card-potential-by-district", width: 123, height: 76 },
  { title: "דירוג 20 הרשויות הגדולות", icon: "card-top-20-largest", width: 116, height: 64 },
  { title: "דירוג 20 הרשויות המובילות", icon: "card-top-20-leading", width: 116, height: 64 },
  { title: "השוואה בין דוברי ערבית לעברית", icon: "card-arabic-hebrew", width: 130, height: 67 },
  { title: "המובילות בפוטנציאל", icon: "card-leading-in-potential", width: 93, height: 93 },
  { title: "מה הסיכוי של ילדך לעבוד בהייטק?", icon: "card-child-chances", width: 66, height: 67 },
  { title: "שוברות את תקרת הזכוכית", icon: "card-glass-ceiling", width: 180, height: 64 },
];

/** Cards shown on the authority page, in visual (RTL) order. */
export const AUTHORITY_PAGE_CARDS: SummaryCard[] = ["card-potential-by-district", "card-top-20-largest", "card-top-20-leading", "card-child-chances"].map(
  (icon) => SUMMARY_CARDS.find((c) => c.icon === icon)!,
);
