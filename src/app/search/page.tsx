export const dynamic = "force-dynamic";

import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { normalizeForSearch, skeleton } from "@/lib/translit";
import { SongRow } from "@/components/SongRow";
import { SectionHeading } from "@/components/SectionHeading";
import { InstantSearch } from "@/components/InstantSearch";

export async function generateMetadata() {
  const t = await getTranslations("meta");
  return {
    title: t("searchTitle"),
    description: t("searchDesc"),
    robots: { index: false, follow: true },
    alternates: { canonical: "/search" },
  };
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const t = await getTranslations("searchPage");
  const sp = await searchParams;
  const q = (typeof sp.q === "string" ? sp.q : "").trim();

  const normalized = normalizeForSearch(q);
  const skel = skeleton(q);

  // Same ranked tiers as /api/search: own-title > full text > skeleton.
  async function searchSongs() {
    const include = { artist: { select: { slug: true, name: true } }, language: { select: { code: true, name: true } } } as const;
    const LIMIT = 60;
    const out: Awaited<ReturnType<typeof prisma.song.findMany<{ include: typeof include }>>> = [];
    const seen = new Set<string>();

    async function tier(where: object) {
      if (out.length >= LIMIT) return;
      const rows = await prisma.song.findMany({
        where: { AND: [where, { slug: { notIn: [...seen] } }] },
        take: LIMIT - out.length,
        include,
      });
      for (const r of rows) {
        seen.add(r.slug);
        out.push(r);
      }
    }

    await tier({
      OR: [
        { title: { contains: q } },
        { titleLatin: { contains: normalized, mode: "insensitive" } },
      ],
    });
    await tier({ searchText: { contains: normalized } });
    if (skel.length >= 3) await tier({ searchText: { contains: skel } });
    return out;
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
      <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>
      <div className="mt-6 max-w-xl">
        <InstantSearch autoFocus />
      </div>

      {q && (
        <p className="mt-6 text-sm text-muted">
          {t("queryCount", { q, total: songs.length + artists.length + albums.length })}
        </p>
      )}

      <div className="mt-8 grid max-w-4xl gap-12 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <SectionHeading title={t("songsTitle")} sub={t("songsSub")} />
          {songs.map((s) => (
            <SongRow key={s.slug} song={s} showLanguage />
          ))}
          {q && songs.length === 0 && (
            <p className="py-6 text-sm text-muted">
              {t("emptyMessage")}{" "}
              <Link
                href={`/contribute?title=${encodeURIComponent(q)}`}
                className="text-accent hover:underline"
              >
                {t("contributeHint", { q })}
              </Link>
            </p>
          )}
        </section>

        <div className="flex flex-col gap-10">
          {artists.length > 0 && (
            <section>
              <SectionHeading title={t("artistsTitle")} sub={t("artistsSub")} />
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
              <SectionHeading title={t("albumsTitle")} sub={t("albumsSub")} />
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
