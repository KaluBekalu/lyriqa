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
      language: "AM",
      body: "መስመር አንድ\nመስመር ሁለት",
    });
    expect(d.songSlug).toBe("eyulny");
    expect(d.albumSlug).toBeNull();
    expect(d.searchText).toContain("eyulny");
    expect(d.song.language).toBe("AM");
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

  it("applies a proposed language change", () => {
    const m = mergeCorrection({ ...existing, language: "AM" }, { language: "TI" });
    expect(m.language).toBe("TI");
  });

  it("keeps existing language when payload omits it", () => {
    const m = mergeCorrection({ ...existing, language: "AM" }, { body: "አዲስ" });
    expect(m.language).toBe("AM");
  });

  it("ignores an invalid proposed language", () => {
    const m = mergeCorrection({ ...existing, language: "AM" }, { language: "XX" });
    expect(m.language).toBe("AM");
  });
});
