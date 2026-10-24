import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { formatDuration } from "@/lib/format";
import { SectionHeading } from "@/components/SectionHeading";
import { SongRow } from "@/components/SongRow";
import { AlbumCover } from "@/components/AlbumCover";
import { BackButton } from "@/components/BackButton";
import { SongPeek } from "@/components/SongPeek";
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
  const t = await getTranslations("artistPage");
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

  return (
    <div className="py-10">
      <JsonLd data={jsonLd} />
      <div className="mb-5">
        <BackButton fallback="/artists" />
      </div>
      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        {artist.type === "CHOIR" ? t("choir") : t("singer")}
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
          </section>
        ))}

        {artist.songs.length > 0 && (
          <section>
            <SectionHeading title={t("singlesTitle")} sub={t("singlesSub")} />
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
