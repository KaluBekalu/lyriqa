import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatDuration } from "@/lib/format";

export default async function AlbumPage({
  params,
}: PageProps<"/albums/[slug]">) {
  const { slug } = await params;
  const album = await prisma.album.findUnique({
    where: { slug },
    include: { artist: true, songs: { orderBy: { trackNo: "asc" } } },
  });
  if (!album) notFound();

  return (
    <div className="py-10">
      <div className="grid gap-8 sm:grid-cols-4">
        <div>
          <div className="flex aspect-square items-center justify-center border border-rule bg-paper-deep">
            <span className="font-serif text-6xl text-accent/60">
              {album.title.slice(0, 1)}
            </span>
          </div>
        </div>
        <div className="sm:col-span-3">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">
            አልበም · Album {album.year && `· ${album.year}`}
          </p>
          <h1 className="mt-1 font-serif text-4xl font-bold">{album.title}</h1>
          {album.titleLatin && (
            <p className="mt-1 text-muted">{album.titleLatin}</p>
          )}
          <p className="mt-2">
            <Link
              href={`/artists/${album.artist.slug}`}
              className="text-accent hover:underline"
            >
              {album.artist.name}
            </Link>
          </p>

          <div className="mt-8 max-w-2xl">
            {album.songs.map((t) => (
              <div
                key={t.slug}
                className="flex items-baseline gap-3 border-b border-rule py-2.5"
              >
                <span className="w-6 shrink-0 text-right text-xs text-muted">
                  {t.trackNo ?? "·"}
                </span>
                <Link
                  href={`/songs/${t.slug}`}
                  className="font-serif hover:text-accent"
                >
                  {t.title}
                </Link>
                {t.youtubeUrl && <span className="text-xs text-accent">♪</span>}
                <span className="ml-auto shrink-0 text-xs text-muted">
                  {formatDuration(t.durationSec)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
