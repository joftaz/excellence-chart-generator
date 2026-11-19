import { describe, expect, it } from "vitest";
import { COUNT_COLUMNS, IDENTITY_COLUMNS } from "@/lib/data/columns";
import { parseRows } from "./parse";

function headerRow(): string[] {
  const header = Array<string>(51).fill("");
  for (const { index, includes } of Object.values(IDENTITY_COLUMNS)) header[index] = includes;
  for (const { index, includes, girls } of COUNT_COLUMNS) header[index] = girls ? `${includes} - בנות` : includes;
  return header;
}

function dataRow(over: Record<number, unknown> = {}): unknown[] {
  const row: unknown[] = Array(51).fill(null);
  Object.assign(row, { 0: 2024, 1: "תל אביב  ", 2: "1900000", 3: "חוף  השרון ", 4: "יהודי", 5: null, 6: "בינוני", 7: 7000, 8: "08", 9: 269, 10: 130, 23: 53, 24: 24, 35: 36, 36: 14 });
  return Object.assign(row, over);
}

describe("parseRows", () => {
  it("normalises names, codes and cluster and maps counts", () => {
    const { authorities, years, issues } = parseRows([headerRow(), dataRow()]);
    expect(issues).toEqual([]);
    expect(authorities).toEqual([
      { code: 1900000, name: "חוף השרון", district: "תל אביב", sector: "יהודי", subSector: null, sizeClass: "בינוני", population: 7000, cluster: 8 },
    ]);
    expect(years[0]).toMatchObject({ authorityCode: 1900000, year: 2024, learners: 269, learnersGirls: 130, math5: 53, math5Girls: 24, tech: 36, techGirls: 14 });
  });

  it("turns Excel errors and blanks into null and flags fractional counts", () => {
    const { years, issues } = parseRows([headerRow(), dataRow({ 23: "#N/A", 35: 0.16 })]);
    expect(years[0].math5).toBeNull();
    expect(years[0].tech).toBeUndefined();
    expect(issues).toHaveLength(1);
    expect(issues[0].message).toContain("invalid count");
  });

  it("takes authority attributes from the latest year and flags duplicates", () => {
    const rows = [headerRow(), dataRow({ 0: 2024, 3: "חדש", 8: 9 }), dataRow({ 0: 2020, 3: "ישן", 8: 5 }), dataRow({ 0: 2020 })];
    const { authorities, issues } = parseRows(rows);
    expect(authorities).toHaveLength(1);
    expect(authorities[0]).toMatchObject({ name: "חדש", cluster: 9 });
    expect(issues.some((i) => i.message.includes("duplicate"))).toBe(true);
  });

  it("rejects a workbook whose columns moved", () => {
    const header = headerRow();
    header[23] = "משהו אחר";
    expect(() => parseRows([header, dataRow()])).toThrow(/Unexpected workbook layout/);
  });

  it("skips blank rows and reports rows without code or year", () => {
    const { years, issues } = parseRows([headerRow(), Array(51).fill(null), dataRow({ 2: null })]);
    expect(years).toHaveLength(0);
    expect(issues).toHaveLength(1);
  });
});
