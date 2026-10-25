import { describe, it, expect } from "vitest";
import { translit, normalizeForSearch, skeleton } from "./translit";

describe("translit", () => {
  it("transliterates eyulign", () => expect(translit("እዩልኝ")).toBe("eyulny"));
  it("transliterates mezmur", () => expect(translit("መዝሙር")).toBe("mezmur"));
  it("transliterates selam", () => expect(translit("ሰላም")).toBe("selam"));
  it("passes latin through", () => expect(translit("abc")).toBe("abc"));
  it("handles mixed text", () =>
    expect(translit("መዝሙር 5")).toBe("mezmur 5"));
});

describe("normalizeForSearch", () => {
  it("is case/punct-insensitive", () =>
    expect(normalizeForSearch("Me-Zmur!")).toBe("mezmur"));
  it("folds gn to ny", () =>
    expect(normalizeForSearch("eyulign")).toBe("eyuliny"));
});

describe("skeleton", () => {
  it("matches latin spelling variants of ethiopic", () =>
    expect(skeleton("eyulign")).toBe(skeleton("እዩልኝ")));
  it("strips vowels", () => expect(skeleton("mezmur")).toBe("mzmr"));
});
