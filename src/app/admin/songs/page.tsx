export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";
import { getTranslations } from "next-intl/server";

export const metadata = { title: "Admin · Songs" };

export default async function AdminSongsPage({
  searchParams,
}: PageProps<"/admin/songs">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const t = await getTranslations("admin.songs");

  const songs = await prisma.song.findMany({
    where: q
      ? {
          OR: [
            { title: { contains: q } },
            { titleLatin: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: { artist: { select: { name: true } } },
  });

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <h1 className="font-serif text-3xl font-bold">{t("heading")}</h1>
        <Link
          href="/admin/songs/new"
          className="btn btn-primary"
        >
          {t("addNew")}
        </Link>
      </div>

      <form className="mt-6 max-w-sm">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={t("searchPlaceholder")}
          className="w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none"
        />
      </form>

      <div className="mt-4 max-w-3xl">
        {songs.map((s) => (
          <Link
            key={s.id}
            href={`/admin/songs/${s.id}`}
            className="flex items-baseline justify-between gap-4 border-b border-rule py-2.5 hover:text-accent"
          >
            <span className="font-serif">
              {s.title}
              {!s.lyricsVisible && (
                <span className="ml-2 border border-ink/40 px-1.5 py-0.5 text-[0.65rem] text-muted">
                  {t("lyricsHidden")}
                </span>
              )}
            </span>
            <span className="shrink-0 text-xs text-muted">{s.artist.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
