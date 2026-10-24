import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { getSectionTypes } from "@/lib/sections";
import { getApprovedLanguages } from "@/lib/languages";
import { ContributeForm } from "@/components/ContributeForm";
import { AlbumCorrectionForm } from "@/components/AlbumCorrectionForm";
import { BackButton } from "@/components/BackButton";

export async function generateMetadata() {
  const tMeta = await getTranslations("meta");
  return { title: tMeta("contributeTitle"), description: tMeta("contributeDesc") };
}

export default async function ContributePage({
  searchParams,
}: PageProps<"/contribute">) {
  const t = await getTranslations("contribute");
  const sp = await searchParams;
  const songSlug = typeof sp.song === "string" ? sp.song : "";
  const albumSlug = typeof sp.album === "string" ? sp.album : "";
  const prefillTitle = typeof sp.title === "string" ? sp.title : "";

  const album = albumSlug
    ? await prisma.album.findUnique({ where: { slug: albumSlug } })
    : null;
  if (album) {
    return (
      <div className="py-10">
        <div className="mb-5">
          <BackButton fallback={`/albums/${album.slug}`} />
        </div>
        <h1 className="font-serif text-3xl font-bold">{t("headingAlbumEdit")}</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          {t("subtitleAlbumEditPart1")}
          <span className="font-serif text-ink">"{album.title}"</span>
          {t("subtitleAlbumEditPart2")}
        </p>
        <div className="mt-8">
          <AlbumCorrectionForm
            key={album.slug}
            album={{
              slug: album.slug,
              title: album.title,
              titleLatin: album.titleLatin ?? "",
              year: album.year ?? null,
            }}
          />
        </div>
      </div>
    );
  }

  const [song, sectionTypes, approvedLanguages] = await Promise.all([
    songSlug
      ? prisma.song.findUnique({
          where: { slug: songSlug },
          include: { artist: true, album: true, language: true },
        })
      : null,
    getSectionTypes(),
    getApprovedLanguages(),
  ]);

  return (
    <div className="py-10">
      <div className="mb-5">
        <BackButton fallback="/" />
      </div>
      <h1 className="font-serif text-3xl font-bold">
        {song ? t("headingEdit") : t("headingNew")}
      </h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        {song ? (
          <>
            {t("subtitleEditPart1")}<span className="font-serif text-ink">"{song.title}"</span>{t("subtitleEditPart2")}
          </>
        ) : (
          t("subtitleNew")
        )}
      </p>

      <div className="mt-8">
        <ContributeForm
          key={song?.slug ?? "new"}
          languages={approvedLanguages.map(({ code, name }) => ({ code, name }))}
          types={sectionTypes.map(({ slug, name, nameLatin }) => ({
            slug,
            name,
            nameLatin,
          }))}
          prefill={
            song
              ? {
                  songSlug: song.slug,
                  title: song.title,
                  artistName: song.artist.name,
                  albumTitle: song.album?.title ?? "",
                  language: song.language.code,
                  // never leak unpublished lyric bodies through the
                  // correction form — prefill only what's publicly visible
                  body: song.lyricsVisible ? song.body : "",
                  youtubeUrl: song.youtubeUrl ?? "",
                }
              : { title: prefillTitle }
          }
        />
      </div>
    </div>
  );
}
