import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { SongForm } from "@/components/admin/SongForm";

export default async function AdminSongEditPage({
  params,
}: PageProps<"/admin/songs/[id]">) {
  const { id } = await params;

  const [artists, albums] = await Promise.all([
    prisma.artist.findMany({ orderBy: { nameLatin: "asc" }, select: { id: true, name: true } }),
    prisma.album.findMany({
      orderBy: { title: "asc" },
      select: { id: true, title: true, artistId: true },
    }),
  ]);

  if (id === "new") {
    return (
      <div>
        <h1 className="mb-8 font-serif text-3xl font-bold">አዲስ መዝሙር</h1>
        <SongForm song={{}} artists={artists} albums={albums} />
      </div>
    );
  }

  const song = await prisma.song.findUnique({ where: { id } });
  if (!song) notFound();

  return (
    <div>
      <h1 className="mb-8 font-serif text-3xl font-bold">አርትዕ · {song.title}</h1>
      <SongForm song={song} artists={artists} albums={albums} />
    </div>
  );
}
