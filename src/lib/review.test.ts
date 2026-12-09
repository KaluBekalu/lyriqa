import { describe, it, expect } from "vitest";
import {
  slugify,
  buildNewSongData,
  mergeCorrection,
  buildNewAlbumData,
  tracksToCreate,
  mergeAlbumCorrection,
} from "./review";
import { buildSearchText } from "./translit";

describe("slugify", () => {
  it("slugifies latin", () => expect(slugify("Misgana New!")).toBe("misgana-new"));
  it("transliterates geez", () => expect(slugify("መዝሙር ፍለጋ")).toBe("mezmur-flega"));
  it("falls back for empty", () => expect(slugify("!!!")).toBe("untitled"));
});

describe("buildNewSongData", () => {
  it("builds slugs and search text", () => {
    const d = buildNewSongData({
      title: "እዩልኝ",
      artistName: "ጸደይ ወንዝ",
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

describe("buildNewAlbumData", () => {
  const d = buildNewAlbumData({
    albumTitle: "Misgana Album",
    artistName: "Misgana",
    year: 2020,
    language: "am",
    tracks: [
      { title: "መዝሙር", trackNo: 1, body: "[Verse]\nመስመር አንድ\nመስመር ሁለት", youtubeUrl: null },
      { title: "Second", trackNo: null, body: "", youtubeUrl: " https://youtu.be/x " },
    ],
  });

  it("builds slugs", () => {
    expect(d.albumSlug).toBe("misgana-album");
    expect(d.artistSlug).toBe("misgana");
    expect(d.tracks.map((t) => t.songSlug)).toEqual(["mezmur", "second"]);
  });

  it("builds per-track search text", () => {
    expect(d.tracks[0].searchText).toBe(
      buildSearchText("መዝሙር", "Misgana", "መስመር አንድ\nመስመር ሁለት")
    );
    expect(d.tracks[1].searchText).toBe(buildSearchText("Second", "Misgana", ""));
  });

  it("prefers a picked artist's slug and the Latin title for slugs", () => {
    const d2 = buildNewAlbumData({
      albumTitle: "አልበም",
      artistName: "ዘማሪ",
      artistSlug: "existing-singer",
      language: "am",
      tracks: [{ title: "ሰላም", titleLatin: "Selam Lehulu", trackNo: 1, body: "", youtubeUrl: null }],
    });
    expect(d2.artistSlug).toBe("existing-singer");
    expect(d2.tracks[0].songSlug).toBe("selam-lehulu");
    expect(d2.tracks[0].song.titleLatin).toBe("Selam Lehulu");
  });

  it("normalizes song fields", () => {
    expect(d.tracks[1].song).toEqual({
      title: "Second",
      titleLatin: null,
      body: "",
      youtubeUrl: "https://youtu.be/x",
      trackNo: null,
    });
    expect(d.tracks[0].trackNo).toBe(1);
  });
});

describe("mergeAlbumCorrection", () => {
  const existing = { title: "Old", titleLatin: "Old L", year: 2000 };
  it("overrides non-empty fields", () => {
    expect(mergeAlbumCorrection(existing, { title: " New ", titleLatin: "N", year: 2021 })).toEqual({
      title: "New",
      titleLatin: "N",
      year: 2021,
    });
  });
  it("keeps existing for empty", () => {
    expect(mergeAlbumCorrection(existing, { title: "", titleLatin: null, year: null })).toEqual(existing);
  });
});

describe("tracksToCreate", () => {
  const tracks = [
    { title: "Alpha", trackNo: 1, body: "a", youtubeUrl: null },
    { title: "Beta!", trackNo: 2, body: "b", youtubeUrl: null },
    { title: "Gamma", trackNo: 2, body: "c", youtubeUrl: null },
  ];
  it("skips tracks whose title slug is already on the album", () => {
    const kept = tracksToCreate(["beta", "Other"], tracks);
    expect(kept.map((t) => t.title)).toEqual(["Alpha", "Gamma"]);
  });
  it("keeps trackNo even when colliding", () => {
    expect(tracksToCreate(["Alpha"], tracks).map((t) => t.trackNo)).toEqual([2, 2]);
  });
  it("keeps everything when nothing exists", () => {
    expect(tracksToCreate([], tracks)).toHaveLength(3);
  });
});
