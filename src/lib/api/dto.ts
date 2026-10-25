// PROTOTYPE — explicit selects and mappers; the only shapes that leave the API.
import type { ArtistSummary, ArtistType, CategoryGroup, SongDetail, SongSummary } from "@lyriqa/core";

export type { SongSummary } from "@lyriqa/core";

export const PUBLIC_SONG_WHERE = { language: { approved: true } } as const;

// Artists/albums are public only when they carry at least one public song,
// so unapproved-language content can't leak through those surfaces.
export const PUBLIC_ARTIST_WHERE = {
  songs: { some: PUBLIC_SONG_WHERE },
} as const;
export const PUBLIC_ALBUM_WHERE = {
  songs: { some: PUBLIC_SONG_WHERE },
} as const;

// ---------- selects ----------

export const SONG_SUMMARY_SELECT = {
  slug: true,
  title: true,
  titleLatin: true,
  lyricsVisible: true,
  trackNo: true,
  createdAt: true,
  artist: { select: { slug: true, name: true, nameLatin: true } },
  album: { select: { slug: true, title: true } },
  language: { select: { code: true, name: true } },
} as const;

export const SONG_DETAIL_SELECT = {
  ...SONG_SUMMARY_SELECT,
  body: true,
  durationSec: true,
  youtubeUrl: true,
  sourceUrl: true,
  updatedAt: true,
  categories: {
    select: {
      category: {
        select: {
          slug: true,
          name: true,
          nameLatin: true,
          group: { select: { slug: true } },
        },
      },
    },
  },
} as const;

export const ARTIST_SELECT = {
  slug: true,
  name: true,
  nameLatin: true,
  type: true,
  imageUrl: true,
  _count: {
    select: {
      songs: { where: PUBLIC_SONG_WHERE },
      albums: { where: PUBLIC_ALBUM_WHERE },
    },
  },
} as const;

export const ARTIST_DETAIL_SELECT = {
  ...ARTIST_SELECT,
  bio: true,
  albums: {
    select: {
      slug: true,
      title: true,
      titleLatin: true,
      year: true,
      coverUrl: true,
    },
  },
} as const;

export const ALBUM_SELECT = {
  slug: true,
  title: true,
  titleLatin: true,
  year: true,
  coverUrl: true,
  artist: { select: { slug: true, name: true, nameLatin: true } },
} as const;

export const CATEGORY_GROUP_SELECT = {
  slug: true,
  name: true,
  nameLatin: true,
  singleChoice: true,
  categories: {
    select: {
      slug: true,
      name: true,
      nameLatin: true,
      _count: { select: { songs: { where: { song: PUBLIC_SONG_WHERE } } } },
    },
  },
} as const;

export const LANGUAGE_SELECT = {
  code: true,
  name: true,
  nameLatin: true,
} as const;

// ---------- row types ----------

type SongSummaryRow = {
  slug: string;
  title: string;
  titleLatin: string | null;
  lyricsVisible: boolean;
  trackNo: number | null;
  createdAt: Date;
  artist: { slug: string; name: string; nameLatin: string };
  album: { slug: string; title: string } | null;
  language: { code: string; name: string };
};

type SongDetailRow = SongSummaryRow & {
  body: string;
  durationSec: number | null;
  youtubeUrl: string | null;
  sourceUrl: string | null;
  updatedAt: Date;
  categories: Array<{
    category: {
      slug: string;
      name: string;
      nameLatin: string;
      group: { slug: string };
    };
  }>;
};

type ArtistSummaryRow = {
  slug: string;
  name: string;
  nameLatin: string;
  type: ArtistType;
  imageUrl: string | null;
  _count: { songs: number; albums: number };
};

type CategoryGroupRow = {
  slug: string;
  name: string;
  nameLatin: string;
  singleChoice: boolean;
  categories: Array<{ slug: string; name: string; nameLatin: string; _count: { songs: number } }>;
};

// ---------- mappers ----------

export function artistSummaryDto(a: ArtistSummaryRow): ArtistSummary {
  return {
    slug: a.slug,
    name: a.name,
    nameLatin: a.nameLatin,
    type: a.type,
    imageUrl: a.imageUrl,
    songCount: a._count.songs,
    albumCount: a._count.albums,
  };
}

export function categoryGroupDto(g: CategoryGroupRow): CategoryGroup {
  return {
    slug: g.slug,
    name: g.name,
    nameLatin: g.nameLatin,
    singleChoice: g.singleChoice,
    categories: g.categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      nameLatin: c.nameLatin,
      songCount: c._count.songs,
    })),
  };
}

export function songSummaryDto(s: SongSummaryRow): SongSummary {
  return {
    slug: s.slug,
    title: s.title,
    titleLatin: s.titleLatin,
    lyricsVisible: s.lyricsVisible,
    trackNo: s.trackNo,
    artist: s.artist,
    album: s.album,
    language: s.language,
  };
}

export function songDetailDto(s: SongDetailRow): SongDetail {
  return {
    ...songSummaryDto(s),
    // Hidden lyrics never leave the server: key absent, not blanked.
    ...(s.lyricsVisible ? { body: s.body } : {}),
    durationSec: s.durationSec,
    youtubeUrl: s.youtubeUrl,
    sourceUrl: s.sourceUrl,
    categories: s.categories.map((c) => ({
      slug: c.category.slug,
      name: c.category.name,
      nameLatin: c.category.nameLatin,
      group: c.category.group.slug,
    })),
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}
