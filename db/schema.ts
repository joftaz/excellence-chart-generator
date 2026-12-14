import { boolean, customType, integer, jsonb, pgTable, primaryKey, serial, smallint, text, timestamp } from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => "bytea" });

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
  /** "city" (עירונית) or "regional" (מועצה אזורית), from the update tool's "סוג רשות" column; null when unknown */
  authorityType: text("authority_type"),
  /** "פרסום רשות באתר": false hides the authority everywhere on the site (e.g. Mekuwe Israel, or an authority under review) */
  published: boolean("published").notNull().default(true),
});

const count = (name: string) => integer(name);

// Raw counts only. "Girls" columns are the subset of girls in each count.
const counts = () => ({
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
});

export const authorityYear = pgTable(
  "authority_year",
  {
    authorityCode: integer("authority_code")
      .notNull()
      .references(() => authority.code),
    year: smallint("year").notNull(),
    ...counts(),
  },
  (t) => [primaryKey({ columns: [t.authorityCode, t.year] })],
);

/**
 * The same counts per district and year. Filled by `npm run districts:build` (summing the authorities) until the
 * ministry's district figures for 2025 arrive (see docs/phase-4-plan.md); rates are always computed in code.
 */
export const districtYear = pgTable(
  "district_year",
  {
    district: text("district").notNull(),
    year: smallint("year").notNull(),
    ...counts(),
  },
  (t) => [primaryKey({ columns: [t.district, t.year] })],
);

/**
 * One upload of yearly data. `staged` holds the parsed table while the release is a draft; on publish the counts are
 * written to authority_year and the replaced values are kept in `previous` so the release can be undone.
 */
export const release = pgTable("release", {
  id: serial("id").primaryKey(),
  year: smallint("year").notNull(),
  /** draft | published | undone | cancelled */
  status: text("status").notNull(),
  sourceName: text("source_name"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  report: jsonb("report"),
  staged: jsonb("staged"),
  previous: jsonb("previous"),
});

/** Files per year: the summary graphs (kind "graph", slot = graph slug) and other material (kind "material"). Stored in the database until the Hasadna S3 is connected (lib/admin/files.ts). */
export const siteFile = pgTable("site_file", {
  id: serial("id").primaryKey(),
  year: smallint("year").notNull(),
  kind: text("kind").notNull(),
  slot: text("slot"),
  name: text("name").notNull(),
  mime: text("mime").notNull(),
  size: integer("size").notNull(),
  data: bytea("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Small site settings, e.g. `explorer_defaults` = authority codes the explorer opens with. */
export const setting = pgTable("setting", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
});

export type AuthorityRow = typeof authority.$inferSelect;
export type AuthorityYearRow = typeof authorityYear.$inferSelect;
export type DistrictYearRow = typeof districtYear.$inferSelect;
