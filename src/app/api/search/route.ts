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

  const songWhere = {
    OR: [
      { searchText: { contains: normalized } },
      { title: { contains: q } },
      ...(skel.length >= 2 ? [{ searchText: { contains: skel } }] : []),
    ],
  };

  const [songs, artists, albums] = await Promise.all([
    prisma.song.findMany({
      where: songWhere,
      take: 8,
      select: {
        slug: true,
        title: true,
        titleLatin: true,
        artist: { select: { name: true } },
      },
    }),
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
