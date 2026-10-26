"use server";

import { prisma } from "@/lib/db";
import { getAdmin } from "@/lib/auth";
import { PUBLIC_SONG_WHERE } from "@/lib/api/dto";

export type ArtistBrief = {
  id: string;
  slug: string;
  name: string;
  nameLatin: string;
  type: "SINGER" | "CHOIR";
  songCount: number;
  albums: {
    id: string;
    title: string;
    year: number | null;
    tracks: { id: string; title: string; trackNo: number | null }[];
  }[];
};

/**
 * Just enough about a singer to confirm the pick in a form: counts and the
 * album tracklists (so a chosen track number can be checked against them).
 * Admins see everything; contributors see only what is already public.
 */
export async function getArtistBrief(id: string): Promise<ArtistBrief | null> {
  const songWhere = (await getAdmin()) ? {} : PUBLIC_SONG_WHERE;
  const artist = await prisma.artist.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      name: true,
      nameLatin: true,
      type: true,
      _count: { select: { songs: { where: songWhere } } },
      albums: {
        orderBy: [{ year: "desc" }, { title: "asc" }],
        select: {
          id: true,
          title: true,
          year: true,
          songs: {
            where: songWhere,
            orderBy: [{ trackNo: "asc" }, { title: "asc" }],
            select: { id: true, title: true, trackNo: true },
          },
        },
      },
    },
  });
  if (!artist) return null;
  return {
    id: artist.id,
    slug: artist.slug,
    name: artist.name,
    nameLatin: artist.nameLatin,
    type: artist.type,
    songCount: artist._count.songs,
    albums: artist.albums
      .filter((a) => a.songs.length > 0 || songWhere !== PUBLIC_SONG_WHERE)
      .map(({ songs, ...a }) => ({ ...a, tracks: songs })),
  };
}
