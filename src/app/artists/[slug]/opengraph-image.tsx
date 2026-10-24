import { prisma } from "@/lib/db";
import { renderOg, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og";

export const alt = "Artist on Lyriqa";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const artist = await prisma.artist.findUnique({
    where: { slug },
    select: { name: true, nameLatin: true, _count: { select: { songs: true } } },
  });
  return renderOg({
    title: artist?.name ?? "Lyriqa",
    titleLatin: artist?.nameLatin,
    subtitle: artist ? `${artist._count.songs} songs` : null,
    kicker: "ዘማሪ",
  });
}
