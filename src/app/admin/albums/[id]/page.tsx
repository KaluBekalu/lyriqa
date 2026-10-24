export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { AlbumForm } from "@/components/admin/AlbumForm";
import { TracklistPanel } from "@/components/admin/TracklistPanel";
import { BackButton } from "@/components/BackButton";
import { getTranslations } from "next-intl/server";

export default async function AdminAlbumEditPage({
  params,
}: PageProps<"/admin/albums/[id]">) {
  const { id } = await params;
  const t = await getTranslations("admin.albums");

  const artists = await prisma.artist.findMany({
    orderBy: { nameLatin: "asc" },
    select: { id: true, name: true, nameLatin: true },
  });

  if (id === "new") {
    return (
      <div>
        <div className="mb-5"><BackButton fallback="/admin/albums" /></div>
        <h1 className="mb-8 font-serif text-3xl font-bold">{t("newTitle")}</h1>
        <AlbumForm album={{}} artists={artists} />
      </div>
    );
  }

  const album = await prisma.album.findUnique({
    where: { id },
    include: {
      songs: {
        orderBy: [{ trackNo: "asc" }, { title: "asc" }],
        select: { id: true, title: true, trackNo: true },
      },
    },
  });
  if (!album) notFound();

  const [mergeTargets, candidates] = await Promise.all([
    prisma.album.findMany({
      where: { artistId: album.artistId, id: { not: album.id } },
      orderBy: { title: "asc" },
      select: { id: true, title: true },
    }),
    prisma.song.findMany({
      where: {
        artistId: album.artistId,
        OR: [{ albumId: null }, { albumId: { not: album.id } }],
      },
      orderBy: { title: "asc" },
      select: { id: true, title: true },
    }),
  ]);

  return (
    <div>
      <div className="mb-5"><BackButton fallback="/admin/albums" /></div>
      <h1 className="mb-8 font-serif text-3xl font-bold">{t("editTitle", { title: album.title })}</h1>
      <div className="flex flex-col gap-10">
        <AlbumForm album={album} artists={artists} mergeTargets={mergeTargets} />
        <TracklistPanel albumId={album.id} songs={album.songs} candidates={candidates} />
      </div>
    </div>
  );
}
