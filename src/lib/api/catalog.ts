// PROTOTYPE — catalog service layer. All API data access lives here;
// routes parse the request, call one function, and wrap the result.
import { prisma } from "@/lib/db";
import { normalizeForSearch } from "@/lib/translit";
import { SEARCH_RESULT_LIMIT } from "./constants";
import {
  ALBUM_SELECT,
  ARTIST_DETAIL_SELECT,
  ARTIST_SELECT,
  CATEGORY_GROUP_SELECT,
  LANGUAGE_SELECT,
  PUBLIC_SONG_WHERE,
  SONG_DETAIL_SELECT,
  SONG_SUMMARY_SELECT,
  type SongSummary,
  songDetailDto,
  songSummaryDto,
} from "./dto";
import { type Cursor, encodeCursor } from "./params";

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

  const page = rows.slice(0, p.limit);
  const last = page[page.length - 1];
  return {
    items: page.map(songSummaryDto),
    nextCursor:
      rows.length > p.limit && last
        ? encodeCursor({ key: last.createdAt.toISOString(), id: last.id })
        : null,
  };
}

export async function getSong(slug: string) {
  const song = await prisma.song.findFirst({
    where: { slug, ...PUBLIC_SONG_WHERE },
    select: SONG_DETAIL_SELECT,
  });
  return song ? songDetailDto(song) : null;
}

export async function listArtists(p: PageParams) {
  const rows = await prisma.artist.findMany({
    where: afterAsc("name", p.cursor),
    orderBy: [{ name: "asc" }, { id: "asc" }],
    take: p.limit + 1,
    select: { ...ARTIST_SELECT, id: true },
  });
  const { page, nextCursor } = pageOf(rows, p.limit, (r) => r.name);
  return { items: page.map(({ id: _id, ...rest }) => rest), nextCursor };
}

export async function getArtist(slug: string) {
  const artist = await prisma.artist.findUnique({
    where: { slug },
    select: ARTIST_DETAIL_SELECT,
  });
  if (!artist) return null;
  const songs = await prisma.song.findMany({
    where: { artist: { slug }, ...PUBLIC_SONG_WHERE },
    orderBy: { title: "asc" },
    select: SONG_SUMMARY_SELECT,
  });
  return { ...artist, songs: songs.map(songSummaryDto) };
}

export async function listAlbums(p: PageParams) {
  const rows = await prisma.album.findMany({
    where: afterAsc("title", p.cursor),
    orderBy: [{ title: "asc" }, { id: "asc" }],
    take: p.limit + 1,
    select: { ...ALBUM_SELECT, id: true },
  });
  const { page, nextCursor } = pageOf(rows, p.limit, (r) => r.title);
  return { items: page.map(({ id: _id, ...rest }) => rest), nextCursor };
}

export async function getAlbum(slug: string) {
  const album = await prisma.album.findUnique({
    where: { slug },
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

export async function listCategoryGroups() {
  return prisma.categoryGroup.findMany({
    orderBy: { name: "asc" },
    select: CATEGORY_GROUP_SELECT,
  });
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

  const [songs, artists, albums] = await Promise.all([
    prisma.song.findMany({
      where: {
        ...PUBLIC_SONG_WHERE,
        OR: [
          { title: { contains: q } },
          { titleLatin: { contains: normalized, mode: "insensitive" } },
          // Guard: lyric-text matching only for songs whose lyrics are public,
          // so hidden lyrics cannot be reconstructed by probing phrases.
          { lyricsVisible: true, searchText: { contains: normalized } },
        ],
      },
      take: SEARCH_RESULT_LIMIT,
      select: SONG_SUMMARY_SELECT,
    }),
    prisma.artist.findMany({
      where: {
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
        OR: [
          { title: { contains: q } },
          { titleLatin: { contains: normalized, mode: "insensitive" } },
        ],
      },
      take: SEARCH_RESULT_LIMIT,
      select: ALBUM_SELECT,
    }),
  ]);

  return { songs: songs.map(songSummaryDto), artists, albums };
}
