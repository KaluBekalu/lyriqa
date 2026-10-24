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

export type AlbumTrackFields = {
  title: string;
  trackNo?: string;
  body?: string;
  youtubeUrl?: string;
};

export type AlbumSubmissionFields = {
  albumTitle: string;
  artistName: string;
  year?: string;
  language: string;
  newLanguage?: string;
  tracks: AlbumTrackFields[];
  contributorName?: string;
  contributorEmail?: string;
  rightsAffirmed?: boolean;
  website?: string; // honeypot — must stay empty
};

const MAX_ALBUM_TRACKS = 30;

function validYear(y: string): boolean {
  if (!/^\d{4}$/.test(y)) return false;
  const n = Number(y);
  return n >= 1900 && n <= 2100;
}

export function validateAlbumSubmission(
  f: AlbumSubmissionFields,
  approvedCodes: string[]
): ValidationResult {
  const errors: Record<string, string> = {};

  if (f.website && f.website.trim() !== "") {
    return { ok: false, errors: { form: "errors.honeypot" } };
  }

  if (!f.albumTitle.trim()) errors.albumTitle = "errors.titleRequired";
  if (!f.artistName.trim()) errors.artistName = "errors.artistRequired";

  if (f.language === "__new__") {
    const trimmed = (f.newLanguage ?? "").trim();
    if (!trimmed || trimmed.length > 40) {
      errors.newLanguage = "errors.newLanguageRequired";
    }
  } else if (!approvedCodes.includes(f.language)) {
    errors.language = "errors.languageRequired";
  }

  if (!f.rightsAffirmed) errors.rightsAffirmed = "errors.rightsRequired";

  if (f.year && f.year.trim() && !validYear(f.year.trim())) {
    errors.year = "errors.invalidYear";
  }

  if (f.tracks.length < 1 || f.tracks.length > MAX_ALBUM_TRACKS) {
    errors.tracksCount = "errors.tracksCount";
  }

  const seen = new Set<string>();
  let duplicate = false;
  f.tracks.forEach((t, i) => {
    const title = t.title.trim();
    if (!title) {
      errors[`tracks.${i}.title`] = "errors.titleRequired";
    } else {
      const key = title.replace(/\s+/g, " ").toLowerCase();
      if (seen.has(key)) duplicate = true;
      seen.add(key);
    }
    const body = (t.body ?? "").trim();
    if (body) {
      const lines = body.split("\n").filter((l) => l.trim());
      if (lines.length < 2) errors[`tracks.${i}.body`] = "errors.bodyTooShort";
    }
    if (t.youtubeUrl && t.youtubeUrl.trim() && !YOUTUBE_RE.test(t.youtubeUrl.trim())) {
      errors[`tracks.${i}.youtubeUrl`] = "errors.invalidYoutube";
    }
  });
  if (duplicate) errors.tracksDuplicate = "errors.tracksDuplicate";

  if (f.contributorEmail && f.contributorEmail.trim()) {
    if (!EMAIL_RE.test(f.contributorEmail.trim())) {
      errors.contributorEmail = "errors.invalidEmail";
    }
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true };
}

export type AlbumCorrectionFields = {
  title?: string;
  titleLatin?: string;
  year?: string;
  note?: string;
  contributorName?: string;
  contributorEmail?: string;
  website?: string; // honeypot — must stay empty
};

export function validateAlbumCorrection(f: AlbumCorrectionFields): ValidationResult {
  const errors: Record<string, string> = {};

  if (f.website && f.website.trim() !== "") {
    return { ok: false, errors: { form: "errors.honeypot" } };
  }

  const proposed = [f.title, f.titleLatin, f.year, f.note].some((v) => v && v.trim());
  if (!proposed) return { ok: false, errors: { form: "errors.nothingProposed" } };

  if (f.year && f.year.trim() && !validYear(f.year.trim())) {
    errors.year = "errors.invalidYear";
  }

  if (f.contributorEmail && f.contributorEmail.trim()) {
    if (!EMAIL_RE.test(f.contributorEmail.trim())) {
      errors.contributorEmail = "errors.invalidEmail";
    }
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true };
}
