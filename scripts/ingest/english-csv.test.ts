import { describe, expect, it } from "vitest";
import { parseEnglishCsv } from "./english-csv";

const header = Array(19).fill("x");
header[16] = "5-5-0 - מספר כולל ללא אנגלית";

describe("parseEnglishCsv", () => {
  it("reads total and girls, treating errors as null", () => {
    const row = (name: string, t: string, g: string) => {
      const r = Array(19).fill("0");
      r[0] = name;
      r[16] = t;
      r[17] = g;
      return r.join(",");
    };
    const csv = [header.join(","), row("אבו גוש", "1", "1"), row('"רשות, עם פסיק"', "#N/A", ""), ""].join("\n");
    expect(parseEnglishCsv(csv)).toEqual([
      { name: "אבו גוש", total: 1, girls: 1 },
      { name: "רשות, עם פסיק", total: null, girls: null },
    ]);
  });

  it("rejects a different layout", () => {
    expect(() => parseEnglishCsv(Array(19).fill("x").join(","))).toThrow(/Unexpected CSV layout/);
  });
});
