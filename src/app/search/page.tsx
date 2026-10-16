export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { normalizeForSearch, skeleton } from "@/lib/translit";
import { SongRow } from "@/components/SongRow";
import { SectionHeading } from "@/components/SectionHeading";
import { InstantSearch } from "@/components/InstantSearch";

export const metadata = { title: "ፍለጋ" };

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const q = (typeof sp.q === "string" ? sp.q : "").trim();

  const normalized = normalizeForSearch(q);
  const skel = skeleton(q);

  async function searchSongs() {
    const include = { artist: { select: { slug: true, name: true } } } as const;
    const exact = await prisma.song.findMany({
      where: {
        OR: [{ searchText: { contains: normalized } }, { title: { contains: q } }],
      },
      take: 50,
      include,
    });
    if (skel.length < 3) return exact;
    const fuzzy = await prisma.song.findMany({
      where: {
        searchText: { contains: skel },
        slug: { notIn: exact.map((s) => s.slug) },
      },
      take: 50 - exact.length,
      include,
    });
    return [...exact, ...fuzzy];
  }

  const [songs, artists, albums] = q
    ? await Promise.all([
        searchSongs(),
        prisma.artist.findMany({
          where: {
            OR: [
              { name: { contains: q } },
              { nameLatin: { contains: normalized, mode: "insensitive" } },
            ],
          },
          take: 10,
        }),
        prisma.album.findMany({
          where: {
            OR: [
              { title: { contains: q } },
              { titleLatin: { contains: normalized, mode: "insensitive" } },
            ],
          },
          take: 10,
          include: { artist: { select: { name: true } } },
        }),
      ])
    : [[], [], []];

  return (
    <div className="py-10">
      <h1 className="font-serif text-3xl font-bold">ፍለጋ</h1>
      <div className="mt-6 max-w-xl">
        <InstantSearch autoFocus />
      </div>

      {q && (
        <p className="mt-6 text-sm text-muted">
          “{q}” — {songs.length + artists.length + albums.length} ውጤቶች
        </p>
      )}

      <div className="mt-8 grid max-w-4xl gap-12 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <SectionHeading title="መዝሙሮች" sub="Songs" />
          {songs.map((s) => (
            <SongRow key={s.slug} song={s} showLanguage />
          ))}
          {q && songs.length === 0 && (
            <p className="py-6 text-sm text-muted">
              ምንም መዝሙር አልተገኘም።{" "}
              <Link
                href={`/contribute?title=${encodeURIComponent(q)}`}
                className="text-accent hover:underline"
              >
                ያውቁታል? “{q}”ን ያበርክቱት →
              </Link>
            </p>
          )}
        </section>

        <div className="flex flex-col gap-10">
          {artists.length > 0 && (
            <section>
              <SectionHeading title="ዘማርያን" sub="Artists" />
              {artists.map((a) => (
                <div key={a.slug} className="border-b border-rule py-2">
                  <Link href={`/artists/${a.slug}`} className="hover:text-accent">
                    {a.name}
                  </Link>
                  <span className="ml-2 text-xs text-muted">{a.nameLatin}</span>
                </div>
              ))}
            </section>
          )}
          {albums.length > 0 && (
            <section>
              <SectionHeading title="አልበሞች" sub="Albums" />
              {albums.map((a) => (
                <div key={a.slug} className="border-b border-rule py-2">
                  <Link href={`/albums/${a.slug}`} className="hover:text-accent">
                    {a.title}
                  </Link>
                  <span className="ml-2 text-xs text-muted">
                    {a.artist.name}
                  </span>
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
