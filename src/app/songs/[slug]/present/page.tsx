import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseLyrics, chunkSections, numberVerses } from "@/lib/lyrics";
import { getSectionTypes } from "@/lib/sections";
import { Presenter } from "@/components/Presenter";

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
