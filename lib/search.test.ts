import { describe, expect, it } from "vitest";
import { normalizeHe, searchAuthorities } from "./search";

const items = [
  { code: 1, name: "רמת גן" },
  { code: 2, name: "רמת השרון" },
  { code: 3, name: "קריית אונו" },
  { code: 4, name: "בני עי״ש" },
  { code: 5, name: "גן יבנה" },
];

describe("normalizeHe", () => {
  it("ignores quotes, spaces and double yod", () => {
    expect(normalizeHe("בני עי״ש")).toBe(normalizeHe("בני עיש"));
    expect(normalizeHe("קריית אונו")).toBe(normalizeHe("קרית אונו"));
  });
});

describe("searchAuthorities", () => {
  it("puts prefix matches before inner matches", () => {
    expect(searchAuthorities(items, "גן").map((i) => i.name)).toEqual(["גן יבנה", "רמת גן"]);
  });

  it("matches across the space and spelling variants", () => {
    expect(searchAuthorities(items, "רמתגן").map((i) => i.code)).toEqual([1]);
    expect(searchAuthorities(items, "קרית").map((i) => i.code)).toEqual([3]);
  });

  it("returns nothing for an empty query and respects the limit", () => {
    expect(searchAuthorities(items, "  ")).toEqual([]);
    expect(searchAuthorities(items, "ר", 1)).toHaveLength(1);
  });
});
