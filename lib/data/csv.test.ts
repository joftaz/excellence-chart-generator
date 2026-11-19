import { describe, expect, it } from "vitest";
import type { AuthorityRow, AuthorityYearRow } from "@/db/schema";
import { authorityCsv } from "./csv";

const auth = { code: 1900000, name: "חוף השרון", district: "תל אביב", sector: "יהודי", subSector: null, sizeClass: null, population: null, cluster: 8 } as AuthorityRow;
const row = { authorityCode: 1900000, year: 2024, learners: 269, learnersGirls: 130, math5: 53, math5Girls: 24, tech: 36, techGirls: 14, p550: 17, p550Girls: 10 } as AuthorityYearRow;

describe("authorityCsv", () => {
  it("starts with a BOM, has a header and one row per year with rounded rates", () => {
    const csv = authorityCsv(auth, [row]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const [header, line] = csv.trim().split("\r\n");
    const cols = line.split(",");
    expect(cols).toHaveLength(header.split(",").length);
    expect(cols.slice(0, 3)).toEqual(["2024", "חוף השרון", "19.7"]);
  });
});
