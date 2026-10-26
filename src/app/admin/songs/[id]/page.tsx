import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { SongForm } from "@/components/admin/SongForm";
import { BackButton } from "@/components/BackButton";
import { getTranslations } from "next-intl/server";
import { getLanguages } from "@/lib/languages";
import { getSectionTypes } from "@/lib/sections";
import { nextFreeTrackNo } from "@/lib/tracks";

export default async function AdminSongEditPage({
  params,
  searchParams,
}: PageProps<"/admin/songs/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const t = await getTranslations("admin.songs");

  const [artists, albums, languages, sectionTypes] = await Promise.all([
    prisma.artist.findMany({
      orderBy: { nameLatin: "asc" },
      select: { id: true, slug: true, name: true, nameLatin: true, type: true },
    }),
    prisma.album.findMany({
      orderBy: { title: "asc" },
      select: { id: true, title: true, artistId: true },
    }),
    getLanguages(),
    getSectionTypes(),
  ]);
  const languageOptions = languages.map((l) => ({
    value: l.id,
    label: `${l.name} · ${l.nameLatin}`,
    ethiopic: l.ethiopic,
  }));
  const types = sectionTypes.map(({ slug, name, nameLatin }) => ({ slug, name, nameLatin }));

  if (id === "new") {
    // "Add song" from an album: the singer, album, language and next free track number are known.
    const albumParam = typeof sp.album === "string" ? sp.album : "";
    const album = albumParam
      ? await prisma.album.findUnique({
          where: { id: albumParam },
          include: { songs: { select: { trackNo: true, languageId: true } } },
        })
      : null;
    const langParam = typeof sp.lang === "string" ? sp.lang : "";
    const prefill = album
      ? {
          artistId: album.artistId,
          albumId: album.id,
          trackNo: nextFreeTrackNo(album.songs),
          languageId: languages.some((l) => l.id === langParam) ? langParam : album.songs[0]?.languageId ?? null,
        }
      : {};
    return (
      <div>
        <div className="mb-5">
          <BackButton fallback={album ? `/admin/albums/${album.id}` : "/admin/songs"} />
        </div>
        <h1 className="mb-8 font-serif text-3xl font-bold">
          {album ? t("newInAlbum", { album: album.title }) : t("newTitle")}
        </h1>
        <SongForm
          key={`${album?.id ?? "new"}-${prefill.trackNo ?? 0}`}
          song={prefill}
          artists={artists}
          albums={albums}
          languages={languageOptions}
          types={types}
          addingToAlbum={Boolean(album)}
        />
      </div>
    );
  }

  const song = await prisma.song.findUnique({ where: { id } });
  if (!song) notFound();

  return (
    <div>
      <div className="mb-5">
        <BackButton fallback="/admin/songs" />
      </div>
      <h1 className="mb-8 font-serif text-3xl font-bold">{t("editTitle", { title: song.title })}</h1>
      <SongForm song={song} artists={artists} albums={albums} languages={languageOptions} types={types} />
    </div>
  );
}
