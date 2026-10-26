import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { getSectionTypes } from "@/lib/sections";
import { getApprovedLanguages } from "@/lib/languages";
import { ContributeForm } from "@/components/ContributeForm";
import { AlbumWizard } from "@/components/AlbumWizard";
import { PUBLIC_ARTIST_WHERE } from "@/lib/api/dto";
import { AlbumCorrectionForm } from "@/components/AlbumCorrectionForm";
import { BackButton } from "@/components/BackButton";

export async function generateMetadata() {
  const tMeta = await getTranslations("meta");
  return {
    title: tMeta("contributeTitle"),
    description: tMeta("contributeDesc"),
    alternates: { canonical: "/contribute" },
  };
}

export default async function ContributePage({
  searchParams,
}: PageProps<"/contribute">) {
  const t = await getTranslations("contribute");
  const sp = await searchParams;
  const songSlug = typeof sp.song === "string" ? sp.song : "";
  const albumSlug = typeof sp.album === "string" ? sp.album : "";
  const albumMode = sp.mode === "album" && !songSlug;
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

  const [song, sectionTypes, approvedLanguages, artists] = await Promise.all([
    songSlug
      ? prisma.song.findUnique({
          where: { slug: songSlug },
          include: { artist: true, album: true, language: true },
        })
      : null,
    getSectionTypes(),
    getApprovedLanguages(),
    prisma.artist.findMany({
      where: PUBLIC_ARTIST_WHERE,
      orderBy: { nameLatin: "asc" },
      select: { id: true, slug: true, name: true, nameLatin: true, type: true },
    }),
  ]);
  const languages = approvedLanguages.map((l) => ({ value: l.code, label: l.name, ethiopic: l.ethiopic }));
  const types = sectionTypes.map(({ slug, name, nameLatin }) => ({ slug, name, nameLatin }));

  return (
    <div className="py-10">
      <div className="mb-5">
        <BackButton fallback="/" />
      </div>
      {!song && (
        <nav aria-label={t("modeAria")} className="mb-5 flex gap-2 text-sm">
          {[
            { href: "/contribute", label: t("modeSong"), active: !albumMode },
            { href: "/contribute?mode=album", label: t("modeAlbum"), active: albumMode },
          ].map((m) => (
            <Link
              key={m.href}
              href={m.href}
              aria-current={m.active ? "page" : undefined}
              className={`border px-4 py-1.5 ${
                m.active
                  ? "border-accent bg-accent/10 font-medium text-accent"
                  : "border-rule text-muted hover:text-ink"
              }`}
            >
              {m.label}
            </Link>
          ))}
        </nav>
      )}
      <h1 className="font-serif text-3xl font-bold">
        {song ? t("headingEdit") : albumMode ? t("headingNewAlbum") : t("headingNew")}
      </h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        {albumMode ? (
          t("subtitleNewAlbum")
        ) : song ? (
          <>
            {t("subtitleEditPart1")}<span className="font-serif text-ink">"{song.title}"</span>{t("subtitleEditPart2")}
          </>
        ) : (
          t("subtitleNew")
        )}
      </p>

      <div className="mt-8">
        {albumMode ? (
          <AlbumWizard languages={languages} types={types} artists={artists} />
        ) : (
          <ContributeForm
            key={song?.slug ?? "new"}
            languages={languages}
            types={types}
            artists={artists}
            prefill={
              song
                ? {
                    songSlug: song.slug,
                    title: song.title,
                    titleLatin: song.titleLatin ?? "",
                    artist: {
                      id: song.artist.id,
                      slug: song.artist.slug,
                      name: song.artist.name,
                      nameLatin: song.artist.nameLatin,
                      type: song.artist.type,
                    },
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
        )}
      </div>
    </div>
  );
}
