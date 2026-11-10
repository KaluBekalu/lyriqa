import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseLyrics, chunkSections, numberVerses } from "@/lib/lyrics";
import { getSectionTypes } from "@/lib/sections";
import { Presenter } from "@/components/Presenter";
import type { Metadata } from "next";

// Full-screen duplicate of the song page for projection; keep it out of the index.
export async function generateMetadata({
  params,
}: PageProps<"/songs/[slug]/present">): Promise<Metadata> {
  const { slug } = await params;
  const song = await prisma.song.findUnique({
    where: { slug },
    select: { title: true, artist: { select: { name: true } } },
  });
  return {
    title: song ? `${song.title} — ${song.artist.name}` : undefined,
    robots: { index: false, follow: true },
    alternates: { canonical: `/songs/${slug}` },
    // Full-screen projector view: no Smart App Banner across the top.
    itunes: null,
  };
}

export default async function PresentPage({
  params,
}: PageProps<"/songs/[slug]/present">) {
  const { slug } = await params;
  const song = await prisma.song.findUnique({
    where: { slug },
    include: { artist: { select: { name: true } } },
  });
  if (!song) notFound();
  if (!song.lyricsVisible) redirect(`/songs/${song.slug}`);

  const types = await getSectionTypes();
  const sections = chunkSections(numberVerses(parseLyrics(song.body, types)));
  if (sections.length === 0) redirect(`/songs/${slug}`);

  return (
    <Presenter
      title={song.title}
      artistName={song.artist.name}
      stanzas={sections}
      byType={Array.from(new Map(types.map((t) => [t.slug, t])).entries())}
      backHref={`/songs/${song.slug}`}
    />
  );
}
