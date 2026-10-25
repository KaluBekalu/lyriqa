// Test fixtures typed against @lyriqa/core so they cannot drift from the API.
import type {
  AlbumDetail,
  ArtistDetail,
  ArtistSummary,
  CategoryGroup,
  SearchResult,
  SongDetail,
  SongSummary,
  Stats,
} from "@lyriqa/core";

export const artistRef = { slug: "dawit-getachew", name: "ዳዊት ጌታቸው", nameLatin: "Dawit Getachew" };

export const songSummary: SongSummary = {
  slug: "eyulign",
  title: "እዩልኝ",
  titleLatin: "Eyulign",
  lyricsVisible: true,
  trackNo: 1,
  artist: artistRef,
  album: { slug: "mezmur-vol-1", title: "መዝሙር ቅጽ 1" },
  language: { code: "am", name: "አማርኛ" },
};

export const songDetail: SongDetail = {
  ...songSummary,
  body: "እዩልኝ ጌታዬን\nበክብር የሚመጣውን\n\n[chorus x2]\nሃሌ ሉያ ሃሌ ሉያ\nለአምላኬ ምስጋና\n\nበዙፋኑ ተቀምጦ\nየሚገዛ ዘላለም",
  durationSec: 245,
  youtubeUrl: "https://www.youtube.com/watch?v=abc123",
  sourceUrl: "https://wikimezmur.org/am/eyulign",
  categories: [{ slug: "praise", name: "ምስጋና", nameLatin: "Praise", group: "theme" }],
  createdAt: "2026-10-01T00:00:00.000Z",
  updatedAt: "2026-10-02T00:00:00.000Z",
};

export const hiddenSongDetail: SongDetail = {
  ...songDetail,
  slug: "hidden-song",
  title: "የተሰወረ መዝሙር",
  titleLatin: "Hidden Song",
  lyricsVisible: false,
  body: undefined,
  sourceUrl: null,
};

export const secondSongSummary: SongSummary = {
  ...songSummary,
  slug: "amlake-neh",
  title: "አምላኬ ነህ",
  titleLatin: "Amlake Neh",
  trackNo: 2,
};

export const artistSummary: ArtistSummary = { ...artistRef, type: "SINGER", imageUrl: null, songCount: 13, albumCount: 2 };

export const choirSummary: ArtistSummary = {
  slug: "fares-choir",
  name: "ፋሬስ መዘምራን",
  nameLatin: "Fares Choir",
  type: "CHOIR",
  imageUrl: null,
  songCount: 4,
  albumCount: 1,
};

export const stats: Stats = { songs: 3099, artists: 191, albums: 410 };

export const searchResult: SearchResult = {
  songs: [songSummary, { ...songSummary, slug: "hidden-song", title: "የተሰወረ መዝሙር", titleLatin: "Hidden Song", lyricsVisible: false }],
  artists: [artistSummary],
  albums: [
    { slug: "mezmur-vol-1", title: "መዝሙር ቅጽ 1", titleLatin: "Mezmur Vol. 1", year: 2019, coverUrl: null, artist: artistRef },
  ],
};

export const artistDetail: ArtistDetail = {
  ...artistSummary,
  bio: "ዘማሪ ዳዊት ጌታቸው",
  albums: [
    { slug: "mezmur-vol-1", title: "መዝሙር ቅጽ 1", titleLatin: "Mezmur Vol. 1", year: 2019, coverUrl: null },
    { slug: "mezmur-vol-2", title: "መዝሙር ቅጽ 2", titleLatin: "Mezmur Vol. 2", year: 2022, coverUrl: null },
  ],
  songs: [songSummary, secondSongSummary],
};

export const albumDetail: AlbumDetail = {
  slug: "mezmur-vol-1",
  title: "መዝሙር ቅጽ 1",
  titleLatin: "Mezmur Vol. 1",
  year: 2019,
  coverUrl: null,
  artist: artistRef,
  songs: [songSummary, secondSongSummary],
};

export const categoryGroups: CategoryGroup[] = [
  {
    slug: "theme",
    name: "ጭብጥ",
    nameLatin: "Theme",
    singleChoice: false,
    categories: [
      { slug: "praise", name: "ምስጋና", nameLatin: "Praise", songCount: 8 },
      { slug: "prayer", name: "ጸሎት", nameLatin: "Prayer", songCount: 5 },
    ],
  },
  {
    slug: "season",
    name: "ወቅት",
    nameLatin: "Season",
    singleChoice: true,
    categories: [{ slug: "christmas", name: "ገና", nameLatin: "Christmas", songCount: 2 }],
  },
];
