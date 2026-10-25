import { describe, expect, it } from "vitest";
import { COVER_PALETTE, coverColors } from "./cover";

describe("coverColors", () => {
  it("is deterministic per slug and always from the palette", () => {
    const a = coverColors("tesfaye-gabiso");
    expect(coverColors("tesfaye-gabiso")).toEqual(a);
    expect(COVER_PALETTE).toContainEqual(a);
  });

  it("spreads different slugs across the palette", () => {
    const seen = new Set(
      ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"].map((s) => coverColors(s).bg),
    );
    expect(seen.size).toBeGreaterThan(1);
  });
});
