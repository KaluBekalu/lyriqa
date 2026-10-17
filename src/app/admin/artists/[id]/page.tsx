import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ArtistForm } from "@/components/admin/ArtistForm";
import { BackButton } from "@/components/BackButton";
import { getTranslations } from "next-intl/server";

export default async function AdminArtistEditPage({
  params,
}: PageProps<"/admin/artists/[id]">) {
  const { id } = await params;
  const t = await getTranslations("admin.artists");

  if (id === "new") {
    return (
      <div>
        <div className="mb-5"><BackButton fallback="/admin/artists" /></div>
        <h1 className="mb-8 font-serif text-3xl font-bold">{t("newTitle")}</h1>
        <ArtistForm artist={{}} />
      </div>
    );
  }

  const artist = await prisma.artist.findUnique({ where: { id } });
  if (!artist) notFound();

  return (
    <div>
      <div className="mb-5"><BackButton fallback="/admin/artists" /></div>
      <h1 className="mb-8 font-serif text-3xl font-bold">{t("editTitle", { name: artist.name })}</h1>
      <ArtistForm artist={artist} />
    </div>
  );
}
