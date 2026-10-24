import { normalizeForSearch, translit, buildSearchText } from "@/lib/translit";
import { stripSectionHeaders } from "@/lib/lyrics";

export type NewSongPayload = {
  title: string;
  artistName: string;
  albumTitle?: string | null;
  /** Code like "am" / "ti" / "om", or "__new__" for a proposed new language. */
  language: string;
  /** Set when language === "__new__": the contributor's native name for the language. */
  newLanguage?: string;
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
 * artist and album records from the returned name fields.
 * Note: `languageId` must be resolved by the caller and set on song.create. */
export function buildNewSongData(p: NewSongPayload) {
  return {
    songSlug: slugify(p.title),
    artistSlug: slugify(p.artistName),
    albumSlug: p.albumTitle ? slugify(p.albumTitle) : null,
    searchText: buildSearchText(p.title, p.artistName, stripSectionHeaders(p.body)),
    song: {
      title: p.title.trim(),
      body: p.body.trim(),
      youtubeUrl: p.youtubeUrl?.trim() || null,
    },
  };
}

/** Merge a CORRECTION payload over an existing song's fields. Only fields
 * present (non-empty) in the payload replace existing values.
 * Language changes via correction are recorded as the new code (lowercase).
 * The caller is responsible for resolving the code to a languageId. */
export function mergeCorrection(
  existing: {
    title: string;
    body: string;
    youtubeUrl: string | null;
    artistName: string;
    languageCode?: string;
  },
  p: CorrectionPayload
) {
  const title = p.title?.trim() || existing.title;
  const body = p.body?.trim() || existing.body;
  const youtubeUrl =
    p.youtubeUrl?.trim() !== undefined && p.youtubeUrl?.trim() !== ""
      ? p.youtubeUrl!.trim()
      : existing.youtubeUrl;
  // Normalize proposed language to lowercase; keep existing if absent/empty
  const proposedCode = p.language?.trim().toLowerCase();
  const languageCode = proposedCode || existing.languageCode;
  return {
    title,
    body,
    youtubeUrl,
    ...(languageCode ? { languageCode } : {}),
    searchText: buildSearchText(title, existing.artistName, stripSectionHeaders(body)),
  };
}

export type NewAlbumPayload = {
  albumTitle: string;
  artistName: string;
  year?: number | null;
  /** Code like "am", or "__new__" for a proposed new language. */
  language: string;
  newLanguage?: string | null;
  tracks: {
    title: string;
    trackNo: number | null;
    body: string;
    youtubeUrl: string | null;
  }[];
};

export type AlbumCorrectionPayload = {
  title?: string | null;
  titleLatin?: string | null;
  year?: number | null;
  note?: string | null;
};

/** Data to publish a NEW_ALBUM submission. The caller resolves/creates the
 * artist, album, and language records and de-duplicates slugs. */
export function buildNewAlbumData(p: NewAlbumPayload) {
  const artistName = p.artistName.trim();
  return {
    albumSlug: slugify(p.albumTitle),
    artistSlug: slugify(artistName),
    tracks: p.tracks.map((t) => {
      const title = t.title.trim();
      const body = t.body.trim();
      return {
        songSlug: slugify(title),
        trackNo: t.trackNo,
        searchText: buildSearchText(title, artistName, stripSectionHeaders(body)),
        song: {
          title,
          body,
          youtubeUrl: t.youtubeUrl?.trim() || null,
          trackNo: t.trackNo,
        },
      };
    }),
  };
}

/** Payload tracks to create on an album that already holds songs titled
 * `existingTitles`: tracks whose title slug matches an existing one are
 * skipped; the rest keep their trackNo as-is. */
export function tracksToCreate<T extends { title: string }>(
  existingTitles: string[],
  payloadTracks: T[]
): T[] {
  const taken = new Set(existingTitles.map(slugify));
  return payloadTracks.filter((t) => !taken.has(slugify(t.title)));
}

/** Merge an ALBUM_CORRECTION payload over an existing album's fields.
 * Only non-empty proposed fields replace existing values. */
export function mergeAlbumCorrection(
  existing: { title: string; titleLatin: string | null; year: number | null },
  p: AlbumCorrectionPayload
) {
  return {
    title: p.title?.trim() || existing.title,
    titleLatin: p.titleLatin?.trim() || existing.titleLatin,
    year: p.year ?? existing.year,
  };
}
