export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { getFormatter, getTranslations } from "next-intl/server";
import type { Prisma } from "@/generated/prisma/client";
import { normalizeForSearch } from "@/lib/translit";
import { listParams, pageCount, type ListSpec } from "@/lib/adminList";
import { AdminList, AdminRow, Cell } from "@/components/admin/AdminList";
import { BulkBar } from "@/components/admin/Bulk";
import { albumChoices, bulkSongs } from "@/lib/actions/bulk";

export const metadata = { title: "Admin · Songs" };

const SPEC: ListSpec = {
  sorts: ["title", "artist", "album", "language", "updated"],
  defaultSort: "updated",
  defaultDir: "desc",
  filters: {
    lang: null,
    lyrics: ["hidden", "shown"],
    video: ["yes", "no"],
    album: ["any", "none"],
  },
};

const ORDER: Record<string, (dir: Prisma.SortOrder) => Prisma.SongOrderByWithRelationInput> = {
  title: (dir) => ({ title: dir }),
  artist: (dir) => ({ artist: { nameLatin: dir } }),
  album: (dir) => ({ album: { title: dir } }),
  language: (dir) => ({ language: { name: dir } }),
  updated: (dir) => ({ updatedAt: dir }),
};

export default async function AdminSongsPage({
  searchParams,
}: PageProps<"/admin/songs">) {
  const state = listParams(await searchParams, SPEC);
  const { q, filters: f } = state;
  const [t, tb, format] = await Promise.all([getTranslations("admin.songs"), getTranslations("admin.bulk"), getFormatter()]);

  // Same normalized text the public search uses, so "eyulign" finds እዩልኝ.
  const norm = normalizeForSearch(q);
  const and: Prisma.SongWhereInput[] = [];
  if (q)
    and.push({
      OR: [
        { title: { contains: q } },
        { titleLatin: { contains: q, mode: "insensitive" } },
        ...(norm ? [{ searchText: { contains: norm } }] : []),
      ],
    });
  if (f.lang) and.push({ language: { code: f.lang } });
  if (f.lyrics) and.push({ lyricsVisible: f.lyrics === "shown" });
  if (f.video === "yes") and.push({ youtubeUrl: { not: null } }, { NOT: { youtubeUrl: "" } });
  if (f.video === "no") and.push({ OR: [{ youtubeUrl: null }, { youtubeUrl: "" }] });
  if (f.album) and.push({ albumId: f.album === "any" ? { not: null } : null });
  const where: Prisma.SongWhereInput = { AND: and };

  const [grandTotal, total, languages, allLanguages] = await Promise.all([
    prisma.song.count(),
    prisma.song.count({ where }),
    prisma.language.findMany({
      where: { songs: { some: {} } },
      orderBy: { songs: { _count: "desc" } },
      select: { code: true, name: true },
    }),
    prisma.language.findMany({ where: { approved: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const page = Math.min(state.page, pageCount(total, state.per));
  const songs = await prisma.song.findMany({
    where,
    orderBy: [ORDER[state.sort](state.dir), { id: "asc" }],
    skip: (page - 1) * state.per,
    take: state.per,
    include: {
      artist: { select: { name: true } },
      album: { select: { title: true } },
      language: { select: { name: true } },
    },
  });

  return (
    <AdminList
      heading={t("heading")}
      addHref="/admin/songs/new"
      addLabel={t("addNew")}
      searchPlaceholder={t("searchPlaceholder")}
      path="/admin/songs"
      state={state}
      total={total}
      grandTotal={grandTotal}
      columns={[
        { label: t("colTitle"), sort: "title" },
        { label: t("colArtist"), sort: "artist", hide: "sm" },
        { label: t("colAlbum"), sort: "album", hide: "md" },
        { label: t("colLanguage"), sort: "language", hide: "md" },
        { label: t("colUpdated"), sort: "updated", firstDir: "desc", align: "right", hide: "sm" },
      ]}
      bulk={{
        ids: songs.map((s) => s.id),
        bar: (
          <BulkBar
            noun={{ one: tb("song.one"), other: tb("song.other") }}
            run={bulkSongs}
            loadAlbums={albumChoices}
            actions={[
              { key: "hideLyrics", label: tb("songs.hideLyrics") },
              { key: "showLyrics", label: tb("songs.showLyrics") },
              {
                key: "language",
                label: tb("songs.language"),
                input: { kind: "select", placeholder: tb("songs.languagePick"), options: allLanguages.map((l) => ({ value: l.id, label: l.name })) },
              },
              { key: "moveToAlbum", label: tb("songs.moveToAlbum"), input: { kind: "albums", placeholder: tb("songs.albumPick") } },
              { key: "detachAlbum", label: tb("songs.detachAlbum") },
              { key: "delete", label: tb("songs.delete"), destructive: true },
            ]}
          />
        ),
      }}
      filters={[
        { key: "lang", label: t("filterLanguage"), options: languages.map((l) => ({ value: l.code, label: l.name })) },
        { key: "lyrics", label: t("filterLyrics"), options: [{ value: "shown", label: t("lyricsShown") }, { value: "hidden", label: t("lyricsHidden") }] },
        { key: "video", label: t("filterVideo"), options: [{ value: "yes", label: t("videoYes") }, { value: "no", label: t("videoNo") }] },
        { key: "album", label: t("filterAlbum"), options: [{ value: "any", label: t("albumAny") }, { value: "none", label: t("albumNone") }] },
      ]}
    >
      {songs.map((s) => (
        <AdminRow
          key={s.id}
          href={`/admin/songs/${s.id}`}
          select={{ id: s.id, label: tb("selectRow", { name: s.title }) }}
          label={
            <>
              <span className="font-serif text-[1.02rem]">{s.title}</span>
              {s.youtubeUrl && (
                <span title={t("hasVideo")} aria-label={t("hasVideo")} className="ml-1.5 text-[0.65rem] text-accent">
                  ▶
                </span>
              )}
              {!s.lyricsVisible && (
                <span className="ml-2 border border-gold px-1.5 py-0.5 align-middle text-[0.6rem] leading-none text-gold">
                  {t("lyricsHidden")}
                </span>
              )}
              {s.titleLatin && s.titleLatin !== s.title && (
                <span className="block text-xs text-muted">{s.titleLatin}</span>
              )}
              {/* On a phone the singer column is hidden, so show it under the title. */}
              <span className="block text-xs text-muted sm:hidden">{s.artist.name}</span>
            </>
          }
        >
          <Cell hide="sm" className="text-ink/80">{s.artist.name}</Cell>
          <Cell hide="md" className="text-muted">
            {s.album ? (
              <>
                {s.album.title}
                {s.trackNo != null && <span className="ml-1 text-xs tabular-nums">{t("track", { n: s.trackNo })}</span>}
              </>
            ) : (
              "—"
            )}
          </Cell>
          <Cell hide="md" className="text-xs text-muted">{s.language.name}</Cell>
          <Cell hide="sm" align="right" className="whitespace-nowrap text-xs text-muted">
            {format.dateTime(s.updatedAt, { day: "numeric", month: "short", year: "numeric" })}
          </Cell>
        </AdminRow>
      ))}
    </AdminList>
  );
}
