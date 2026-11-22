import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RANKING_IMAGES, rankingIndexForIcon } from "./rankings";
import { SUMMARY_CARDS } from "./site";

describe("ranking images", () => {
  it("has a hosted PNG and preview for every image", () => {
    for (const { slug } of RANKING_IMAGES) {
      for (const ext of ["png", "webp"]) expect(existsSync(join(process.cwd(), "public/rankings", `${slug}.${ext}`))).toBe(true);
    }
  });

  it("has the all-graphs zip", () => {
    expect(existsSync(join(process.cwd(), "public/rankings/all-graphs.zip"))).toBe(true);
  });

  it("has one image per summary card, in card order", () => {
    expect(SUMMARY_CARDS.map((c) => rankingIndexForIcon(c.icon))).toEqual(SUMMARY_CARDS.map((_, i) => i));
  });
});
