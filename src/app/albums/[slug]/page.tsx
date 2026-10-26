import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { formatDuration } from "@/lib/format";
import { AlbumCover, ArtistPortrait } from "@/components/AlbumCover";
import { BackButton } from "@/components/BackButton";
import { SectionHeading } from "@/components/SectionHeading";
import { StatStrip } from "@/components/StatStrip";
import { TrackList } from "@/components/TrackList";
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
  const [t, tStats] = await Promise.all([
    getTranslations("albumPage"),
    getTranslations("stats"),
  ]);
  const album = await prisma.album.findUnique({
    where: { slug },
    include: {
      artist: {
        include: {
          albums: {
            where: { slug: { not: slug } },
            orderBy: { year: "desc" },
            include: { _count: { select: { songs: true } } },
          },
        },
      },
      songs: { orderBy: { trackNo: "asc" } },
    },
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

  const songCount = album.songs.length;
  const videoCount = album.songs.filter((s) => s.youtubeUrl).length;
  // A partial sum would understate the running time, so only show it when every track is timed.
  const allTimed = songCount > 0 && album.songs.every((s) => s.durationSec);
  const totalSec = album.songs.reduce((sum, s) => sum + (s.durationSec ?? 0), 0);
  const stats = [
    { value: songCount, label: tStats("songs", { count: songCount }) },
    ...(allTimed ? [{ value: formatDuration(totalSec), label: tStats("length") }] : []),
    ...(videoCount > 0 ? [{ value: videoCount, label: tStats("videos", { count: videoCount }) }] : []),
  ];
  const others = album.artist.albums;

  return (
    <div className="py-10">
      <JsonLd data={jsonLd} />
      <div className="mb-6 sm:mb-8">
        <BackButton fallback={`/artists/${album.artist.slug}`} />
      </div>

      {/* Phones: small cover beside the title, details full-width below.
          From `sm`: cover spans both rows on the left. */}
      <header className="grid grid-cols-[6.5rem_1fr] items-end gap-x-5 gap-y-6 sm:grid-cols-[12rem_1fr] sm:gap-x-10 sm:gap-y-0 lg:grid-cols-[14rem_1fr]">
        <AlbumCover
          slug={album.slug}
          title={album.title}
          coverUrl={album.coverUrl}
          size="lg"
          className="w-full sm:row-span-2"
        />
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">
            {t("label")}
            {album.year && ` · ${album.year}`}
          </p>
          <h1 className="mt-2 break-words font-serif text-3xl font-bold leading-tight sm:text-5xl">
            {album.title}
          </h1>
          {album.titleLatin && album.titleLatin !== album.title && (
            <p className="mt-1 italic text-muted sm:text-lg">{album.titleLatin}</p>
          )}
        </div>
        <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
          <div className="h-[3px] w-24 bg-accent sm:mt-4" />
          <Link
            href={`/artists/${album.artist.slug}`}
            className="group mt-5 flex w-fit items-center gap-3"
          >
            <ArtistPortrait
              slug={album.artist.slug}
              name={album.artist.name}
              imageUrl={album.artist.imageUrl}
              size="sm"
              className="w-10 [&>span]:text-lg"
            />
            <span className="font-medium group-hover:text-accent">{album.artist.name}</span>
            <span aria-hidden className="text-muted group-hover:text-accent">→</span>
          </Link>
          <StatStrip items={stats} align="start" className="mt-5" />
        </div>
      </header>

      <section className="mt-14 max-w-3xl">
        <SectionHeading title={t("tracksTitle")} sub={t("tracksSub")} />
        <TrackList tracks={album.songs} />
        <p className="mt-6">
          <Link href={`/contribute?album=${encodeURIComponent(album.slug)}`} className="btn">
            {t("suggestCorrection")}
          </Link>
        </p>
      </section>

      {others.length > 0 && (
        <section className="mt-16">
          <SectionHeading title={t("moreFrom", { name: album.artist.name })} />
          <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-4">
            {others.map((al) => (
              <li key={al.slug}>
                <Link href={`/albums/${al.slug}`} className="group block">
                  <AlbumCover slug={al.slug} title={al.title} coverUrl={al.coverUrl} />
                  <p className="mt-3 break-words font-serif font-semibold group-hover:text-accent">
                    {al.title}
                  </p>
                  <p className="text-xs text-muted">
                    {[al.year, tStats("songCount", { count: al._count.songs })]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
