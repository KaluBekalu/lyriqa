import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { SectionHeading } from "@/components/SectionHeading";
import { AlbumCover, ArtistPortrait } from "@/components/AlbumCover";
import { BackButton } from "@/components/BackButton";
import { StatStrip } from "@/components/StatStrip";
import { TrackList } from "@/components/TrackList";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL, absUrl } from "@/lib/site";

export async function generateMetadata({
  params,
}: PageProps<"/artists/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const artist = await prisma.artist.findUnique({ where: { slug } });
  if (!artist) return {};
  const tMeta = await getTranslations("meta");
  const title = artist.nameLatin && artist.nameLatin !== artist.name
    ? `${artist.name} (${artist.nameLatin})`
    : artist.name;
  const description = artist.bio?.trim()
    ? artist.bio.trim().slice(0, 160)
    : tMeta("artistDesc", { name: artist.name });
  const url = `/artists/${artist.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "profile", url, title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ArtistPage({
  params,
}: PageProps<"/artists/[slug]">) {
  const { slug } = await params;
  const [t, tStats, tAlbum] = await Promise.all([
    getTranslations("artistPage"),
    getTranslations("stats"),
    getTranslations("albumPage"),
  ]);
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
  const artistUrl = absUrl(`/artists/${artist.slug}`);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "MusicGroup",
      "@id": `${artistUrl}#artist`,
      url: artistUrl,
      name: artist.name,
      alternateName: artist.nameLatin,
      ...(artist.bio ? { description: artist.bio } : {}),
      ...(artist.imageUrl ? { image: artist.imageUrl } : {}),
      album: artist.albums.map((al) => ({
        "@type": "MusicAlbum",
        name: al.title,
        url: absUrl(`/albums/${al.slug}`),
        ...(al.year ? { datePublished: String(al.year) } : {}),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Lyriqa", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: artist.name, item: artistUrl },
      ],
    },
  ];

  const allSongs = [...artist.albums.flatMap((al) => al.songs), ...artist.songs];
  const songCount = allSongs.length;
  const albumCount = artist.albums.length;
  const videoCount = allSongs.filter((s) => s.youtubeUrl).length;
  const stats = [
    { value: songCount, label: tStats("songs", { count: songCount }) },
    ...(albumCount > 0 ? [{ value: albumCount, label: tStats("albums", { count: albumCount }) }] : []),
    ...(videoCount > 0 ? [{ value: videoCount, label: tStats("videos", { count: videoCount }) }] : []),
  ];

  return (
    <div className="py-10">
      <JsonLd data={jsonLd} />
      <div className="mb-6 sm:mb-8">
        <BackButton fallback="/artists" />
      </div>

      <header className="grid grid-cols-[5.5rem_1fr] items-end gap-x-5 sm:grid-cols-[9rem_1fr] sm:gap-x-8">
        <ArtistPortrait
          slug={artist.slug}
          name={artist.name}
          imageUrl={artist.imageUrl}
          size="lg"
          className="w-full"
        />
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">
            {artist.type === "CHOIR" ? t("choir") : t("singer")}
          </p>
          <h1 className="mt-2 break-words font-serif text-3xl font-bold leading-tight sm:text-5xl">
            {artist.name}
          </h1>
          {artist.nameLatin && artist.nameLatin !== artist.name && (
            <p className="mt-1 italic text-muted sm:text-lg">{artist.nameLatin}</p>
          )}
        </div>
      </header>
      <div className="mt-5 h-[3px] w-24 bg-accent" />
      {artist.bio && (
        <p className="mt-6 max-w-2xl font-serif text-lg leading-8">{artist.bio}</p>
      )}
      <StatStrip items={stats} align="start" className="mt-6" />

      {albumCount > 0 && (
        <section className="mt-14">
          <SectionHeading title={t("albumsTitle")} sub={t("albumsSub")} />
          {albumCount > 1 && (
            <nav className="-mx-5 -mt-1 mb-8 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              {artist.albums.map((album) => (
                <a key={album.slug} href={`#${album.slug}`} className="chip shrink-0 whitespace-nowrap">
                  {album.title}
                  {album.year && <span className="ml-1.5 text-xs opacity-60">{album.year}</span>}
                </a>
              ))}
            </nav>
          )}
          <div className="flex flex-col gap-14">
            {artist.albums.map((album) => (
              <article
                key={album.slug}
                id={album.slug}
                className="grid scroll-mt-6 gap-6 sm:grid-cols-[9rem_1fr] sm:gap-10"
              >
                <div className="flex items-end gap-4 sm:block">
                  <Link href={`/albums/${album.slug}`} className="block w-20 shrink-0 sm:sticky sm:top-6 sm:w-full">
                    <AlbumCover slug={album.slug} title={album.title} coverUrl={album.coverUrl} size="lg" />
                  </Link>
                  <div className="min-w-0 sm:mt-4">
                    <h3 className="break-words font-serif text-xl font-semibold leading-snug">
                      <Link href={`/albums/${album.slug}`} className="hover:text-accent">
                        {album.title}
                      </Link>
                    </h3>
                    <p className="mt-0.5 text-sm text-muted">
                      {[
                        album.titleLatin !== album.title && album.titleLatin,
                        album.year,
                        tStats("songCount", { count: album.songs.length }),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <Link
                      href={`/albums/${album.slug}`}
                      className="mt-2 inline-block text-sm text-accent hover:underline"
                    >
                      {t("openAlbum")} →
                    </Link>
                    <Link
                      href={`/contribute?album=${encodeURIComponent(album.slug)}`}
                      className="mt-1 block text-sm text-muted underline decoration-rule underline-offset-4 hover:text-accent hover:decoration-accent"
                    >
                      {tAlbum("suggestCorrection")}
                    </Link>
                  </div>
                </div>
                <TrackList tracks={album.songs} ruled />
              </article>
            ))}
          </div>
        </section>
      )}

      {artist.songs.length > 0 && (
        <section className="mt-16 max-w-3xl">
          <SectionHeading title={t("singlesTitle")} sub={t("singlesSub")} />
          <TrackList tracks={artist.songs} numbered={false} />
        </section>
      )}
    </div>
  );
}
