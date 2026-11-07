import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatDuration } from "@/lib/format";
import { getTranslations } from "next-intl/server";
import { LyricsBody } from "@/components/LyricsBody";
import { getSectionTypes } from "@/lib/sections";
import { YouTubeEmbed } from "@/components/YouTubeEmbed";
import { SongActions } from "@/components/SongActions";
import { SectionHeading } from "@/components/SectionHeading";
import { BackButton } from "@/components/BackButton";
import { SongPeek } from "@/components/SongPeek";
import { JsonLd } from "@/components/JsonLd";
import { stripSectionHeaders } from "@/lib/lyrics";
import { SITE_URL, absUrl, lyricsExcerpt } from "@/lib/site";
import { APP_SCHEME, IOS_APP_ID } from "@/lib/app-store";

async function getSong(slug: string) {
  return prisma.song.findUnique({
    where: { slug },
    include: {
      artist: true,
      album: { include: { songs: { orderBy: { trackNo: "asc" } } } },
      categories: { include: { category: true } },
      language: { select: { code: true, name: true } },
    },
  });
}

export async function generateMetadata({
  params,
}: PageProps<"/songs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const song = await getSong(slug);
  if (!song) return {};
  const tMeta = await getTranslations("meta");
  const title = `${song.title} — ${song.artist.name}`;
  // The opening lines are what people search for; fall back to boilerplate
  // when lyrics are hidden for rights reasons.
  const generic = tMeta("songDesc", { title: song.title, artist: song.artist.name });
  const excerpt = song.lyricsVisible ? lyricsExcerpt(stripSectionHeaders(song.body)) : "";
  const description = excerpt ? `${generic}: ${excerpt}` : generic;
  const url = `/songs/${song.slug}`;
  return {
    // Safari Smart App Banner opens this song in the app, not the home screen.
    itunes: { appId: IOS_APP_ID, appArgument: `${APP_SCHEME}://songs/${slug}` },
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "music.song",
      url,
      title,
      description,
      musicians: [absUrl(`/artists/${song.artist.slug}`)],
      ...(song.album ? { albums: [absUrl(`/albums/${song.album.slug}`)] } : {}),
      ...(song.durationSec ? { duration: song.durationSec } : {}),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

function songJsonLd(song: NonNullable<Awaited<ReturnType<typeof getSong>>>) {
  const url = absUrl(`/songs/${song.slug}`);
  const artistUrl = absUrl(`/artists/${song.artist.slug}`);
  const composition: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "MusicComposition",
    "@id": `${url}#composition`,
    url,
    name: song.title,
    ...(song.titleLatin ? { alternateName: song.titleLatin } : {}),
    inLanguage: song.language?.code,
    composer: { "@type": "MusicGroup", "@id": `${artistUrl}#artist`, name: song.artist.name, url: artistUrl },
    ...(song.lyricsVisible
      ? { lyrics: { "@type": "CreativeWork", text: stripSectionHeaders(song.body) } }
      : {}),
    ...(song.categories.length
      ? { genre: song.categories.map(({ category }) => category.name) }
      : {}),
    ...(song.album
      ? {
          recordedAs: {
            "@type": "MusicRecording",
            name: song.title,
            url,
            ...(song.durationSec ? { duration: `PT${song.durationSec}S` } : {}),
            inAlbum: { "@type": "MusicAlbum", name: song.album.title, url: absUrl(`/albums/${song.album.slug}`) },
            byArtist: { "@id": `${artistUrl}#artist` },
          },
        }
      : {}),
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Lyriqa", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: song.artist.name, item: artistUrl },
      ...(song.album
        ? [{ "@type": "ListItem", position: 3, name: song.album.title, item: absUrl(`/albums/${song.album.slug}`) }]
        : []),
      { "@type": "ListItem", position: song.album ? 4 : 3, name: song.title, item: url },
    ],
  };
  return [composition, breadcrumbs];
}

