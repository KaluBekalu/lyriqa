import { describe, expect, it } from "vitest";
import { artistSummaryDto, categoryGroupDto, songDetailDto, songSummaryDto } from "./dto";

describe("artist and category DTOs", () => {
  it("artistSummaryDto flattens the filtered song count and drops _count/id", () => {
    const dto = artistSummaryDto({
      slug: "a",
      name: "ሀ",
      nameLatin: "Ha",
      type: "SINGER",
      imageUrl: null,
      _count: { songs: 7, albums: 2 },
      id: "POISON_INTERNAL_ID",
    } as never);
    expect(dto).toEqual({ slug: "a", name: "ሀ", nameLatin: "Ha", type: "SINGER", imageUrl: null, songCount: 7, albumCount: 2 });
    expect(JSON.stringify(dto)).not.toContain("POISON");
    expect("_count" in dto).toBe(false);
  });

  it("categoryGroupDto adds songCount to each category", () => {
    const dto = categoryGroupDto({
      slug: "theme",
      name: "ጭብጥ",
      nameLatin: "Theme",
      singleChoice: false,
      categories: [{ slug: "praise", name: "ምስጋና", nameLatin: "Praise", _count: { songs: 42 } }],
    });
    expect(dto.categories[0]).toEqual({ slug: "praise", name: "ምስጋና", nameLatin: "Praise", songCount: 42 });
    expect(JSON.stringify(dto)).not.toContain("_count");
  });
});

// Fixture rows poisoned with values that must never leave the API. The row
// types don't carry these fields, but a regression (e.g. switching a select
// to include) would — this test is the tripwire.
const FORBIDDEN_VALUES = [
  "POISON_PASSWORD_HASH",
  "poison@example.com",
  "POISON_ADMIN_NOTE",
  "POISON_INTERNAL_ID",
];

function songRow(overrides: Record<string, unknown> = {}) {
  return {
    slug: "test-song",
    title: "ፈተና",
    titleLatin: "Fetena",
    lyricsVisible: true,
    trackNo: 1,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-02T00:00:00Z"),
    body: "secret or public lyric text",
    durationSec: 180,
    youtubeUrl: null,
    sourceUrl: "https://example.org/src",
    artist: { slug: "a", name: "ሀ", nameLatin: "Ha" },
    album: null,
    language: { code: "am", name: "አማርኛ" },
    categories: [],
    // Poison: fields a bad select might drag in.
    id: "POISON_INTERNAL_ID",
    passwordHash: "POISON_PASSWORD_HASH",
    contributorEmail: "poison@example.com",
    adminNote: "POISON_ADMIN_NOTE",
    ...overrides,
  };
}

describe("song DTOs", () => {
  it("detail includes body only when lyricsVisible", () => {
    const visible = songDetailDto(songRow());
    expect(visible).toHaveProperty("body", "secret or public lyric text");

    const hidden = songDetailDto(songRow({ lyricsVisible: false }));
    expect("body" in hidden).toBe(false);
    expect(JSON.stringify(hidden)).not.toContain("secret or public");
  });

  it("never leaks forbidden fields", () => {
    for (const dto of [
      songSummaryDto(songRow()),
      songDetailDto(songRow()),
      songDetailDto(songRow({ lyricsVisible: false })),
    ]) {
      const json = JSON.stringify(dto);
      for (const poison of FORBIDDEN_VALUES) {
        expect(json).not.toContain(poison);
      }
    }
  });

  it("serializes dates as ISO strings", () => {
    const dto = songDetailDto(songRow());
    expect(dto.createdAt).toBe("2026-01-01T00:00:00.000Z");
    expect(dto.updatedAt).toBe("2026-01-02T00:00:00.000Z");
  });
});
