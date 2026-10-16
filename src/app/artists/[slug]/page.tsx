import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatDuration } from "@/lib/format";
import { SectionHeading } from "@/components/SectionHeading";
import { SongRow } from "@/components/SongRow";
import { AlbumCover } from "@/components/AlbumCover";
import { BackButton } from "@/components/BackButton";
import { SongPeek } from "@/components/SongPeek";

export default async function ArtistPage({
  params,
}: PageProps<"/artists/[slug]">) {
  const { slug } = await params;
  const artist = await prisma.artist.findUnique({
    where: { slug },
    include: {
      albums: {
        orderBy: { year: "desc" },
        include: { songs: { orderBy: { trackNo: "asc" } } },
      },
      songs: { where: { albumId: null }, orderBy: { title: "asc" } },
    },
  });
  if (!artist) notFound();

  return (
    <div className="py-10">
      <div className="mb-5">
        <BackButton fallback="/artists" />
      </div>
      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        {artist.type === "CHOIR" ? "መዘምራን · Choir" : "ዘማሪ · Singer"}
      </p>
      <h1 className="mt-1 font-serif text-4xl font-bold">{artist.name}</h1>
      <p className="mt-1 text-muted">{artist.nameLatin}</p>
      {artist.bio && <p className="mt-4 max-w-2xl text-sm">{artist.bio}</p>}

      <div className="mt-10 flex flex-col gap-12">
        {artist.albums.map((album) => (
          <section key={album.slug} className="grid gap-6 sm:grid-cols-4">
            <div>
              <AlbumCover slug={album.slug} title={album.title} />
              <h2 className="mt-3 font-serif text-lg font-semibold">
                <Link href={`/albums/${album.slug}`} className="hover:text-accent">
                  {album.title}
                </Link>
              </h2>
              <p className="text-sm text-muted">
                {[album.titleLatin, album.year].filter(Boolean).join(" · ")}
              </p>
            </div>
            <div className="sm:col-span-3">
              {album.songs.map((t) => (
                <div
                  key={t.slug}
                  className="row-hover group relative -mx-3 flex items-baseline gap-3 border-b border-rule px-3 py-2.5"
                >
                  <span className="w-6 shrink-0 text-right text-xs text-muted">
                    {t.trackNo ?? "·"}
                  </span>
                  <SongPeek slug={t.slug}>
                  <Link
                    href={`/songs/${t.slug}`}
                    className="font-serif group-hover:text-accent after:absolute after:inset-0 after:content-['']"
                  >
                    {t.title}
                  </Link>
                  </SongPeek>
                  {t.youtubeUrl && <span className="text-xs text-accent">♪</span>}
                  <span className="ml-auto shrink-0 text-xs text-muted">
                    {formatDuration(t.durationSec)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        ))}

        {artist.songs.length > 0 && (
          <section>
            <SectionHeading title="ነጠላ መዝሙሮች" sub="Singles" />
            <div className="max-w-3xl">
              {artist.songs.map((s) => (
                <SongRow
                  key={s.slug}
                  song={{ ...s, artist: { slug: artist.slug, name: artist.name } }}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
