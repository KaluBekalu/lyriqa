export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import type { Prisma } from "@/generated/prisma/client";
import { coverColors } from "@/lib/cover";
import { normalizeForSearch } from "@/lib/translit";
import { listParams } from "@/lib/adminList";
import { AdminList, AdminRow } from "@/components/admin/AdminList";

export const metadata = { title: "Admin · Albums" };

export default async function AdminAlbumsPage({
  searchParams,
}: PageProps<"/admin/albums">) {
  const { q, show } = listParams(await searchParams);
  const t = await getTranslations("admin.albums");

  const norm = normalizeForSearch(q);
  const where: Prisma.AlbumWhereInput | undefined = q
    ? {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { titleLatin: { contains: q, mode: "insensitive" } },
          ...(norm ? [{ titleLatin: { contains: norm, mode: "insensitive" as const } }] : []),
          { slug: { contains: norm || q.toLowerCase() } },
          // also find an album by its singer
          { artist: { name: { contains: q } } },
          { artist: { nameLatin: { contains: q, mode: "insensitive" } } },
        ],
      }
    : undefined;

  const [total, albums] = await Promise.all([
    prisma.album.count({ where }),
    prisma.album.findMany({
      where,
      orderBy: { title: "asc" },
      take: show,
      include: {
        artist: { select: { name: true } },
        _count: { select: { songs: true } },
      },
    }),
  ]);

  return (
    <AdminList
      heading={t("heading")}
      addHref="/admin/albums/new"
      addLabel={t("addNew")}
      searchPlaceholder={t("searchPlaceholder")}
      path="/admin/albums"
      q={q}
      show={show}
      total={total}
      shownCount={albums.length}
    >
      {albums.map((a) => {
        const { bg, fg } = coverColors(a.slug);
        return (
          <AdminRow
            key={a.id}
            href={`/admin/albums/${a.id}`}
            meta={
              <>
                <span className="block text-ink/80">{a.artist.name}</span>
                <span className="block">
                  {[a.year, t("songCount", { n: a._count.songs })].filter(Boolean).join(" · ")}
                </span>
              </>
            }
          >
            <span className="flex items-center gap-3">
              <span
                aria-hidden
                className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden border-[1.5px] border-ink font-serif text-sm font-bold"
                style={{ background: bg, color: fg }}
              >
                {a.title.slice(0, 1)}
                <span className="band-telet absolute inset-x-0 bottom-0" style={{ height: 3 }} />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-serif text-[1.05rem]">{a.title}</span>
                {a.titleLatin && a.titleLatin !== a.title && (
                  <span className="block truncate text-xs text-muted">{a.titleLatin}</span>
                )}
              </span>
            </span>
          </AdminRow>
        );
      })}
    </AdminList>
  );
}
