import { describe, expect, it } from "vitest";
import { isExactArtist, keyArtists, matchArtists, type PickerArtist } from "./artistMatch";

const ARTISTS: PickerArtist[] = [
  { id: "1", slug: "tesfaye-gabisso", name: "ተስፋዬ ጋቢሶ", nameLatin: "Tesfaye Gabisso", type: "SINGER" },
  { id: "2", slug: "tamrat-haile", name: "ታምራት ኃይሌ", nameLatin: "Tamrat Haile", type: "SINGER" },
  { id: "3", slug: "fares-choir", name: "ፋሬስ መዘምራን", nameLatin: "Fares Choir", type: "CHOIR" },
];
const keyed = keyArtists(ARTISTS);

describe("matchArtists", () => {
  it("matches Latin prefixes of any word", () => {
    expect(matchArtists(keyed, "gab").map((a) => a.id)).toEqual(["1"]);
  });

  it("matches a Ge'ez query against Ge'ez names", () => {
    expect(matchArtists(keyed, "ታምራት").map((a) => a.id)).toEqual(["2"]);
  });

  it("forgives vowel spelling differences", () => {
    expect(matchArtists(keyed, "Tesfaie").map((a) => a.id)).toContain("1");
  });

  it("returns nothing for an unknown name", () => {
    expect(matchArtists(keyed, "Zzyzx")).toEqual([]);
  });
});

describe("isExactArtist", () => {
  it("is true for a full name in either script, false for a fragment", () => {
    expect(isExactArtist(keyed, "tamrat haile")).toBe(true);
    expect(isExactArtist(keyed, "ፋሬስ መዘምራን")).toBe(true);
    expect(isExactArtist(keyed, "tamrat")).toBe(false);
  });
});
