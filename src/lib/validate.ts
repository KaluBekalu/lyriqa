export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const YOUTUBE_RE = /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//;

export type SubmissionFields = {
  kind: "NEW_SONG" | "CORRECTION";
  title: string;
  artistName: string;
  albumTitle?: string;
  language: string;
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

const LANGUAGES = ["AM", "TI", "OM"];

export function validateSubmission(f: SubmissionFields): ValidationResult {
  const errors: Record<string, string> = {};

  if (f.website && f.website.trim() !== "") {
    // Honeypot tripped — pretend-generic error, don't help the bot.
    return { ok: false, errors: { form: "Submission rejected." } };
  }

  if (!f.title.trim()) errors.title = "ርዕስ ያስፈልጋል";
  if (f.kind === "NEW_SONG" && !f.artistName.trim())
    errors.artistName = "የዘማሪ ስም ያስፈልጋል";
  if (!LANGUAGES.includes(f.language)) errors.language = "ቋንቋ ይምረጡ";
  if (!f.rightsAffirmed)
    errors.rightsAffirmed = "ግጥሙን የማጋራት መብት እንዳለዎት ያረጋግጡ";

  const lines = f.body.trim().split("\n").filter((l) => l.trim());
  if (lines.length < 2) errors.body = "ቢያንስ ሁለት መስመር ግጥም ያስገቡ";

  if (f.youtubeUrl && f.youtubeUrl.trim()) {
    if (!YOUTUBE_RE.test(f.youtubeUrl.trim())) {
      errors.youtubeUrl = "የያዩቲዩብ አገናኝ ብቻ";
    }
  }

  if (f.contributorEmail && f.contributorEmail.trim()) {
    if (!EMAIL_RE.test(f.contributorEmail.trim())) {
      errors.contributorEmail = "ትክክለኛ ኢሜይል ያስገቡ";
    }
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true };
}
