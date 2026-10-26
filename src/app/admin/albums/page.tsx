export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import type { Prisma } from "@/generated/prisma/client";
import { coverColors } from "@/lib/cover";
import { normalizeForSearch } from "@/lib/translit";
import { listParams, pageCount, type ListSpec } from "@/lib/adminList";
import { AdminList, AdminRow, Cell } from "@/components/admin/AdminList";
import { BulkBar } from "@/components/admin/Bulk";
import { bulkAlbums } from "@/lib/actions/bulk";

export const metadata = { title: "Admin · Albums" };

const SPEC: ListSpec = {
  sorts: ["title", "artist", "year", "songs"],
  defaultSort: "title",
  defaultDir: "asc",
  filters: { cover: ["yes", "no"], year: ["none"], songs: ["none"] },
};

const ORDER: Record<string, (dir: Prisma.SortOrder) => Prisma.AlbumOrderByWithRelationInput> = {
  title: (dir) => ({ title: dir }),
  artist: (dir) => ({ artist: { nameLatin: dir } }),
  year: (dir) => ({ year: { sort: dir, nulls: "last" } }),
  songs: (dir) => ({ songs: { _count: dir } }),
};

export default async function AdminAlbumsPage({
  searchParams,
}: PageProps<"/admin/albums">) {
  const state = listParams(await searchParams, SPEC);
  const { q, filters: f } = state;
  const [t, tb] = await Promise.all([getTranslations("admin.albums"), getTranslations("admin.bulk")]);

  const norm = normalizeForSearch(q);
  const and: Prisma.AlbumWhereInput[] = [];
  if (q)
    and.push({
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { titleLatin: { contains: q, mode: "insensitive" } },
        ...(norm ? [{ titleLatin: { contains: norm, mode: "insensitive" as const } }] : []),
        { slug: { contains: norm || q.toLowerCase() } },
        // also find an album by its singer
        { artist: { name: { contains: q } } },
        { artist: { nameLatin: { contains: q, mode: "insensitive" } } },
      ],
    });
  if (f.cover === "yes") and.push({ coverUrl: { not: null } }, { NOT: { coverUrl: "" } });
  if (f.cover === "no") and.push({ OR: [{ coverUrl: null }, { coverUrl: "" }] });
  if (f.year === "none") and.push({ year: null });
  if (f.songs === "none") and.push({ songs: { none: {} } });
  const where: Prisma.AlbumWhereInput = { AND: and };

  const [grandTotal, total] = await Promise.all([prisma.album.count(), prisma.album.count({ where })]);
  const page = Math.min(state.page, pageCount(total, state.per));
  const albums = await prisma.album.findMany({
    where,
    orderBy: [ORDER[state.sort](state.dir), { id: "asc" }],
    skip: (page - 1) * state.per,
    take: state.per,
    include: {
      artist: { select: { name: true } },
      _count: { select: { songs: true } },
    },
  });

  return (
    <AdminList
      heading={t("heading")}
      addHref="/admin/albums/new"
      addLabel={t("addNew")}
      searchPlaceholder={t("searchPlaceholder")}
      path="/admin/albums"
      state={state}
      total={total}
      grandTotal={grandTotal}
      columns={[
        { label: t("colTitle"), sort: "title" },
        { label: t("colArtist"), sort: "artist", hide: "sm" },
        { label: t("colYear"), sort: "year", firstDir: "desc", align: "right", hide: "sm" },
        { label: t("colSongs"), sort: "songs", firstDir: "desc", align: "right" },
      ]}
      bulk={{
        ids: albums.map((a) => a.id),
        bar: (
          <BulkBar
            noun={{ one: tb("album.one"), other: tb("album.other") }}
            run={bulkAlbums}
            actions={[
              { key: "year", label: tb("albums.year"), input: { kind: "year", placeholder: tb("albums.yearPick") } },
              { key: "delete", label: tb("albums.delete"), destructive: true },
            ]}
          />
        ),
      }}
      filters={[
        { key: "cover", label: t("filterCover"), options: [{ value: "yes", label: t("coverYes") }, { value: "no", label: t("coverNo") }] },
        { key: "year", label: t("filterYear"), options: [{ value: "none", label: t("yearNone") }] },
        { key: "songs", label: t("filterSongs"), options: [{ value: "none", label: t("songsNone") }] },
      ]}
    >
      {albums.map((a) => {
        const { bg, fg } = coverColors(a.slug);
        return (
          <AdminRow
            key={a.id}
            href={`/admin/albums/${a.id}`}
            select={{ id: a.id, label: tb("selectRow", { name: a.title }) }}
            label={
              <span className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden border-[1.5px] border-ink font-serif text-sm font-bold"
                  style={{ background: bg, color: fg }}
                >
                  {a.coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.coverUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <>
                      {a.title.slice(0, 1)}
                      <span className="band-telet absolute inset-x-0 bottom-0" style={{ height: 3 }} />
                    </>
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-serif text-[1.02rem]">{a.title}</span>
                  {a.titleLatin && a.titleLatin !== a.title && (
                    <span className="block truncate text-xs text-muted">{a.titleLatin}</span>
                  )}
                  <span className="block truncate text-xs text-muted sm:hidden">{a.artist.name}</span>
                </span>
              </span>
            }
          >
            <Cell hide="sm" className="text-ink/80">{a.artist.name}</Cell>
            <Cell align="right" hide="sm" className="text-muted">{a.year ?? "—"}</Cell>
            <Cell align="right" className={a._count.songs === 0 ? "text-accent" : ""}>{a._count.songs}</Cell>
          </AdminRow>
        );
      })}
    </AdminList>
  );
}
