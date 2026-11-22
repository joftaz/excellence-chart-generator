// Static summary graphs ("מסכמות") supplied by the designer as 3x PNGs (public/rankings/<slug>.png, plus a
// generated <slug>.webp preview). Set NEXT_PUBLIC_RANKING_IMAGES_BASE_URL to serve them from S3/CDN instead.
const BASE_URL = (process.env.NEXT_PUBLIC_RANKING_IMAGES_BASE_URL ?? "/rankings").replace(/\/$/, "");

export type RankingImage = {
  /** Same as the summary card icon without the "card-" prefix; also the file name. */
  slug: string;
  title: string;
};

// Same order as SUMMARY_CARDS (visual RTL order), which is the order of the viewer.
export const RANKING_IMAGES: RankingImage[] = [
  { slug: "national-average", title: "ממוצע ארצי ושיעור תלמידות" },
  { slug: "potential-by-district", title: "פוטנציאל עפ״י מחוזות" },
  { slug: "top-20-largest", title: "דירוג 20 הרשויות הגדולות" },
  { slug: "top-20-leading", title: "דירוג 20 הרשויות המובילות" },
  { slug: "arabic-hebrew", title: "השוואה בין דוברי ערבית לעברית" },
  { slug: "leading-in-potential", title: "המובילות בפוטנציאל" },
  { slug: "child-chances", title: "מה הסיכוי של ילדך לעבוד בהייטק?" },
  { slug: "glass-ceiling", title: "שוברות את תקרת הזכוכית" },
];

export const rankingPreviewUrl = (slug: string) => `${BASE_URL}/${slug}.webp`;
export const rankingDownloadUrl = (slug: string) => `${BASE_URL}/${slug}.png`;

/** Index of the card's image in RANKING_IMAGES (cards use `card-<slug>` icons). */
export const rankingIndexForIcon = (icon: string) => RANKING_IMAGES.findIndex((r) => `card-${r.slug}` === icon);
export const rankingsZipUrl = () => `${BASE_URL}/all-graphs.zip`;
