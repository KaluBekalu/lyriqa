import { prisma } from "@/lib/db";
import { renderOg, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og";

export const alt = "Album on Lyriqa";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const album = await prisma.album.findUnique({
    where: { slug },
    select: { title: true, titleLatin: true, year: true, artist: { select: { name: true } } },
  });
  return renderOg({
    title: album?.title ?? "Lyriqa",
    titleLatin: album?.titleLatin,
    subtitle: album ? [album.artist.name, album.year].filter(Boolean).join(" · ") : null,
    kicker: "አልበም",
  });
}
