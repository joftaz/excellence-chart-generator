import { describe, expect, it } from "vitest";
import { aggregate, countFor, girlsSharePct, latestYears, ratePct, series } from "./metrics";

// Hof HaSharon 2024 from the Ministry workbook: 269 learners (130 girls), math5 53 (24), tech 36 (14).
const hof = { year: 2024, learners: 269, learnersGirls: 130, math5: 53, math5Girls: 24, tech: 36, techGirls: 14 };

describe("rates", () => {
  it("matches the printed 2024 report (19.7% math, 13.4% tech)", () => {
    expect(ratePct(hof, "math5", "all")).toBeCloseTo(19.7, 1);
    expect(ratePct(hof, "tech", "all")).toBeCloseTo(13.4, 1);
  });

  it("derives boys as total minus girls", () => {
    expect(countFor(hof, "math5", "boys")).toBe(29);
    expect(ratePct(hof, "math5", "boys")).toBeCloseTo((29 / 139) * 100, 5);
    expect(ratePct(hof, "math5", "girls")).toBeCloseTo((24 / 130) * 100, 5);
  });

  it("is null when data is missing or there are no learners", () => {
    expect(ratePct({ year: 2020, learners: 0, math5: 0 }, "math5", "all")).toBeNull();
    expect(ratePct({ year: 2020, learners: 100 }, "math5", "all")).toBeNull();
    expect(ratePct({ year: 2020, learners: 100, math5: 5 }, "math5", "boys")).toBeNull();
  });

  it("computes girls' share among those who reached a level", () => {
    expect(girlsSharePct(hof, "math5")).toBeCloseTo((24 / 53) * 100, 5);
    expect(girlsSharePct({ year: 2024, math5: 0, math5Girls: 0 }, "math5")).toBeNull();
  });
});

describe("series", () => {
  it("is sorted by year and keeps gaps as null", () => {
    const rows = [
      { year: 2016, learners: 100, math5: 10 },
      { year: 2014, learners: 100, math5: 5 },
      { year: 2015, learners: 0, math5: 0 },
    ];
    expect(series(rows, "math", "all")).toEqual([
      { year: 2014, value: 5 },
      { year: 2015, value: null },
      { year: 2016, value: 10 },
    ]);
  });
});

describe("aggregate", () => {
  it("sums counts and ignores nulls", () => {
    const total = aggregate(
      [
        { year: 2024, learners: 100, learnersGirls: 50, math5: 10, math5Girls: 4 },
        { year: 2024, learners: 200, learnersGirls: 90, math5: null, math5Girls: null },
      ],
      2024,
    );
    expect(total).toMatchObject({ learners: 300, learnersGirls: 140, math5: 10, math5Girls: 4, tech: null });
  });
});

describe("latestYears", () => {
  it("returns the last N distinct years ascending", () => {
    expect(latestYears([{ year: 2022 }, { year: 2020 }, { year: 2021 }, { year: 2022 }], 2)).toEqual([2021, 2022]);
  });
});
