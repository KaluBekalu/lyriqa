import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { absUrl } from "@/lib/site";

// DB-backed, so it must render at request time: CI's build job has no
// database, and ISR would prerender this route during `next build`.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [songs, artists, albums, categories] = await Promise.all([
    prisma.song.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.artist.findMany({
      select: { slug: true, songs: { select: { updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 1 } },
    }),
    prisma.album.findMany({
      select: { slug: true, songs: { select: { updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 1 } },
    }),
    prisma.category.findMany({ select: { slug: true } }),
  ]);

  const newest = songs.reduce<Date | undefined>(
    (acc, s) => (!acc || s.updatedAt > acc ? s.updatedAt : acc),
    undefined,
  );

  const statics: MetadataRoute.Sitemap = [
    { url: absUrl("/"), lastModified: newest, changeFrequency: "daily", priority: 1 },
    { url: absUrl("/songs"), lastModified: newest, changeFrequency: "daily", priority: 0.9 },
    { url: absUrl("/artists"), lastModified: newest, changeFrequency: "weekly", priority: 0.8 },
    { url: absUrl("/categories"), changeFrequency: "weekly", priority: 0.6 },
    { url: absUrl("/about"), changeFrequency: "monthly", priority: 0.3 },
    { url: absUrl("/app"), changeFrequency: "monthly", priority: 0.5 },
    { url: absUrl("/contribute"), changeFrequency: "monthly", priority: 0.4 },
    { url: absUrl("/rights"), changeFrequency: "yearly", priority: 0.2 },
    { url: absUrl("/privacy"), changeFrequency: "yearly", priority: 0.2 },
  ];

  return [
    ...statics,
    ...songs.map((s) => ({
      url: absUrl(`/songs/${s.slug}`),
      lastModified: s.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...artists.map((a) => ({
      url: absUrl(`/artists/${a.slug}`),
      lastModified: a.songs[0]?.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...albums.map((a) => ({
      url: absUrl(`/albums/${a.slug}`),
      lastModified: a.songs[0]?.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...categories.map((c) => ({
      url: absUrl(`/categories/${c.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}
