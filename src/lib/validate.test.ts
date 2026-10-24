import { describe, it, expect } from "vitest";
import {
  validateSubmission,
  validateAlbumSubmission,
  validateAlbumCorrection,
  type SubmissionFields,
  type AlbumSubmissionFields,
} from "./validate";

const APPROVED_CODES = ["am", "ti", "om"];

const base: SubmissionFields = {
  kind: "NEW_SONG",
  title: "መዝሙር",
  artistName: "ዘማሪ",
  language: "am",
  body: "መስመር አንድ\nመስመር ሁለት",
  rightsAffirmed: true,
};

describe("validateSubmission", () => {
  it("accepts a valid new song", () => {
    expect(validateSubmission(base, APPROVED_CODES)).toEqual({ ok: true });
  });

  it("requires title and artist for new songs", () => {
    const r = validateSubmission({ ...base, title: " ", artistName: "" }, APPROVED_CODES);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.title).toBe("errors.titleRequired");
      expect(r.errors.artistName).toBe("errors.artistRequired");
    }
  });

  it("does not require artist for corrections", () => {
    expect(
      validateSubmission({ ...base, kind: "CORRECTION", artistName: "" }, APPROVED_CODES)
    ).toEqual({ ok: true });
  });

  it("requires at least two lyric lines", () => {
    const r = validateSubmission({ ...base, body: "አንድ መስመር" }, APPROVED_CODES);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.body).toBe("errors.bodyTooShort");
  });

  it("rejects non-youtube media links", () => {
    const r = validateSubmission({ ...base, youtubeUrl: "https://evil.com/x" }, APPROVED_CODES);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.youtubeUrl).toBe("errors.invalidYoutube");
  });

  it("accepts youtube links", () => {
    expect(
      validateSubmission({ ...base, youtubeUrl: "https://youtu.be/abc12345678" }, APPROVED_CODES)
    ).toEqual({ ok: true });
  });

  it("requires the rights affirmation", () => {
    const r = validateSubmission({ ...base, rightsAffirmed: false }, APPROVED_CODES);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.rightsAffirmed).toBe("errors.rightsRequired");
  });

  it("rejects honeypot submissions", () => {
    const r = validateSubmission({ ...base, website: "spam.com" }, APPROVED_CODES);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.form).toBe("errors.honeypot");
  });

  // Language registry tests
  it("accepts an approved language code", () => {
    expect(validateSubmission({ ...base, language: "ti" }, APPROVED_CODES)).toEqual({ ok: true });
  });

  it("rejects an unknown language code", () => {
    const r = validateSubmission({ ...base, language: "fr" }, APPROVED_CODES);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.language).toBe("errors.languageRequired");
  });

  it("rejects __new__ without a name", () => {
    const r = validateSubmission({ ...base, language: "__new__" }, APPROVED_CODES);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.newLanguage).toBe("errors.newLanguageRequired");
  });

  it("rejects __new__ with only whitespace name", () => {
    const r = validateSubmission({ ...base, language: "__new__", newLanguage: "  " }, APPROVED_CODES);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.newLanguage).toBe("errors.newLanguageRequired");
  });

  it("accepts __new__ with a non-empty name", () => {
    expect(
      validateSubmission({ ...base, language: "__new__", newLanguage: "ጉራጊኛ" }, APPROVED_CODES)
    ).toEqual({ ok: true });
  });

  it("rejects __new__ with a name over 40 chars", () => {
    const r = validateSubmission(
      { ...base, language: "__new__", newLanguage: "a".repeat(41) },
      APPROVED_CODES
    );
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.newLanguage).toBe("errors.newLanguageRequired");
  });
});

const albumBase: AlbumSubmissionFields = {
  albumTitle: "አልበም",
  artistName: "ዘማሪ",
  language: "am",
  tracks: [
    { title: "አንድ", body: "መስመር አንድ\nመስመር ሁለት" },
    { title: "ሁለት" },
  ],
  rightsAffirmed: true,
};

