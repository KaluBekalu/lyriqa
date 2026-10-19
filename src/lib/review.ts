import { normalizeForSearch, translit, buildSearchText } from "@/lib/translit";
import { stripSectionHeaders } from "@/lib/lyrics";

export type NewSongPayload = {
  title: string;
  artistName: string;
  albumTitle?: string | null;
  language: "AM" | "TI" | "OM";
  body: string;
  youtubeUrl?: string | null;
};

export type CorrectionPayload = {
  title?: string | null;
  body?: string | null;
  youtubeUrl?: string | null;
  language?: string | null;
  // stored for admin display; not auto-applied on approval
  artistName?: string | null;
  albumTitle?: string | null;
};

export const SONG_LANGUAGES = ["AM", "TI", "OM"] as const;
export type SongLanguage = (typeof SONG_LANGUAGES)[number];

/** URL-safe slug from a (possibly Ge'ez) string. */
export function slugify(s: string): string {
  const latin = normalizeForSearch(translit(s));
  return (
    latin.replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "") ||
    "untitled"
  );
}

/**
 * Return a slug that doesn't yet exist. `exists(candidate)` returns true
 * when that slug is already taken. Appends -2, -3, … until a free slot is
 * found — avoids the -2-2-2 growth of a naive while-loop re-append.
 */
export async function uniqueSlug(
  base: string,
  exists: (candidate: string) => Promise<boolean>
): Promise<string> {
  if (!(await exists(base))) return base;
  let n = 2;
  while (await exists(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

/** Data to publish a NEW_SONG submission. The caller resolves/creates
 * artist and album records from the returned name fields. */
export function buildNewSongData(p: NewSongPayload) {
  return {
    songSlug: slugify(p.title),
    artistSlug: slugify(p.artistName),
    albumSlug: p.albumTitle ? slugify(p.albumTitle) : null,
    searchText: buildSearchText(p.title, p.artistName, stripSectionHeaders(p.body)),
    song: {
      title: p.title.trim(),
      language: p.language,
      body: p.body.trim(),
      youtubeUrl: p.youtubeUrl?.trim() || null,
    },
  };
}

/** Merge a CORRECTION payload over an existing song's fields. Only fields
 * present (non-empty) in the payload replace existing values. */
export function mergeCorrection(
  existing: {
    title: string;
    body: string;
    youtubeUrl: string | null;
    artistName: string;
    language?: string;
  },
  p: CorrectionPayload
) {
  const title = p.title?.trim() || existing.title;
  const body = p.body?.trim() || existing.body;
  const youtubeUrl =
    p.youtubeUrl?.trim() !== undefined && p.youtubeUrl?.trim() !== ""
      ? p.youtubeUrl!.trim()
      : existing.youtubeUrl;
  const language = (SONG_LANGUAGES as readonly string[]).includes(p.language ?? "")
    ? (p.language as SongLanguage)
    : existing.language;
  return {
    title,
    body,
    youtubeUrl,
    ...(language ? { language: language as SongLanguage } : {}),
    searchText: buildSearchText(title, existing.artistName, stripSectionHeaders(body)),
  };
}
