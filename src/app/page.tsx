export const dynamic = "force-dynamic";

import Link from "next/link";
import { InstantSearch } from "@/components/InstantSearch";
import { SectionHeading } from "@/components/SectionHeading";
import { SongRow } from "@/components/SongRow";
import { coverColors } from "@/lib/cover";
import { prisma } from "@/lib/db";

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
      <section className="py-16 text-center sm:py-24">
        <p className="font-serif text-accent" aria-hidden>
          ፨ ፨ ፨
        </p>
        <h1 className="mt-4 font-serif text-5xl font-bold leading-tight sm:text-7xl">
          መዝሙር <span className="text-accent">ፍለጋ</span>
        </h1>
        <p className="mx-auto mt-5 font-serif text-lg text-muted text-nowrap! w-max">
          የመዝሙር ግጥሞች ቤተ መዛግብት — በአማርኛ፣ በትግርኛ እና በአፋን ኦሮሞ
        </p>
        <div className="mx-auto mt-10 max-w-xl">
          <InstantSearch />
        </div>

        <div className="mx-auto mt-12 flex max-w-lg items-stretch justify-center">
          {[
            [songCount, "መዝሙሮች"],
            [artistCount, "ዘማርያን"],
            [albumCount, "አልበሞች"],
          ].map(([n, label], i) => (
            <div
              key={label}
              className={`flex-1 px-6 py-3 ${i > 0 ? "border-l-[1.5px] border-ink/20" : ""}`}
            >
              <p className="font-serif text-3xl font-bold text-accent">{n}</p>
              <p className="mt-0.5 text-xs uppercase tracking-[0.2em] text-muted">
                {label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-14 pb-10 sm:grid-cols-5">
        <section className="sm:col-span-3">
          <SectionHeading title="የቅርብ ጊዜ መዝሙሮች" sub="Recently added" />
          {recent.map((s, i) => (
            <SongRow key={s.slug} song={s} index={i + 1} showLanguage />
          ))}
          <Link href="/songs" className="btn mt-6">
            ሁሉንም መዝሙሮች ይመልከቱ →
          </Link>
        </section>

        <div className="flex flex-col gap-12 sm:col-span-2">
          <section>
            <SectionHeading title="ዘማርያን" sub="Artists" />
            {artists.map((a) => {
              const { bg, fg } = coverColors(a.slug);
              return (
                <Link
                  key={a.slug}
                  href={`/artists/${a.slug}`}
                  className="group flex items-center gap-3 border-b border-rule py-2.5"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center border-[1.5px] border-ink font-serif text-base font-bold"
                    style={{ background: bg, color: fg }}
                  >
                    {a.name.slice(0, 1)}
                  </span>
                  <span className="font-medium group-hover:text-accent">
                    {a.name}
                  </span>
                  <span className="ml-auto text-xs text-muted">
                    {a._count.songs} መዝሙር
                  </span>
                </Link>
              );
            })}
            <Link href="/artists" className="btn mt-5">
              ሁሉም ዘማርያን →
            </Link>
          </section>

          <section>
            <SectionHeading title="ምድቦች" sub="Themes" />
            <div className="flex flex-wrap gap-2.5">
              {categories.map((c) => (
                <Link key={c.slug} href={`/categories/${c.slug}`} className="chip">
                  {c.name}
                  <span className="ml-1.5 text-xs opacity-60">{c._count.songs}</span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
