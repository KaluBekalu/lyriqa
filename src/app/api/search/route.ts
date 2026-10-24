import { type NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { normalizeForSearch, skeleton } from "@/lib/translit";

const SONG_SELECT = {
  slug: true,
  title: true,
  titleLatin: true,
  lyricsVisible: true,
  artist: { select: { name: true } },
} as const;

type SongHit = {
  slug: string;
  title: string;
  titleLatin: string | null;
  lyricsVisible: boolean;
  artist: { name: string };
};

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) {
    return NextResponse.json({ songs: [], artists: [], albums: [] });
  }

  const normalized = normalizeForSearch(q);
  const skel = skeleton(q);
  const LIMIT = 8;

  // Ranked tiers: own-title match > full text (artist/lyrics) > skeleton.
  // Trigram GIN indexes back each `contains`.
  async function searchSongs(): Promise<Array<SongHit & { via: string }>> {
    const out: Array<SongHit & { via: string }> = [];
    const seen = new Set<string>();

    async function tier(where: object, via: string) {
      if (out.length >= LIMIT) return;
      const rows = await prisma.song.findMany({
        where: { AND: [where, { slug: { notIn: [...seen] } }] },
        take: LIMIT - out.length,
        select: SONG_SELECT,
      });
      for (const r of rows) {
        seen.add(r.slug);
        out.push({ ...r, via });
      }
    }

    await tier(
      {
        OR: [
          { title: { contains: q } },
          { titleLatin: { contains: normalized, mode: "insensitive" } },
        ],
      },
      "title"
    );
    await tier({ searchText: { contains: normalized } }, "text");
    if (skel.length >= 3) await tier({ searchText: { contains: skel } }, "fuzzy");
    return out;
  }

  const [songs, artists, albums] = await Promise.all([
    searchSongs(),
    prisma.artist.findMany({
      where: {
        OR: [
          { name: { contains: q } },
          { nameLatin: { contains: normalized, mode: "insensitive" } },
        ],
      },
      take: 4,
      select: {
        slug: true,
        name: true,
        nameLatin: true,
        _count: { select: { songs: true } },
      },
    }),
    prisma.album.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { titleLatin: { contains: normalized, mode: "insensitive" } },
        ],
      },
      take: 4,
      select: {
        slug: true,
        title: true,
        year: true,
        artist: { select: { name: true } },
      },
    }),
  ]);

  return NextResponse.json({
    songs: songs.map((s) => ({
      slug: s.slug,
      title: s.title,
      titleLatin: s.titleLatin,
      artistName: s.artist.name,
      lyricsVisible: s.lyricsVisible,
      via: s.via,
    })),
    artists: artists.map((a) => ({
      slug: a.slug,
      name: a.name,
      nameLatin: a.nameLatin,
      songCount: a._count.songs,
    })),
    albums: albums.map((a) => ({
      slug: a.slug,
      title: a.title,
      year: a.year,
      artistName: a.artist.name,
    })),
  });
}
