export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import type { Prisma } from "@/generated/prisma/client";
import { coverColors } from "@/lib/cover";
import { normalizeForSearch } from "@/lib/translit";
import { listParams } from "@/lib/adminList";
import { AdminList, AdminRow } from "@/components/admin/AdminList";

export const metadata = { title: "Admin · Artists" };

export default async function AdminArtistsPage({
  searchParams,
}: PageProps<"/admin/artists">) {
  const { q, show } = listParams(await searchParams);
  const t = await getTranslations("admin.artists");

  // A Ge'ez query also matches the Latin name via transliteration (ታምራት → tamrat).
  const norm = normalizeForSearch(q);
  const where: Prisma.ArtistWhereInput | undefined = q
    ? {
        OR: [
          { name: { contains: q } },
          { nameLatin: { contains: q, mode: "insensitive" } },
          ...(norm ? [{ nameLatin: { contains: norm, mode: "insensitive" as const } }] : []),
          { slug: { contains: norm || q.toLowerCase() } },
        ],
      }
    : undefined;

  const [total, artists] = await Promise.all([
    prisma.artist.count({ where }),
    prisma.artist.findMany({
      where,
      orderBy: { nameLatin: "asc" },
      take: show,
      include: { _count: { select: { songs: true, albums: true } } },
    }),
  ]);

  return (
    <AdminList
      heading={t("heading")}
      addHref="/admin/artists/new"
      addLabel={t("addNew")}
      searchPlaceholder={t("searchPlaceholder")}
      path="/admin/artists"
      q={q}
      show={show}
      total={total}
      shownCount={artists.length}
    >
      {artists.map((a) => {
        const { bg, fg } = coverColors(a.slug);
        return (
          <AdminRow
            key={a.id}
            href={`/admin/artists/${a.id}`}
            meta={
              <>
                <span className="block text-ink/80">{a.type === "CHOIR" ? t("typeChoir") : t("typeSinger")}</span>
                <span className="block">
                  {t("songCount", { n: a._count.songs })} · {t("albumCount", { n: a._count.albums })}
                </span>
              </>
            }
          >
            <span className="flex items-center gap-3">
              <span
                aria-hidden
                className="flex h-8 w-8 shrink-0 items-center justify-center border-[1.5px] border-ink font-serif text-sm font-bold"
                style={{ background: bg, color: fg }}
              >
                {a.name.slice(0, 1)}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium">{a.name}</span>
                {a.nameLatin !== a.name && <span className="block truncate text-xs text-muted">{a.nameLatin}</span>}
              </span>
            </span>
          </AdminRow>
        );
      })}
    </AdminList>
  );
}
