import { prisma } from "@/lib/db";
import { stripSectionHeaders } from "@/lib/lyrics";
import { buildSearchText } from "@/lib/translit";

export type SongMatch = {
  id: string;
  slug: string;
  title: string;
  artistName: string;
  albumTitle: string | null;
  score: number;
};

export type AlbumMatch = {
  id: string;
  slug: string;
  title: string;
  artistName: string;
  songCount: number;
  score: number;
};

const DEFAULT_THRESHOLD = 0.3;
const DEFAULT_LIMIT = 5;
/** Added to a title score when the artist name is also similar. */
const ARTIST_BONUS = 0.2;
/** Artist similarity above which the bonus applies. */
const ARTIST_MATCH = 0.4;

/** Pure: drop rows below `threshold`, sort by score descending (stable on
 *  ties), and cap at `limit`. */
export function rankMatches<T extends { score: number }>(
  rows: T[],
  threshold = DEFAULT_THRESHOLD,
  limit = Infinity,
): T[] {
  return rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => row.score >= threshold)
    .sort((a, b) => b.row.score - a.row.score || a.index - b.index)
    .slice(0, limit)
    .map(({ row }) => row);
}

/** Resolve with `fallback` if `p` hasn't settled within `ms`. */
export function withTimeout<T>(p: Promise<T>, ms: number, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(fallback), ms);
  });
  return Promise.race([p, timeout]).finally(() => clearTimeout(timer));
}

type SongRow = Omit<SongMatch, "score"> & { score: number };
type AlbumRow = Omit<AlbumMatch, "score"> & { score: number };

/** Songs whose title/transliteration/search text resemble the candidate.
 *  Score = best of three trigram similarities, +0.2 when the artist also
 *  matches, capped at 1. All user text goes through tagged-template
 *  parameters (never interpolated). */
export async function findSimilarSongs(args: {
  title: string;
  artistName: string;
  body?: string;
  limit?: number;
}): Promise<SongMatch[]> {
  const title = args.title.trim();
  const artistName = args.artistName.trim();
  if (!title) return [];
  const limit = args.limit ?? DEFAULT_LIMIT;
  const search = buildSearchText(title, artistName, stripSectionHeaders(args.body ?? ""));

  const rows = await prisma.$queryRaw<SongRow[]>`
    SELECT
      s."id",
      s."slug",
      s."title",
      a."name" AS "artistName",
      al."title" AS "albumTitle",
      LEAST(
        1,
        GREATEST(
          similarity(s."title", ${title}),
          similarity(COALESCE(s."titleLatin", ''), ${title}),
          similarity(s."searchText", ${search})
        ) + CASE WHEN similarity(a."name", ${artistName}) > ${ARTIST_MATCH}
                 THEN ${ARTIST_BONUS}::float8 ELSE 0 END
      )::float8 AS "score"
    FROM "Song" s
    JOIN "Artist" a ON a."id" = s."artistId"
    LEFT JOIN "Album" al ON al."id" = s."albumId"
    WHERE s."title" % ${title}
       OR s."titleLatin" % ${title}
       OR s."searchText" % ${search}
    ORDER BY "score" DESC
    LIMIT ${limit * 3}
  `;
  return rankMatches(rows, DEFAULT_THRESHOLD, limit);
}

/** Albums whose title/transliteration resemble the candidate, with the same
 *  artist weighting as songs. */
export async function findSimilarAlbums(args: {
  title: string;
  artistName: string;
  limit?: number;
}): Promise<AlbumMatch[]> {
  const title = args.title.trim();
  const artistName = args.artistName.trim();
  if (!title) return [];
  const limit = args.limit ?? DEFAULT_LIMIT;

  const rows = await prisma.$queryRaw<AlbumRow[]>`
    SELECT
      al."id",
      al."slug",
      al."title",
      a."name" AS "artistName",
      (SELECT COUNT(*) FROM "Song" s WHERE s."albumId" = al."id")::int AS "songCount",
      LEAST(
        1,
        GREATEST(
          similarity(al."title", ${title}),
          similarity(COALESCE(al."titleLatin", ''), ${title})
        ) + CASE WHEN similarity(a."name", ${artistName}) > ${ARTIST_MATCH}
                 THEN ${ARTIST_BONUS}::float8 ELSE 0 END
      )::float8 AS "score"
    FROM "Album" al
    JOIN "Artist" a ON a."id" = al."artistId"
    WHERE al."title" % ${title}
       OR al."titleLatin" % ${title}
    ORDER BY "score" DESC
    LIMIT ${limit * 3}
  `;
  return rankMatches(rows, DEFAULT_THRESHOLD, limit);
}
