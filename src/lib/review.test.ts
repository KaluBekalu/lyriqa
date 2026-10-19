import { describe, it, expect } from "vitest";
import { slugify, buildNewSongData, mergeCorrection } from "./review";

describe("slugify", () => {
  it("slugifies latin", () => expect(slugify("Misgana New!")).toBe("misgana-new"));
  it("transliterates geez", () => expect(slugify("መዝሙር ፍለጋ")).toBe("mezmur-flega"));
  it("falls back for empty", () => expect(slugify("!!!")).toBe("untitled"));
});

describe("buildNewSongData", () => {
  it("builds slugs and search text", () => {
    const d = buildNewSongData({
      title: "እዩልኝ",
      artistName: "ሩት ተስፋዬ",
      albumTitle: null,
      language: "am",
      body: "መስመር አንድ\nመስመር ሁለት",
    });
    expect(d.songSlug).toBe("eyulny");
    expect(d.albumSlug).toBeNull();
    expect(d.searchText).toContain("eyulny");
    // language is no longer in d.song — it is resolved as languageId by the action
    expect("languageId" in d.song).toBe(false);
    expect("language" in d.song).toBe(false);
  });

  it("accepts __new__ as language value", () => {
    const d = buildNewSongData({
      title: "Test",
      artistName: "Artist",
      language: "__new__",
      newLanguage: "ጉራጊኛ",
      body: "line one\nline two",
    });
    expect(d.songSlug).toBe("test");
  });
});

describe("mergeCorrection", () => {
  const existing = {
    title: "የድሮ ርዕስ",
    body: "የድሮ ግጥም",
    youtubeUrl: null,
    artistName: "ዘማሪ",
  };

  it("replaces provided fields", () => {
    const m = mergeCorrection(existing, { body: "አዲስ ግጥም" });
    expect(m.body).toBe("አዲስ ግጥም");
    expect(m.title).toBe("የድሮ ርዕስ");
  });

  it("keeps existing youtube url when payload omits it", () => {
    const m = mergeCorrection({ ...existing, youtubeUrl: "https://youtu.be/x" }, {});
    expect(m.youtubeUrl).toBe("https://youtu.be/x");
  });

  it("recomputes searchText from merged fields", () => {
    const m = mergeCorrection(existing, { title: "እዩልኝ" });
    expect(m.searchText).toContain("eyulny");
  });

  it("applies a proposed language change (normalizes to lowercase)", () => {
    const m = mergeCorrection({ ...existing, languageCode: "am" }, { language: "TI" });
    expect(m.languageCode).toBe("ti");
  });

  it("keeps existing language when payload omits it", () => {
    const m = mergeCorrection({ ...existing, languageCode: "am" }, { body: "አዲስ" });
    expect(m.languageCode).toBe("am");
  });

  it("sets languageCode from payload even if it is unknown (caller resolves)", () => {
    // The mergeCorrection function itself does not validate codes; the action does.
    const m = mergeCorrection({ ...existing, languageCode: "am" }, { language: "xx" });
    expect(m.languageCode).toBe("xx");
  });
});
