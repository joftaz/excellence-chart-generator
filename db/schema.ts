import { integer, pgTable, primaryKey, smallint, text } from "drizzle-orm/pg-core";

export const authority = pgTable("authority", {
  /** Official local authority code (סמל רשות מקומית) */
  code: integer("code").primaryKey(),
  name: text("name").notNull(),
  district: text("district").notNull(),
  sector: text("sector").notNull(),
  subSector: text("sub_sector"),
  sizeClass: text("size_class"),
  population: integer("population"),
  /** CBS socio-economic cluster, 1-10 */
  cluster: smallint("cluster"),
});

const count = (name: string) => integer(name);

// Raw counts only. "Girls" columns are the subset of girls in each count.
export const authorityYear = pgTable(
  "authority_year",
  {
    authorityCode: integer("authority_code")
      .notNull()
      .references(() => authority.code),
    year: smallint("year").notNull(),
    learners: count("learners"),
    learnersGirls: count("learners_girls"),
    eligible: count("eligible"),
    eligibleGirls: count("eligible_girls"),
    excellent: count("excellent"),
    excellentGirls: count("excellent_girls"),
    english5: count("english5"),
    english5Girls: count("english5_girls"),
    math5: count("math5"),
    math5Girls: count("math5_girls"),
    physics5: count("physics5"),
    physics5Girls: count("physics5_girls"),
    cs5: count("cs5"),
    cs5Girls: count("cs5_girls"),
    tech: count("tech"),
    techGirls: count("tech_girls"),
    p550: count("p550"),
    p550Girls: count("p550_girls"),
    p554: count("p554"),
    p554Girls: count("p554_girls"),
    pEnglish4: count("p_english4"),
    pEnglish4Girls: count("p_english4_girls"),
  },
  (t) => [primaryKey({ columns: [t.authorityCode, t.year] })],
);

export type AuthorityRow = typeof authority.$inferSelect;
export type AuthorityYearRow = typeof authorityYear.$inferSelect;
