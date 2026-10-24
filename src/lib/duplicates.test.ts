import { describe, expect, it } from "vitest";
import { rankMatches } from "./duplicates";

describe("rankMatches", () => {
  it("drops rows below the default 0.3 threshold", () => {
    const out = rankMatches([{ score: 0.1 }, { score: 0.3 }, { score: 0.29 }]);
    expect(out.map((r) => r.score)).toEqual([0.3]);
  });

  it("sorts by score descending", () => {
    const out = rankMatches([{ score: 0.4 }, { score: 0.9 }, { score: 0.6 }]);
    expect(out.map((r) => r.score)).toEqual([0.9, 0.6, 0.4]);
  });

  it("is stable on ties", () => {
    const out = rankMatches([
      { id: "a", score: 0.5 },
      { id: "b", score: 0.5 },
      { id: "c", score: 0.5 },
    ]);
    expect(out.map((r) => r.id)).toEqual(["a", "b", "c"]);
  });

  it("honours a custom threshold and limit", () => {
    const rows = [{ score: 0.9 }, { score: 0.8 }, { score: 0.7 }, { score: 0.5 }];
    expect(rankMatches(rows, 0.6, 2).map((r) => r.score)).toEqual([0.9, 0.8]);
    expect(rankMatches(rows, 0.75).map((r) => r.score)).toEqual([0.9, 0.8]);
  });
});
