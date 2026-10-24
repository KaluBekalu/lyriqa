import { prisma } from "@/lib/db";
import { renderOg, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og";

export const alt = "Song lyrics on Lyriqa";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const song = await prisma.song.findUnique({
    where: { slug },
    select: { title: true, titleLatin: true, artist: { select: { name: true, nameLatin: true } } },
  });
  return renderOg({
    title: song?.title ?? "Lyriqa",
    titleLatin: song?.titleLatin,
    subtitle: song?.artist.name ?? null,
    kicker: "መዝሙር",
  });
}
