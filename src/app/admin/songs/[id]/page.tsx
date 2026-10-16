import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { SongForm } from "@/components/admin/SongForm";
import { BackButton } from "@/components/BackButton";
import { getTranslations } from "next-intl/server";

export default async function AdminSongEditPage({
  params,
}: PageProps<"/admin/songs/[id]">) {
  const { id } = await params;
  const t = await getTranslations("admin.songs");

  const [artists, albums, categories] = await Promise.all([
    prisma.artist.findMany({ orderBy: { nameLatin: "asc" }, select: { id: true, name: true } }),
    prisma.album.findMany({
      orderBy: { title: "asc" },
      select: { id: true, title: true, artistId: true },
    }),
    prisma.category.findMany({
      orderBy: { nameLatin: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (id === "new") {
    return (
      <div>
        <div className="mb-5"><BackButton fallback="/admin/songs" /></div>
        <h1 className="mb-8 font-serif text-3xl font-bold">{t("newTitle")}</h1>
        <SongForm song={{}} artists={artists} albums={albums} categories={categories} />
      </div>
    );
  }

  const song = await prisma.song.findUnique({
    where: { id },
    include: { categories: { select: { categoryId: true } } },
  });
  if (!song) notFound();

  return (
    <div>
      <div className="mb-5"><BackButton fallback="/admin/songs" /></div>
      <h1 className="mb-8 font-serif text-3xl font-bold">{t("editTitle", { title: song.title })}</h1>
      <SongForm
        song={{ ...song, categoryIds: song.categories.map((c) => c.categoryId) }}
        artists={artists}
        albums={albums}
        categories={categories}
      />
    </div>
  );
}
