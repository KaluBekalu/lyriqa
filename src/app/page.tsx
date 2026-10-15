export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { InstantSearch } from "@/components/InstantSearch";
import { SectionHeading } from "@/components/SectionHeading";
import { SongRow } from "@/components/SongRow";

export default async function HomePage() {
  const [recent, artists, categories, counts] = await Promise.all([
    prisma.song.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { artist: { select: { slug: true, name: true } } },
    }),
    prisma.artist.findMany({
      orderBy: { songs: { _count: "desc" } },
      take: 6,
      include: { _count: { select: { songs: true } } },
    }),
    prisma.category.findMany({
      include: { _count: { select: { songs: true } } },
      orderBy: { songs: { _count: "desc" } },
    }),
    Promise.all([prisma.song.count(), prisma.artist.count(), prisma.album.count()]),
  ]);
  const [songCount, artistCount, albumCount] = counts;

  return (
    <div>
      <section className="py-14 text-center sm:py-20">
        <h1 className="font-serif text-4xl font-bold sm:text-5xl">
          መዝሙር ፍለጋ
        </h1>
        <p className="mt-3 text-muted">
          የመዝሙር ግጥሞች ቤተ መዛግብት — በአማርኛ፣ በትግርኛ እና በአፋን ኦሮሞ
        </p>
        <div className="mx-auto mt-8 max-w-xl">
          <InstantSearch />
        </div>
        <p className="mt-6 text-sm text-muted">
          <span className="text-ink">{songCount}</span> መዝሙሮች ·{" "}
          <span className="text-ink">{artistCount}</span> ዘማርያን ·{" "}
          <span className="text-ink">{albumCount}</span> አልበሞች
        </p>
      </section>

      <div className="grid gap-12 pb-8 sm:grid-cols-5">
        <section className="sm:col-span-3">
          <SectionHeading title="የቅርብ ጊዜ መዝሙሮች" sub="Recently added" />
          {recent.map((s) => (
            <SongRow key={s.slug} song={s} showLanguage />
          ))}
          <Link
            href="/songs"
            className="mt-4 inline-block text-sm text-accent hover:underline"
          >
            ሁሉንም መዝሙሮች ይመልከቱ →
          </Link>
        </section>

        <div className="flex flex-col gap-10 sm:col-span-2">
          <section>
            <SectionHeading title="ዘማርያን" sub="Artists" />
            {artists.map((a) => (
              <div
                key={a.slug}
                className="flex items-baseline justify-between border-b border-rule py-2"
              >
                <Link
                  href={`/artists/${a.slug}`}
                  className="hover:text-accent"
                >
                  {a.name}
                </Link>
                <span className="text-xs text-muted">{a._count.songs} መዝሙር</span>
              </div>
            ))}
            <Link
              href="/artists"
              className="mt-3 inline-block text-sm text-accent hover:underline"
            >
              ሁሉም ዘማርያን →
            </Link>
          </section>

          <section>
            <SectionHeading title="ምድቦች" sub="Themes" />
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/categories/${c.slug}`}
                  className="border border-rule px-3 py-1 text-sm hover:border-accent hover:text-accent"
                >
                  {c.name}
                  <span className="ml-1.5 text-xs text-muted">
                    {c._count.songs}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
