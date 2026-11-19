import { describe, expect, it } from "vitest";
import { NAV_LINKS, SUMMARY_CARDS } from "./site";
import { existsSync } from "node:fs";
import { join } from "node:path";

describe("site content", () => {
  it("has the 8 summary cards from the design, each with an existing icon", () => {
    expect(SUMMARY_CARDS).toHaveLength(8);
    for (const card of SUMMARY_CARDS) {
      expect(existsSync(join(process.cwd(), "public/images", `${card.icon}.svg`))).toBe(true);
    }
  });

  it("has the 3 header links", () => {
    expect(NAV_LINKS.map((l) => l.label)).toEqual(["החלטת ממשלה", "מתודולוגיה", "יצירת קשר"]);
  });
});
