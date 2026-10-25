// Catalog service layer. All API data access lives here; routes parse the
// request, call one function, and wrap the result. Runs on the
// least-privilege lyriqa_api_ro role.
import type { ArtistDetail, ArtistSummary, ArtistType, CategoryGroup, Stats } from "@lyriqa/core";
import { apiPrisma as prisma } from "@/lib/api/db";
import { normalizeForSearch, skeleton } from "@/lib/translit";
import { SEARCH_RESULT_LIMIT } from "./constants";
import {
  ALBUM_SELECT,
  ARTIST_DETAIL_SELECT,
  ARTIST_SELECT,
  CATEGORY_GROUP_SELECT,
  LANGUAGE_SELECT,
  PUBLIC_ALBUM_WHERE,
  PUBLIC_ARTIST_WHERE,
  PUBLIC_SONG_WHERE,
  SONG_DETAIL_SELECT,
  SONG_SUMMARY_SELECT,
  type SongSummary,
  artistSummaryDto,
  categoryGroupDto,
  songDetailDto,
  songSummaryDto,
} from "./dto";
import { type ArtistSort, type Cursor, encodeCursor } from "./params";

export type Paged<T> = { items: T[]; nextCursor: string | null };

export type PageParams = { limit: number; cursor?: Cursor };

/** Keyset condition for an ascending (field, id) sort. */
function afterAsc(field: string, cursor: Cursor | undefined) {
  if (!cursor) return {};
  return {
    OR: [
      { [field]: { gt: cursor.key } },
      { [field]: cursor.key, id: { gt: cursor.id } },
    ],
  };
}

function pageOf<Row extends { id: string }>(
  rows: Row[],
  limit: number,
  keyOf: (row: Row) => string
): { page: Row[]; nextCursor: string | null } {
  const page = rows.slice(0, limit);
  const last = page[page.length - 1];
  return {
    page,
    nextCursor:
      rows.length > limit && last
        ? encodeCursor({ key: keyOf(last), id: last.id })
        : null,
  };
}

export type ListSongsParams = {
  limit: number;
  cursor?: { createdAt: Date; id: string };
  artist?: string;
  album?: string;
  category?: string;
  language?: string;
};

