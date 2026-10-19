import { describe, it, expect } from "vitest";
import { validateSubmission, type SubmissionFields } from "./validate";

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
