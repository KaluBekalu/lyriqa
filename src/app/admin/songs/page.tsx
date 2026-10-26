export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import type { Prisma } from "@/generated/prisma/client";
import { normalizeForSearch } from "@/lib/translit";
import { listParams } from "@/lib/adminList";
import { AdminList, AdminRow } from "@/components/admin/AdminList";

export const metadata = { title: "Admin · Songs" };

export default async function AdminSongsPage({
  searchParams,
}: PageProps<"/admin/songs">) {
  const { q, show } = listParams(await searchParams);
  const t = await getTranslations("admin.songs");

  // Same normalized text the public search uses, so "eyulign" finds እዩልኝ.
  const norm = normalizeForSearch(q);
  const where: Prisma.SongWhereInput | undefined = q
    ? {
        OR: [
          { title: { contains: q } },
          { titleLatin: { contains: q, mode: "insensitive" } },
          ...(norm ? [{ searchText: { contains: norm } }] : []),
        ],
      }
    : undefined;

  const [total, songs] = await Promise.all([
    prisma.song.count({ where }),
    prisma.song.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      take: show,
      include: {
        artist: { select: { name: true } },
        album: { select: { title: true } },
        language: { select: { name: true } },
      },
    }),
  ]);

  return (
    <AdminList
      heading={t("heading")}
      addHref="/admin/songs/new"
      addLabel={t("addNew")}
      searchPlaceholder={t("searchPlaceholder")}
      path="/admin/songs"
      q={q}
      show={show}
      total={total}
      shownCount={songs.length}
    >
      {songs.map((s) => (
        <AdminRow
          key={s.id}
          href={`/admin/songs/${s.id}`}
          meta={
            <>
              <span className="block text-ink/80">{s.artist.name}</span>
              {s.album && <span className="block">{s.album.title}</span>}
            </>
          }
        >
          <span className="font-serif text-[1.05rem]">{s.title}</span>
          {s.titleLatin && s.titleLatin !== s.title && (
            <span className="ml-2 text-xs text-muted">{s.titleLatin}</span>
          )}
          <span className="ml-2 inline-flex gap-1.5 align-middle">
            <span className="border border-ink/25 px-1.5 py-0.5 text-[0.6rem] leading-none text-muted">
              {s.language.name}
            </span>
            {!s.lyricsVisible && (
              <span className="border border-gold px-1.5 py-0.5 text-[0.6rem] leading-none text-gold">
                {t("lyricsHidden")}
              </span>
            )}
          </span>
        </AdminRow>
      ))}
    </AdminList>
  );
}
