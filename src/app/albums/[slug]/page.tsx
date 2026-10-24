import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { formatDuration } from "@/lib/format";
import { AlbumCover } from "@/components/AlbumCover";
import { BackButton } from "@/components/BackButton";
import { SongPeek } from "@/components/SongPeek";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL, absUrl } from "@/lib/site";

export async function generateMetadata({
  params,
}: PageProps<"/albums/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const album = await prisma.album.findUnique({ where: { slug }, include: { artist: true } });
  if (!album) return {};
  const tMeta = await getTranslations("meta");
  const title = `${album.title} — ${album.artist.name}`;
  const base = tMeta("albumDesc", { title: album.title, artist: album.artist.name });
  const description = album.year ? `${base} (${album.year})` : base;
  const url = `/albums/${album.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "music.album",
      url,
      title,
      description,
      musicians: [absUrl(`/artists/${album.artist.slug}`)],
      ...(album.year ? { releaseDate: String(album.year) } : {}),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function AlbumPage({
  params,
}: PageProps<"/albums/[slug]">) {
  const { slug } = await params;
  const t = await getTranslations("albumPage");
  const album = await prisma.album.findUnique({
    where: { slug },
    include: { artist: true, songs: { orderBy: { trackNo: "asc" } } },
  });
  if (!album) notFound();
  const albumUrl = absUrl(`/albums/${album.slug}`);
  const artistUrl = absUrl(`/artists/${album.artist.slug}`);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "MusicAlbum",
      "@id": `${albumUrl}#album`,
      url: albumUrl,
      name: album.title,
      ...(album.titleLatin ? { alternateName: album.titleLatin } : {}),
      ...(album.year ? { datePublished: String(album.year) } : {}),
      ...(album.coverUrl ? { image: album.coverUrl } : {}),
      byArtist: { "@type": "MusicGroup", "@id": `${artistUrl}#artist`, name: album.artist.name, url: artistUrl },
      numTracks: album.songs.length,
      track: album.songs.map((s, i) => ({
        "@type": "MusicRecording",
        position: s.trackNo ?? i + 1,
        name: s.title,
        url: absUrl(`/songs/${s.slug}`),
        ...(s.durationSec ? { duration: `PT${s.durationSec}S` } : {}),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Lyriqa", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: album.artist.name, item: artistUrl },
        { "@type": "ListItem", position: 3, name: album.title, item: albumUrl },
      ],
    },
  ];

  return (
    <div className="py-10">
      <JsonLd data={jsonLd} />
      <div className="mb-5">
        <BackButton fallback="/artists" />
      </div>
      <div className="grid gap-8 sm:grid-cols-4">
        <div>
          <AlbumCover slug={album.slug} title={album.title} />
        </div>
        <div className="sm:col-span-3">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">
            {t("label")}{album.year && ` · ${album.year}`}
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

          <p className="mt-3">
            <Link
              href={`/contribute?album=${encodeURIComponent(album.slug)}`}
              className="text-sm text-muted hover:text-accent hover:underline"
            >
              {t("suggestCorrection")}
            </Link>
          </p>

          <div className="mt-8 max-w-2xl">
            {album.songs.map((track) => (
              <div
                key={track.slug}
                className="row-hover group relative -mx-3 flex items-baseline gap-3 border-b border-rule px-3 py-2.5"
              >
                <span className="w-6 shrink-0 text-right text-xs text-muted">
                  {track.trackNo ?? "·"}
                </span>
                <SongPeek slug={track.slug} className="w-fit">
                  <Link
                  href={`/songs/${track.slug}`}
                  className="font-serif group-hover:text-accent after:absolute after:inset-0 after:content-['']"
                >
                  {track.title}
                </Link>
                  </SongPeek>
                {track.youtubeUrl && <span className="text-xs text-accent">♪</span>}
                <span className="ml-auto shrink-0 text-xs text-muted">
                  {formatDuration(track.durationSec)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
