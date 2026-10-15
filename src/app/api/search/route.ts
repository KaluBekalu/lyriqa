import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { normalizeForSearch, skeleton } from "@/lib/translit";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) {
    return NextResponse.json({ songs: [], artists: [], albums: [] });
  }

  const normalized = normalizeForSearch(q);
  const skel = skeleton(q);

  const songSelect = {
    slug: true,
    title: true,
    titleLatin: true,
    artist: { select: { name: true } },
  } as const;

  // Exact (normalized) matches rank first; vowel-skeleton matches are a
  // forgiving fallback for Latin spelling variants.
  async function searchSongs() {
    const exact = await prisma.song.findMany({
      where: {
        OR: [{ searchText: { contains: normalized } }, { title: { contains: q } }],
      },
      take: 8,
      select: songSelect,
    });
    if (exact.length >= 8 || skel.length < 3) return exact;
    const fuzzy = await prisma.song.findMany({
      where: {
        searchText: { contains: skel },
        slug: { notIn: exact.map((s) => s.slug) },
      },
      take: 8 - exact.length,
      select: songSelect,
    });
    return [...exact, ...fuzzy];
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
      select: { slug: true, name: true, nameLatin: true },
    }),
    prisma.album.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { titleLatin: { contains: normalized, mode: "insensitive" } },
        ],
      },
      take: 4,
      select: { slug: true, title: true, artist: { select: { name: true } } },
    }),
  ]);

  return NextResponse.json({
    songs: songs.map((s) => ({
      slug: s.slug,
      title: s.title,
      titleLatin: s.titleLatin,
      artistName: s.artist.name,
    })),
    artists,
    albums: albums.map((a) => ({
      slug: a.slug,
      title: a.title,
      artistName: a.artist.name,
    })),
  });
}