export async function listSongs(p: ListSongsParams): Promise<Paged<SongSummary>> {
  const rows = await prisma.song.findMany({
    where: {
      ...PUBLIC_SONG_WHERE,
      ...(p.artist ? { artist: { slug: p.artist } } : {}),
      ...(p.album ? { album: { slug: p.album } } : {}),
      ...(p.category
        ? { categories: { some: { category: { slug: p.category } } } }
        : {}),
      ...(p.language ? { language: { code: p.language } } : {}),
      ...(p.cursor
        ? {
            OR: [
              { createdAt: { lt: p.cursor.createdAt } },
              { createdAt: p.cursor.createdAt, id: { lt: p.cursor.id } },
            ],
          }
        : {}),
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: p.limit + 1,
    select: { ...SONG_SUMMARY_SELECT, id: true },
  });

  const { page, nextCursor } = pageOf(rows, p.limit, (r) =>
    r.createdAt.toISOString()
  );
  return { items: page.map(songSummaryDto), nextCursor };
}

export async function getSong(slug: string) {
  const song = await prisma.song.findFirst({
    where: { slug, ...PUBLIC_SONG_WHERE },
    select: SONG_DETAIL_SELECT,
  });
  return song ? songDetailDto(song) : null;
}

export type ListArtistsParams = PageParams & { type?: ArtistType; sort?: ArtistSort };

export async function listArtists(p: ListArtistsParams): Promise<Paged<ArtistSummary>> {
  const where = { ...PUBLIC_ARTIST_WHERE, ...(p.type ? { type: p.type } : {}) };

  if (p.sort === "songs") {
    // "Most songs" is a top-N view for the home page; it is not cursor-paged
    // (keyset over an aggregate is not worth the complexity at this size).
    const rows = await prisma.artist.findMany({
      where,
      orderBy: [{ songs: { _count: "desc" } }, { name: "asc" }],
      take: p.limit,
      select: ARTIST_SELECT,
    });
    return { items: rows.map(artistSummaryDto), nextCursor: null };
  }

  const rows = await prisma.artist.findMany({
    where: { ...where, ...afterAsc("name", p.cursor) },
    orderBy: [{ name: "asc" }, { id: "asc" }],
    take: p.limit + 1,
    select: { ...ARTIST_SELECT, id: true },
  });
  const { page, nextCursor } = pageOf(rows, p.limit, (r) => r.name);
  return { items: page.map(artistSummaryDto), nextCursor };
}

export async function getArtist(slug: string): Promise<ArtistDetail | null> {
  const artist = await prisma.artist.findFirst({
    where: { slug, ...PUBLIC_ARTIST_WHERE },
    select: ARTIST_DETAIL_SELECT,
  });
  if (!artist) return null;
  const songs = await prisma.song.findMany({
    where: { artist: { slug }, ...PUBLIC_SONG_WHERE },
    orderBy: { title: "asc" },
    select: SONG_SUMMARY_SELECT,
  });
  return {
    ...artistSummaryDto(artist),
    bio: artist.bio,
    albums: artist.albums,
    songs: songs.map(songSummaryDto),
  };
}

export async function getStats(): Promise<Stats> {
  const [songs, artists, albums] = await Promise.all([
    prisma.song.count({ where: PUBLIC_SONG_WHERE }),
    prisma.artist.count({ where: PUBLIC_ARTIST_WHERE }),
    prisma.album.count({ where: PUBLIC_ALBUM_WHERE }),
  ]);
  return { songs, artists, albums };
}

export async function listAlbums(p: PageParams) {
  const rows = await prisma.album.findMany({
    where: { ...PUBLIC_ALBUM_WHERE, ...afterAsc("title", p.cursor) },
    orderBy: [{ title: "asc" }, { id: "asc" }],
    take: p.limit + 1,
    select: { ...ALBUM_SELECT, id: true },
  });
  const { page, nextCursor } = pageOf(rows, p.limit, (r) => r.title);
  return { items: page.map(({ id: _id, ...rest }) => rest), nextCursor };
}

export async function getAlbum(slug: string) {
  const album = await prisma.album.findFirst({
    where: { slug, ...PUBLIC_ALBUM_WHERE },
    select: ALBUM_SELECT,
  });
  if (!album) return null;
  const songs = await prisma.song.findMany({
    where: { album: { slug }, ...PUBLIC_SONG_WHERE },
    orderBy: [{ trackNo: "asc" }, { title: "asc" }],
    select: SONG_SUMMARY_SELECT,
  });
  return { ...album, songs: songs.map(songSummaryDto) };
}

export async function listCategoryGroups(): Promise<CategoryGroup[]> {
  const groups = await prisma.categoryGroup.findMany({
    orderBy: { name: "asc" },
    select: CATEGORY_GROUP_SELECT,
  });
  return groups.map(categoryGroupDto);
}

export async function listLanguages() {
  return prisma.language.findMany({
    where: { approved: true },
    orderBy: { name: "asc" },
    select: LANGUAGE_SELECT,
  });
}

export async function searchCatalog(q: string) {
  const normalized = normalizeForSearch(q);
  const skel = skeleton(q);

  // Ranked tiers mirror the website search (src/app/api/search/route.ts):
  // own-title match > full text > skeleton (fuzzy transliteration) — with
  // two API-specific guards: only public-language songs, and lyric-text
  // matching only for songs whose lyrics are public, so hidden lyrics
  // cannot be reconstructed by probing phrases.
  async function searchSongs(): Promise<SongSummary[]> {
    const out: SongSummary[] = [];
    const seen = new Set<string>();

    async function tier(where: object) {
      if (out.length >= SEARCH_RESULT_LIMIT) return;
      const rows = await prisma.song.findMany({
        where: {
          AND: [PUBLIC_SONG_WHERE, where, { slug: { notIn: [...seen] } }],
        },
        take: SEARCH_RESULT_LIMIT - out.length,
        select: SONG_SUMMARY_SELECT,
      });
      for (const row of rows) {
        seen.add(row.slug);
        out.push(songSummaryDto(row));
      }
    }

    await tier({
      OR: [
        { title: { contains: q } },
        { titleLatin: { contains: normalized, mode: "insensitive" } },
      ],
    });
    await tier({ lyricsVisible: true, searchText: { contains: normalized } });
    if (skel.length >= 3) {
      await tier({ lyricsVisible: true, searchText: { contains: skel } });
    }
    return out;
  }

  const [songs, artistRows, albums] = await Promise.all([
    searchSongs(),
    prisma.artist.findMany({
      where: {
        ...PUBLIC_ARTIST_WHERE,
        OR: [
          { name: { contains: q } },
          { nameLatin: { contains: normalized, mode: "insensitive" } },
        ],
      },
      take: SEARCH_RESULT_LIMIT,
      select: ARTIST_SELECT,
    }),
    prisma.album.findMany({
      where: {
        ...PUBLIC_ALBUM_WHERE,
        OR: [
          { title: { contains: q } },
          { titleLatin: { contains: normalized, mode: "insensitive" } },
        ],
      },
      take: SEARCH_RESULT_LIMIT,
      select: ALBUM_SELECT,
    }),
  ]);

  return { songs, artists: artistRows.map(artistSummaryDto), albums };
}
