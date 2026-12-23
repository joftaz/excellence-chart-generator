import { describe, expect, it } from "vitest";
import type { AuthorityRow, AuthorityYearRow } from "@/db/schema";
import { COUNT_KEYS } from "@/lib/data/columns";
import { siteTableRows } from "./export-table";
import { parseSiteTable } from "./site-table";

describe("siteTableRows", () => {
  it("is read back by the upload parser with the same values", () => {
    const authority: AuthorityRow = { code: 4739, name: "אבו סנאן", district: "צפון", sector: "ערבי", subSector: null, sizeClass: null, population: 14543, cluster: 3, authorityType: "regional", published: false };
    // A different number in every count, so a swapped column would show
    const counts = Object.fromEntries(COUNT_KEYS.flatMap((k, i) => [[k, 200 - i * 10], [`${k}Girls`, 100 - i * 5]]));
    const row = { authorityCode: 4739, year: 2025, ...counts } as AuthorityYearRow;

    const parsed = parseSiteTable(siteTableRows([{ authority, counts: row }]));

    expect(parsed.issues).toEqual([]);
    expect(parsed.authorities).toEqual([authority]);
    const expected: Record<string, unknown> = { ...row };
    for (const k of ["eligible", "eligibleGirls", "excellent", "excellentGirls"]) delete expected[k];
    expect(parsed.years).toEqual([expected]);
  });
});
