"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { PER_PAGE } from "@/lib/adminList";

export type BulkResult = { ok?: true; changed?: number; skipped?: number; error?: string };

/** One page's worth at most; the UI only selects within the current page. */
const MAX_IDS = PER_PAGE[PER_PAGE.length - 1];

async function guard(ids: string[]) {
  await requireAdmin();
  const clean = [...new Set(ids.filter((id) => typeof id === "string" && id))];
  if (clean.length === 0 || clean.length > MAX_IDS) {
    const t = await getTranslations("admin.bulk");
    return { error: t("badSelection", { max: MAX_IDS }) } as const;
  }
  return { ids: clean } as const;
}

function done(changed: number, skipped = 0): BulkResult {
  revalidatePath("/", "layout");
  return { ok: true, changed, skipped };
}

export async function bulkSongs(ids: string[], action: string, value?: string): Promise<BulkResult> {
  const g = await guard(ids);
  if ("error" in g) return g;
  const t = await getTranslations("admin.bulk");
  const where = { id: { in: g.ids } };

  switch (action) {
    case "hideLyrics":
    case "showLyrics": {
      const r = await prisma.song.updateMany({ where, data: { lyricsVisible: action === "showLyrics" } });
      return done(r.count);
    }
    case "language": {
      const lang = value ? await prisma.language.findUnique({ where: { id: value } }) : null;
      if (!lang) return { error: t("pickLanguage") };
      const r = await prisma.song.updateMany({ where, data: { languageId: lang.id } });
      return done(r.count);
    }
    case "detachAlbum": {
      const r = await prisma.song.updateMany({ where, data: { albumId: null, trackNo: null } });
      return done(r.count);
    }
    case "moveToAlbum": {
      const album = value ? await prisma.album.findUnique({ where: { id: value } }) : null;
      if (!album) return { error: t("pickAlbum") };
      const songs = await prisma.song.findMany({
        where,
        select: { id: true, artistId: true, albumId: true },
        orderBy: [{ trackNo: { sort: "asc", nulls: "last" } }, { title: "asc" }],
      });
      if (songs.some((s) => s.artistId !== album.artistId)) return { error: t("albumOtherArtist") };
      const moving = songs.filter((s) => s.albumId !== album.id);
      // Append after the album's last track, keeping the songs' current order.
      const last = await prisma.song.aggregate({ where: { albumId: album.id }, _max: { trackNo: true } });
      const start = (last._max.trackNo ?? 0) + 1;
      await prisma.$transaction(
        moving.map((s, i) => prisma.song.update({ where: { id: s.id }, data: { albumId: album.id, trackNo: start + i } })),
      );
      return done(moving.length, songs.length - moving.length);
    }
    case "delete": {
      // Categories cascade; submissions keep their row with songId nulled.
      const r = await prisma.song.deleteMany({ where });
      return done(r.count);
    }
  }
  return { error: t("unknownAction") };
}

/** Albums the selected songs could move to: only when they share one singer. */
export async function albumChoices(songIds: string[]): Promise<{ albums?: { id: string; title: string; year: number | null }[]; error?: string }> {
  const g = await guard(songIds);
  if ("error" in g) return g;
  const artists = await prisma.song.findMany({ where: { id: { in: g.ids } }, distinct: ["artistId"], select: { artistId: true } });
  if (artists.length !== 1) {
    const t = await getTranslations("admin.bulk");
    return { error: t("oneArtistOnly") };
  }
  const albums = await prisma.album.findMany({
    where: { artistId: artists[0].artistId },
    orderBy: [{ year: { sort: "desc", nulls: "last" } }, { title: "asc" }],
    select: { id: true, title: true, year: true },
  });
  return { albums };
}

export async function bulkArtists(ids: string[], action: string): Promise<BulkResult> {
  const g = await guard(ids);
  if ("error" in g) return g;
  const where = { id: { in: g.ids } };

  switch (action) {
    case "singer":
    case "choir": {
      const r = await prisma.artist.updateMany({ where, data: { type: action === "choir" ? "CHOIR" : "SINGER" } });
      return done(r.count);
    }
    case "delete": {
      // Same rule as deleting one: an artist with songs stays. Their albums go with them.
      const empty = await prisma.artist.findMany({ where: { ...where, songs: { none: {} } }, select: { id: true } });
      const emptyIds = empty.map((a) => a.id);
      await prisma.$transaction([
        prisma.album.deleteMany({ where: { artistId: { in: emptyIds } } }),
        prisma.artist.deleteMany({ where: { id: { in: emptyIds } } }),
      ]);
      return done(emptyIds.length, g.ids.length - emptyIds.length);
    }
  }
  const t = await getTranslations("admin.bulk");
  return { error: t("unknownAction") };
}

export async function bulkAlbums(ids: string[], action: string, value?: string): Promise<BulkResult> {
  const g = await guard(ids);
  if ("error" in g) return g;
  const t = await getTranslations("admin.bulk");
  const where = { id: { in: g.ids } };

  switch (action) {
    case "year": {
      const year = value ? Number(value) : null;
      if (year !== null && !(Number.isInteger(year) && year >= 1900 && year <= 2100)) return { error: t("badYear") };
      const r = await prisma.album.updateMany({ where, data: { year } });
      return done(r.count);
    }
    case "delete": {
      // Songs stay, just without an album; submissions keep their row (albumId nulled by FK).
      const [, r] = await prisma.$transaction([
        prisma.song.updateMany({ where: { albumId: { in: g.ids } }, data: { albumId: null, trackNo: null } }),
        prisma.album.deleteMany({ where }),
      ]);
      return done(r.count);
    }
  }
  return { error: t("unknownAction") };
}
