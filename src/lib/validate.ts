export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const YOUTUBE_RE = /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//;

export type SubmissionFields = {
  kind: "NEW_SONG" | "CORRECTION";
  title: string;
  artistName: string;
  albumTitle?: string;
  language: string;
  newLanguage?: string;
  body: string;
  youtubeUrl?: string;
  contributorName?: string;
  contributorEmail?: string;
  rightsAffirmed?: boolean; // submitter affirms they may share these lyrics
  website?: string; // honeypot — must stay empty
};

export type ValidationResult =
  | { ok: true }
  | { ok: false; errors: Record<string, string> };

export function validateSubmission(
  f: SubmissionFields,
  approvedCodes: string[]
): ValidationResult {
  const errors: Record<string, string> = {};

  if (f.website && f.website.trim() !== "") {
    // Honeypot tripped — pretend-generic error, don't help the bot.
    return { ok: false, errors: { form: "errors.honeypot" } };
  }

  if (!f.title.trim()) errors.title = "errors.titleRequired";
  if (f.kind === "NEW_SONG" && !f.artistName.trim())
    errors.artistName = "errors.artistRequired";

  if (f.language === "__new__") {
    const trimmed = (f.newLanguage ?? "").trim();
    if (!trimmed || trimmed.length > 40) {
      errors.newLanguage = "errors.newLanguageRequired";
    }
  } else if (!approvedCodes.includes(f.language)) {
    errors.language = "errors.languageRequired";
  }

  if (!f.rightsAffirmed)
    errors.rightsAffirmed = "errors.rightsRequired";

  const lines = f.body.trim().split("\n").filter((l) => l.trim());
  if (lines.length < 2) errors.body = "errors.bodyTooShort";

  if (f.youtubeUrl && f.youtubeUrl.trim()) {
    if (!YOUTUBE_RE.test(f.youtubeUrl.trim())) {
      errors.youtubeUrl = "errors.invalidYoutube";
    }
  }

  if (f.contributorEmail && f.contributorEmail.trim()) {
    if (!EMAIL_RE.test(f.contributorEmail.trim())) {
      errors.contributorEmail = "errors.invalidEmail";
    }
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true };
}
