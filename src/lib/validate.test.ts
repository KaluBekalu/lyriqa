import { describe, it, expect } from "vitest";
import { validateSubmission, type SubmissionFields } from "./validate";

const base: SubmissionFields = {
  kind: "NEW_SONG",
  title: "መዝሙር",
  artistName: "ዘማሪ",
  language: "AM",
  body: "መስመር አንድ\nመስመር ሁለት",
  rightsAffirmed: true,
};

describe("validateSubmission", () => {
  it("accepts a valid new song", () => {
    expect(validateSubmission(base)).toEqual({ ok: true });
  });

  it("requires title and artist for new songs", () => {
    const r = validateSubmission({ ...base, title: " ", artistName: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.title).toBeDefined();
      expect(r.errors.artistName).toBeDefined();
    }
  });

  it("does not require artist for corrections", () => {
    expect(
      validateSubmission({ ...base, kind: "CORRECTION", artistName: "" })
    ).toEqual({ ok: true });
  });

  it("requires at least two lyric lines", () => {
    const r = validateSubmission({ ...base, body: "አንድ መስመር" });
    expect(r.ok).toBe(false);
  });

  it("rejects non-youtube media links", () => {
    const r = validateSubmission({ ...base, youtubeUrl: "https://evil.com/x" });
    expect(r.ok).toBe(false);
  });

  it("accepts youtube links", () => {
    expect(
      validateSubmission({ ...base, youtubeUrl: "https://youtu.be/abc12345678" })
    ).toEqual({ ok: true });
  });

  it("requires the rights affirmation", () => {
    const r = validateSubmission({ ...base, rightsAffirmed: false });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.rightsAffirmed).toBeDefined();
  });

  it("rejects honeypot submissions", () => {
    const r = validateSubmission({ ...base, website: "spam.com" });
    expect(r.ok).toBe(false);
  });
});