const errsOf = (r: ReturnType<typeof validateAlbumSubmission>) =>
  r.ok ? {} : r.errors;

describe("validateAlbumSubmission", () => {
  it("accepts a valid album (empty body ok)", () => {
    expect(validateAlbumSubmission(albumBase, APPROVED_CODES)).toEqual({ ok: true });
  });

  it("trips honeypot", () => {
    expect(validateAlbumSubmission({ ...albumBase, website: "x" }, APPROVED_CODES)).toEqual({
      ok: false,
      errors: { form: "errors.honeypot" },
    });
  });

  it("requires albumTitle, artistName, rights", () => {
    const e = errsOf(
      validateAlbumSubmission(
        { ...albumBase, albumTitle: " ", artistName: "", rightsAffirmed: false },
        APPROVED_CODES
      )
    );
    expect(e.albumTitle).toBeDefined();
    expect(e.artistName).toBeDefined();
    expect(e.rightsAffirmed).toBe("errors.rightsRequired");
  });

  it("rejects 0 or >30 tracks", () => {
    expect(errsOf(validateAlbumSubmission({ ...albumBase, tracks: [] }, APPROVED_CODES)).tracksCount).toBe("errors.tracksCount");
    const many = Array.from({ length: 31 }, (_, i) => ({ title: `t${i}` }));
    expect(errsOf(validateAlbumSubmission({ ...albumBase, tracks: many }, APPROVED_CODES)).tracksCount).toBe("errors.tracksCount");
  });

  it("rejects duplicate titles case/whitespace-insensitively", () => {
    const e = errsOf(
      validateAlbumSubmission(
        { ...albumBase, tracks: [{ title: "Song" }, { title: "  song " }] },
        APPROVED_CODES
      )
    );
    expect(e.tracksDuplicate).toBe("errors.tracksDuplicate");
  });

  it("flags short body per track", () => {
    const e = errsOf(
      validateAlbumSubmission(
        { ...albumBase, tracks: [{ title: "a" }, { title: "b", body: "one line" }] },
        APPROVED_CODES
      )
    );
    expect(e["tracks.1.body"]).toBe("errors.bodyTooShort");
    expect(e["tracks.0.body"]).toBeUndefined();
  });

  it("validates youtube and email", () => {
    const e = errsOf(
      validateAlbumSubmission(
        { ...albumBase, tracks: [{ title: "a", youtubeUrl: "nope" }], contributorEmail: "bad" },
        APPROVED_CODES
      )
    );
    expect(e["tracks.0.youtubeUrl"]).toBe("errors.invalidYoutube");
    expect(e.contributorEmail).toBe("errors.invalidEmail");
  });

  it("requires newLanguage when __new__", () => {
    const e = errsOf(
      validateAlbumSubmission({ ...albumBase, language: "__new__", newLanguage: " " }, APPROVED_CODES)
    );
    expect(e.newLanguage).toBe("errors.newLanguageRequired");
  });
});

describe("validateAlbumCorrection", () => {
  it("trips honeypot", () => {
    expect(validateAlbumCorrection({ title: "x", website: "bot" })).toEqual({
      ok: false,
      errors: { form: "errors.honeypot" },
    });
  });

  it("requires something proposed", () => {
    expect(validateAlbumCorrection({ title: " " })).toEqual({
      ok: false,
      errors: { form: "errors.nothingProposed" },
    });
  });

  it("rejects bad years", () => {
    for (const year of ["abc", "1800", "2101"]) {
      const r = validateAlbumCorrection({ year });
      expect(r.ok ? {} : r.errors.year).toBe("errors.invalidYear");
    }
  });

  it("accepts valid correction", () => {
    expect(validateAlbumCorrection({ year: "2020" })).toEqual({ ok: true });
    expect(validateAlbumCorrection({ note: "typo" })).toEqual({ ok: true });
  });
});
