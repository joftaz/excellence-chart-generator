import { describe, expect, it } from "vitest";
import { explorerCsv } from "./explorer-csv";
import { districtRows, parseState, placeLines, toQuery, yearsOf, type Place } from "./explorer";

const row = (year: number, learners: number, learnersGirls: number, math5: number, math5Girls: number) => ({ year, learners, learnersGirls, math5, math5Girls });

describe("districtRows", () => {
  it("sums raw counts per district and year (rates are not averaged)", () => {
    const out = districtRows([
      { district: "צפון", ...row(2023, 100, 50, 10, 4) },
      { district: "צפון", ...row(2023, 300, 150, 90, 40) },
      { district: "דרום", ...row(2023, 200, 100, 20, 10) },
      { district: "צפון", ...row(2024, 100, 50, 20, 10) },
    ]);
    expect(Object.keys(out).sort()).toEqual(["דרום", "צפון"]);
    expect(out["צפון"].map((r) => r.year)).toEqual([2023, 2024]);
    expect(out["צפון"][0]).toMatchObject({ learners: 400, math5: 100, math5Girls: 44 });
  });
});

const place = (key: string, rows: ReturnType<typeof row>[]): Place => ({ key, label: key, color: "#000", rows });

describe("placeLines", () => {
  const places = [place("A", [row(2023, 100, 50, 10, 6), row(2024, 100, 50, 20, 10)])];
  it("gives one line per place, or a solid girls + dashed boys pair in the comparison view", () => {
    expect(placeLines(places, [2023, 2024], "math", "all")).toHaveLength(1);
    const cmp = placeLines(places, [2023, 2024], "math", "compare");
    expect(cmp.map((l) => [l.dashed, l.chipLabel])).toEqual([[false, "A · תלמידות"], [true, "A · תלמידים"]]);
    expect(placeLines(places, [2023, 2024], "math", "all")[0].chipLabel).toBe("A");
    // Shares of those who reached math: girls 6/10 and 10/20, boys the rest, so each year adds up to 100%.
    expect(cmp[0].points).toEqual([60, 50]);
    expect(cmp[1].points).toEqual([40, 50]);
  });
  it("leaves gaps for years a place does not have", () => {
    const [line] = placeLines(places, [2022, 2023, 2024], "math", "all");
    expect(line.points).toEqual([null, 10, 20]);
  });
  it("takes the latest years of all places", () => {
    expect(yearsOf(places, 1)).toEqual([2024]);
  });
});

describe("explorer state in the URL", () => {
  it("round-trips and ignores bad input", () => {
    const s = parseState({ tab: "authority", group: "type", subject: "math", view: "compare", authorities: "5,7,7,x,9,11", hide: "צפון" });
    expect(s).toEqual({ tab: "authority", group: "type", subject: "math", view: "compare", codes: [5, 7, 9], hidden: ["צפון"] });
    expect(parseState({ tab: "nope", subject: "zzz", view: "x" })).toEqual({ tab: "district", group: "district", subject: "tech", view: "all", codes: [], hidden: [] });
    expect(toQuery(parseState({}))).toBe("");
    expect(parseState(Object.fromEntries(new URLSearchParams(toQuery(s))))).toEqual(s);
  });
});

describe("explorerCsv", () => {
  it("writes one row per place x year x group", () => {
    const csv = explorerCsv([place("A", [row(2024, 100, 50, 20, 10)])], [2024], "math", "compare").split("\r\n");
    expect(csv).toHaveLength(4); // header + girls + boys + trailing ""
    expect(csv[1]).toBe("2024,A,מתמטיקה 5 יח״ל,תלמידות,10,50,20");
    expect(csv[2]).toBe("2024,A,מתמטיקה 5 יח״ל,תלמידים,10,50,20");
  });
});
