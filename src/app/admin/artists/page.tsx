export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { getFormatter, getTranslations } from "next-intl/server";
import type { Prisma } from "@/generated/prisma/client";
import { coverColors } from "@/lib/cover";
import { normalizeForSearch } from "@/lib/translit";
import { listParams, pageCount, type ListSpec } from "@/lib/adminList";
import { AdminList, AdminRow, Cell } from "@/components/admin/AdminList";
import { BulkBar } from "@/components/admin/Bulk";
import { bulkArtists } from "@/lib/actions/bulk";

export const metadata = { title: "Admin · Artists" };

const SPEC: ListSpec = {
  sorts: ["name", "type", "songs", "albums", "added"],
  defaultSort: "name",
  defaultDir: "asc",
  filters: { type: ["singer", "choir"], songs: ["none", "some"] },
};

const ORDER: Record<string, (dir: Prisma.SortOrder) => Prisma.ArtistOrderByWithRelationInput> = {
  name: (dir) => ({ nameLatin: dir }),
  type: (dir) => ({ type: dir }),
  songs: (dir) => ({ songs: { _count: dir } }),
  albums: (dir) => ({ albums: { _count: dir } }),
  added: (dir) => ({ createdAt: dir }),
};

export default async function AdminArtistsPage({
  searchParams,
}: PageProps<"/admin/artists">) {
  const state = listParams(await searchParams, SPEC);
  const { q, filters: f } = state;
  const [t, tb, format] = await Promise.all([getTranslations("admin.artists"), getTranslations("admin.bulk"), getFormatter()]);

  // A Ge'ez query also matches the Latin name via transliteration (ታምራት → tamrat).
  const norm = normalizeForSearch(q);
  const and: Prisma.ArtistWhereInput[] = [];
  if (q)
    and.push({
      OR: [
        { name: { contains: q } },
        { nameLatin: { contains: q, mode: "insensitive" } },
        ...(norm ? [{ nameLatin: { contains: norm, mode: "insensitive" as const } }] : []),
        { slug: { contains: norm || q.toLowerCase() } },
      ],
    });
  if (f.type) and.push({ type: f.type === "choir" ? "CHOIR" : "SINGER" });
  if (f.songs === "none") and.push({ songs: { none: {} } });
  if (f.songs === "some") and.push({ songs: { some: {} } });
  const where: Prisma.ArtistWhereInput = { AND: and };

  const [grandTotal, total] = await Promise.all([prisma.artist.count(), prisma.artist.count({ where })]);
  const page = Math.min(state.page, pageCount(total, state.per));
  const artists = await prisma.artist.findMany({
    where,
    orderBy: [ORDER[state.sort](state.dir), { id: "asc" }],
    skip: (page - 1) * state.per,
    take: state.per,
    include: { _count: { select: { songs: true, albums: true } } },
  });

  return (
    <AdminList
      heading={t("heading")}
      addHref="/admin/artists/new"
      addLabel={t("addNew")}
      searchPlaceholder={t("searchPlaceholder")}
      path="/admin/artists"
      state={state}
      total={total}
      grandTotal={grandTotal}
      columns={[
        { label: t("colName"), sort: "name" },
        { label: t("colType"), sort: "type", hide: "sm" },
        { label: t("colSongs"), sort: "songs", firstDir: "desc", align: "right" },
        { label: t("colAlbums"), sort: "albums", firstDir: "desc", align: "right", hide: "sm" },
        { label: t("colAdded"), sort: "added", firstDir: "desc", align: "right", hide: "md" },
      ]}
      bulk={{
        ids: artists.map((a) => a.id),
        bar: (
          <BulkBar
            noun={{ one: tb("artist.one"), other: tb("artist.other") }}
            run={bulkArtists}
            actions={[
              { key: "singer", label: tb("artists.singer") },
              { key: "choir", label: tb("artists.choir") },
              { key: "delete", label: tb("artists.delete"), destructive: true },
            ]}
          />
        ),
      }}
      filters={[
        { key: "type", label: t("filterType"), options: [{ value: "singer", label: t("typeSinger") }, { value: "choir", label: t("typeChoir") }] },
        { key: "songs", label: t("filterSongs"), options: [{ value: "some", label: t("songsSome") }, { value: "none", label: t("songsNone") }] },
      ]}
    >
      {artists.map((a) => {
        const { bg, fg } = coverColors(a.slug);
        return (
          <AdminRow
            key={a.id}
            href={`/admin/artists/${a.id}`}
            select={{ id: a.id, label: tb("selectRow", { name: a.name }) }}
            label={
              <span className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden border-[1.5px] border-ink font-serif text-sm font-bold"
                  style={{ background: bg, color: fg }}
                >
                  {a.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.imageUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    a.name.slice(0, 1)
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-medium">{a.name}</span>
                  {a.nameLatin !== a.name && <span className="block truncate text-xs text-muted">{a.nameLatin}</span>}
                </span>
              </span>
            }
          >
            <Cell hide="sm">
              <span className={`border px-1.5 py-0.5 text-[0.65rem] ${a.type === "CHOIR" ? "border-accent/50 text-accent" : "border-ink/25 text-muted"}`}>
                {a.type === "CHOIR" ? t("typeChoir") : t("typeSinger")}
              </span>
            </Cell>
            <Cell align="right" className={a._count.songs === 0 ? "text-accent" : ""}>{a._count.songs}</Cell>
            <Cell align="right" hide="sm" className="text-muted">{a._count.albums}</Cell>
            <Cell align="right" hide="md" className="whitespace-nowrap text-xs text-muted">
              {format.dateTime(a.createdAt, { day: "numeric", month: "short", year: "numeric" })}
            </Cell>
          </AdminRow>
        );
      })}
    </AdminList>
  );
}
