// Response shapes of Lyriqa's /api/v1. The web app's DTO mappers are typed
// against these (src/lib/api/dto-types.test.ts), so they cannot drift from
// what the mobile app consumes.

export type ArtistType = "SINGER" | "CHOIR";

export type ArtistRef = { slug: string; name: string; nameLatin: string };
export type AlbumRef = { slug: string; title: string };
export type LanguageRef = { code: string; name: string };

export type SongSummary = {
  slug: string;
  title: string;
  titleLatin: string | null;
  lyricsVisible: boolean;
  trackNo: number | null;
  artist: ArtistRef;
  album: AlbumRef | null;
  language: LanguageRef;
};

export type SongCategory = {
  slug: string;
  name: string;
  nameLatin: string;
  group: string;
};

export type SongDetail = SongSummary & {
  /** Absent (not blank) when lyricsVisible is false. */
  body?: string;
  durationSec: number | null;
  youtubeUrl: string | null;
  sourceUrl: string | null;
  categories: SongCategory[];
  createdAt: string;
  updatedAt: string;
};

export type ArtistSummary = ArtistRef & {
  type: ArtistType;
  imageUrl: string | null;
  /** Public songs / albums by this artist. */
  songCount: number;
  albumCount: number;
};

export type AlbumSummary = {
  slug: string;
  title: string;
  titleLatin: string | null;
  year: number | null;
  coverUrl: string | null;
  artist: ArtistRef;
};

export type ArtistAlbum = Omit<AlbumSummary, "artist">;

export type ArtistDetail = ArtistSummary & {
  bio: string | null;
  albums: ArtistAlbum[];
  songs: SongSummary[];
};

export type AlbumDetail = AlbumSummary & { songs: SongSummary[] };

export type Category = { slug: string; name: string; nameLatin: string; songCount: number };

export type CategoryGroup = {
  slug: string;
  name: string;
  nameLatin: string;
  singleChoice: boolean;
  categories: Category[];
};

/** Public catalog counts for the home page. */
export type Stats = { songs: number; artists: number; albums: number };

export type Language = LanguageRef & { nameLatin: string };

export type SearchResult = {
  songs: SongSummary[];
  artists: ArtistSummary[];
  albums: AlbumSummary[];
};

export type ApiOk<T> = {
  data: T;
  meta?: { nextCursor?: string | null; requestId?: string };
};

export type ApiFail = {
  error: { code: string; message: string };
  meta?: { requestId?: string };
};
