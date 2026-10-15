import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ArtistForm } from "@/components/admin/ArtistForm";

export default async function AdminArtistEditPage({
  params,
}: PageProps<"/admin/artists/[id]">) {
  const { id } = await params;

  if (id === "new") {
    return (
      <div>
        <h1 className="mb-8 font-serif text-3xl font-bold">አዲስ ዘማሪ</h1>
        <ArtistForm artist={{}} />
      </div>
    );
  }

  const artist = await prisma.artist.findUnique({ where: { id } });
  if (!artist) notFound();

  return (
    <div>
      <h1 className="mb-8 font-serif text-3xl font-bold">አርትዕ · {artist.name}</h1>
      <ArtistForm artist={artist} />
    </div>
  );
}
