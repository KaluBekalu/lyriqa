import { matchesQuery } from "./localFilter";

describe("matchesQuery", () => {
  it("matches Latin input against Ge'ez via transliteration", () => {
    expect(matchesQuery("eyu", "እዩልኝ", null)).toBe(true);
  });
  it("matches Ge'ez substrings directly", () => {
    expect(matchesQuery("እዩ", "እዩልኝ")).toBe(true);
  });
  it("matches Latin fields case-insensitively", () => {
    expect(matchesQuery("EYUL", null, "Eyulign")).toBe(true);
  });
  it("rejects non-matches", () => {
    expect(matchesQuery("zzz", "እዩልኝ", "Eyulign")).toBe(false);
  });
  it("an empty query matches everything", () => {
    expect(matchesQuery("", "እዩልኝ")).toBe(true);
    expect(matchesQuery("   ", null)).toBe(true);
  });
});
