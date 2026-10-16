import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseLyrics, chunkStanzas } from "@/lib/lyrics";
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

  return (
    <Presenter
      title={song.title}
      artistName={song.artist.name}
      stanzas={chunkStanzas(parseLyrics(song.body))}
      backHref={`/songs/${song.slug}`}
    />
  );
}
