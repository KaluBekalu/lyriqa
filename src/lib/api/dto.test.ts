import { describe, expect, it } from "vitest";
import { songDetailDto, songSummaryDto } from "./dto";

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
