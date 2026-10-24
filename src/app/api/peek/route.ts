import { type NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { parseLyrics } from "@/lib/lyrics";

const PREVIEW_LINES = 8;

// Lightweight lyric preview for hover cards. Honors lyricsVisible — hidden
// songs return only a notice, never content.
export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug") ?? "";
  if (!slug) return NextResponse.json({ error: "slug required" }, { status: 400 });

  const song = await prisma.song.findUnique({
    where: { slug },
    select: {
      title: true,
      body: true,
      lyricsVisible: true,
      artist: { select: { name: true } },
    },
  });
  if (!song) return NextResponse.json({ error: "not found" }, { status: 404 });

  if (!song.lyricsVisible || !song.body.trim()) {
    return NextResponse.json({
      title: song.title,
      artistName: song.artist.name,
      hidden: true,
      lines: [],
      more: false,
    });
  }

  const flat: { text: string; chorus: boolean }[] = [];
  for (const stanza of parseLyrics(song.body)) {
    for (const line of stanza.lines) {
      flat.push({ text: line, chorus: stanza.type === "chorus" });
    }
  }

  return NextResponse.json(
    {
      title: song.title,
      artistName: song.artist.name,
      hidden: false,
      lines: flat.slice(0, PREVIEW_LINES),
      more: flat.length > PREVIEW_LINES,
    },
    { headers: { "Cache-Control": "public, max-age=300" } }
  );
}