export default async function SongPage({ params }: PageProps<"/songs/[slug]">) {
  const { slug } = await params;
  const song = await getSong(slug);
  if (!song) notFound();
  const t = await getTranslations("songPage");

  // lyriqa-original songs credit their submitter by name when one exists
  const [submitterRow, otherAlbums, sectionTypes] = await Promise.all([
    song.sourceUrl
      ? null
      : prisma.submission.findFirst({
          where: {
            songId: song.id,
            kind: "NEW_SONG",
            status: "APPROVED",
            contributorName: { not: null },
          },
          orderBy: { createdAt: "asc" },
          select: { contributorName: true },
        }),
    prisma.album.findMany({
      where: { artistId: song.artistId, NOT: { id: song.albumId ?? "" } },
      orderBy: { year: "desc" },
      take: 6,
    }),
    getSectionTypes(),
  ]);
  // lyric-less tracks (album submissions) get the same treatment as hidden lyrics
  const hasLyrics = song.lyricsVisible && song.body.trim() !== "";
  const submitterName = submitterRow?.contributorName?.trim() || null;

  return (
    <div className="grid gap-12 py-10 lg:grid-cols-3">
      <JsonLd data={songJsonLd(song)} />
      <article className="lg:col-span-2">
        <div className="mb-6 flex items-center gap-4">
          <BackButton fallback="/songs" />
          <nav className="text-sm text-muted">
          <Link href={`/artists/${song.artist.slug}`} className="hover:text-accent">
            {song.artist.name}
          </Link>
          {song.album && (
            <>
              {" › "}
              <Link href={`/albums/${song.album.slug}`} className="hover:text-accent">
                {song.album.title}
              </Link>
            </>
          )}
          </nav>
        </div>

        <h1 className="font-serif text-5xl font-bold leading-tight">
          {song.title}
        </h1>
        {song.titleLatin && (
          <p className="mt-2 text-lg italic text-muted">{song.titleLatin}</p>
        )}
        <div className="mt-5 h-[3px] w-24 bg-accent" />

        <p className="rule-double mt-5 text-sm text-muted">
          {[
            song.album?.year,
            song.trackNo ? t("trackNo", { n: song.trackNo }) : null,
            formatDuration(song.durationSec),
            song.language?.name ?? null,
          ]
            .filter(Boolean)
            .join(" · ")}
          {song.categories.length > 0 && (
            <>
              {" · "}
              {song.categories.map(({ category }, i) => (
                <span key={category.slug}>
                  {i > 0 && ", "}
                  <Link
                    href={`/categories/${category.slug}`}
                    className="hover:text-accent"
                  >
                    {category.name}
                  </Link>
                </span>
              ))}
            </>
          )}
        </p>

        <div className="mt-6">
          <SongActions slug={song.slug} presentable={hasLyrics} />
        </div>

        {hasLyrics ? (
          <>
            <div className="mt-8">
              <LyricsBody body={song.body} types={sectionTypes} />
            </div>
            {song.sourceUrl ? (
              <p className="mt-8 border-t border-rule pt-3 text-xs text-muted">
                {t("sourceCredit")}{" "}
                <a
                  href={song.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent hover:underline"
                >
                  {t("sourceWiki")}
                </a>{" "}
                {t("sourceCommunity")}{" "}
                <Link href="/rights" className="text-accent hover:underline">
                  {t("rightsLink")}
                </Link>
              </p>
            ) : (
              <p className="mt-8 border-t border-rule pt-3 text-xs text-muted">
                {submitterName
                  ? t("sourceLyriqaBy", { name: submitterName })
                  : t("sourceLyriqa")}{" "}
                <Link href="/rights" className="text-accent hover:underline">
                  {t("rightsLink")}
                </Link>
              </p>
            )}
          </>
        ) : (
          <div className="mt-8 border-[1.5px] border-ink bg-paper-deep/50 p-8 text-center">
            <p className="font-serif text-xl">{t("noLyricsTitle")}</p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
              {t("noLyricsBody")}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link href={`/contribute?song=${song.slug}`} className="btn btn-primary">
                {t("contributeBtn")}
              </Link>
              <Link href="/rights" className="btn">
                {t("rightsBtn")}
              </Link>
            </div>
          </div>
        )}

        {song.youtubeUrl && (
          <div className="mt-10">
            <YouTubeEmbed url={song.youtubeUrl} />
          </div>
        )}
      </article>

      <aside className="no-print flex flex-col gap-10">
        {song.album && song.album.songs.length > 1 && (
          <section>
            <SectionHeading title={song.album.title} sub={t("fromAlbumSub")} />
            {song.album.songs.map((track) => (
              <div
                key={track.slug}
                className="row-hover group relative -mx-2 flex items-baseline gap-3 border-b border-rule px-2 py-2"
              >
                <span className="w-5 shrink-0 text-right text-xs text-muted">
                  {track.trackNo ?? "·"}
                </span>
                {track.slug === song.slug ? (
                  <span className="font-serif text-accent">{track.title}</span>
                ) : (
                  // w-fit: WebKit sizes this flex item at min-content otherwise, wrapping titles at every space
                  <SongPeek slug={track.slug} className="w-fit">
                  <Link
                    href={`/songs/${track.slug}`}
                    className="font-serif group-hover:text-accent after:absolute after:inset-0 after:content-['']"
                  >
                    {track.title}
                  </Link>
                  </SongPeek>
                )}
                <span className="ml-auto text-xs text-muted">
                  {formatDuration(track.durationSec)}
                </span>
              </div>
            ))}
          </section>
        )}

        {otherAlbums.length > 0 && (
          <section>
            <SectionHeading title={`${t("moreAlbumsByPrefix")}${song.artist.name}`} sub={t("moreAlbumsSub")} />
            {otherAlbums.map((al) => (
              <div
                key={al.slug}
                className="flex items-baseline justify-between border-b border-rule py-2"
              >
                <Link
                  href={`/albums/${al.slug}`}
                  className="hover:text-accent"
                >
                  {al.title}
                </Link>
                <span className="text-xs text-muted">{al.year}</span>
              </div>
            ))}
          </section>
        )}
      </aside>
    </div>
  );
}
