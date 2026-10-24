import  { type NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Summaries for a list of slugs — used by the favorites page (localStorage
// holds only slugs).
export async function GET(req: NextRequest) {
  const slugs = (req.nextUrl.searchParams.get("slugs") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 200);
  if (slugs.length === 0) return NextResponse.json({ songs: [] });

  const songs = await prisma.song.findMany({
    where: { slug: { in: slugs } },
    select: {
      slug: true,
      title: true,
      titleLatin: true,
      language: true,
      artist: { select: { slug: true, name: true } },
    },
  });
  // preserve caller's order
  const bySlug = new Map(songs.map((s) => [s.slug, s]));
  return NextResponse.json({
    songs: slugs.map((s) => bySlug.get(s)).filter(Boolean),
  });
}
