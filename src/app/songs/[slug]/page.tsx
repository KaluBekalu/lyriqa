import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { formatDuration, languageLabel } from "@/lib/format";
import { LyricsBody } from "@/components/LyricsBody";
import { getSectionTypes } from "@/lib/sections";
import { YouTubeEmbed } from "@/components/YouTubeEmbed";
import { SongActions } from "@/components/SongActions";
import { SectionHeading } from "@/components/SectionHeading";
import { BackButton } from "@/components/BackButton";
import { SongPeek } from "@/components/SongPeek";

async function getSong(slug: string) {
  return prisma.song.findUnique({
    where: { slug },
    include: {
      artist: true,
      album: { include: { songs: { orderBy: { trackNo: "asc" } } } },
      categories: { include: { category: true } },
    },
  });
}

export async function generateMetadata({
  params,
}: PageProps<"/songs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const song = await getSong(slug);
  if (!song) return {};
  return {
    title: `${song.title} — ${song.artist.name}`,
    description: `የ"${song.title}" መዝሙር ግጥም በ${song.artist.name}`,
  };
}

export default async function SongPage({ params }: PageProps<"/songs/[slug]">) {
  const { slug } = await params;
  const song = await getSong(slug);
  if (!song) notFound();

  // lyriqa-original songs credit their submitter by name when one exists
  const submitterName = song.sourceUrl
    ? null
    : (
        await prisma.submission.findFirst({
          where: {
            songId: song.id,
            kind: "NEW_SONG",
            status: "APPROVED",
            contributorName: { not: null },
          },
          orderBy: { createdAt: "asc" },
          select: { contributorName: true },
        })
      )?.contributorName?.trim() || null;

  const otherAlbums = await prisma.album.findMany({
    where: { artistId: song.artistId, NOT: { id: song.albumId ?? "" } },
    orderBy: { year: "desc" },
    take: 6,
  });

  return (
    <div className="grid gap-12 py-10 lg:grid-cols-3">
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
            song.trackNo ? `ትራክ ${song.trackNo}` : null,
            formatDuration(song.durationSec),
            languageLabel(song.language),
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
          <SongActions slug={song.slug} presentable={song.lyricsVisible} />
        </div>

        {song.lyricsVisible ? (
          <>
            <div className="mt-8">
              <LyricsBody body={song.body} types={await getSectionTypes()} />
            </div>
            {song.sourceUrl ? (
              <p className="mt-8 border-t border-rule pt-3 text-xs text-muted">
                ምንጭ፦ ግጥሙ በ{" "}
                <a
                  href={song.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-accent hover:underline"
                >
                  WikiMezmur
                </a>{" "}
                ማኅበረሰብ የተገለበጠ ነው። የግጥሙ መብት የደራሲው ነው —{" "}
                <Link href="/rights" className="text-accent hover:underline">
                  የመብት ጥያቄ
                </Link>
              </p>
            ) : (
              <p className="mt-8 border-t border-rule pt-3 text-xs text-muted">
                ምንጭ፦ ግጥሙ{" "}
                {submitterName ? (
                  <>
                    በ<span className="font-medium">{submitterName}</span> በኩል ለ
                    <span className="font-medium">Lyriqa</span> የቀረበ ነው።
                  </>
                ) : (
                  <>
                    ለ<span className="font-medium">Lyriqa</span> በቀጥታ
                    የቀረበ/የተዘጋጀ ነው።
                  </>
                )}{" "}
                የግጥሙ መብት የደራሲው ነው —{" "}
                <Link href="/rights" className="text-accent hover:underline">
                  የመብት ጥያቄ
                </Link>
              </p>
            )}
          </>
        ) : (
          <div className="mt-8 border-[1.5px] border-ink bg-paper-deep/50 p-8 text-center">
            <p className="font-serif text-xl">ግጥሙ ገና አልታተመም</p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
              የዚህ መዝሙር መረጃ በማህደራችን አለ፣ ግጥሙን ግን የምናሳየው ከመብት ባለቤቱ ፈቃድ
              ስናገኝ ነው።
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link href={`/contribute?song=${song.slug}`} className="btn btn-primary">
                ✎ ግጥሙን ያበርክቱ
              </Link>
              <Link href="/rights" className="btn">
                የመብት ባለቤት ነዎት? ያግኙን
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
            <SectionHeading title={song.album.title} sub="From this album" />
            {song.album.songs.map((t) => (
              <div
                key={t.slug}
                className="row-hover group relative -mx-2 flex items-baseline gap-3 border-b border-rule px-2 py-2"
              >
                <span className="w-5 shrink-0 text-right text-xs text-muted">
                  {t.trackNo ?? "·"}
                </span>
                {t.slug === song.slug ? (
                  <span className="font-serif text-accent">{t.title}</span>
                ) : (
                  <SongPeek slug={t.slug}>
                  <Link
                    href={`/songs/${t.slug}`}
                    className="font-serif group-hover:text-accent after:absolute after:inset-0 after:content-['']"
                  >
                    {t.title}
                  </Link>
                  </SongPeek>
                )}
                <span className="ml-auto text-xs text-muted">
                  {formatDuration(t.durationSec)}
                </span>
              </div>
            ))}
          </section>
        )}

        {otherAlbums.length > 0 && (
          <section>
            <SectionHeading title={`በ${song.artist.name}`} sub="More albums" />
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
