"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify, uniqueSlug } from "@/lib/review";
import { makeRoomForTrack } from "@/lib/albums";
import { getTranslations } from "next-intl/server";
import type { CrudResult } from "@/lib/actions/crud";

export async function upsertAlbum(formData: FormData): Promise<CrudResult> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("albumTitle") ?? "").trim();
  const titleLatin = String(formData.get("albumTitleLatin") ?? "").trim() || null;
  const yearRaw = String(formData.get("year") ?? "").trim();
  const year = yearRaw ? Number(yearRaw) : null;
  const coverUrl = String(formData.get("coverUrl") ?? "").trim() || null;
  const artistId = String(formData.get("artistId") ?? "");

  const t = await getTranslations("admin.albums");
  if (!title || !artistId || (year !== null && !Number.isInteger(year))) {
    return { error: t("titleRequired") };
  }
  if (!(await prisma.artist.findUnique({ where: { id: artistId }, select: { id: true } }))) {
    return { error: t("titleRequired") };
  }

  const data = { title, titleLatin, year, coverUrl, artistId };

  if (id) {
    if (!(await prisma.album.findUnique({ where: { id }, select: { id: true } }))) {
      return { error: t("notFound") };
    }
    await prisma.album.update({ where: { id }, data });
    revalidatePath("/", "layout");
    return { ok: true, id };
  } else {
    const base = slugify(titleLatin || title);
    const slug = await uniqueSlug(base, (s) =>
      prisma.album.findUnique({ where: { slug: s } }).then(Boolean)
    );
    try {
      const created = await prisma.album.create({ data: { ...data, slug } });
      revalidatePath("/", "layout");
      return { ok: true, id: created.id };
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "P2002") {
        return { error: t("slugConflict") };
      }
      throw err;
    }
  }
}

export async function deleteAlbum(id: string): Promise<CrudResult> {
  await requireAdmin();
  const album = await prisma.album.findUnique({ where: { id }, select: { id: true } });
  if (!album) {
    const t = await getTranslations("admin.albums");
    return { error: t("notFound") };
  }
  // Submission.albumId is nulled by its FK (onDelete: SetNull)
  await prisma.$transaction([
    prisma.song.updateMany({ where: { albumId: id }, data: { albumId: null, trackNo: null } }),
    prisma.album.delete({ where: { id } }),
  ]);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function mergeAlbums(sourceId: string, targetId: string): Promise<CrudResult> {
  await requireAdmin();
  const t = await getTranslations("admin.albums");
  if (sourceId === targetId) return { error: t("mergeSame") };

  const [source, target] = await Promise.all([
    prisma.album.findUnique({ where: { id: sourceId }, select: { id: true, artistId: true } }),
    prisma.album.findUnique({ where: { id: targetId }, select: { id: true, artistId: true } }),
  ]);
  if (!source || !target) return { error: t("notFound") };
  if (source.artistId !== target.artistId) return { error: t("mergeArtistMismatch") };

  await prisma.$transaction([
    prisma.song.updateMany({ where: { albumId: sourceId }, data: { albumId: targetId } }),
    prisma.submission.updateMany({
      where: { albumId: sourceId, kind: "ALBUM_CORRECTION", status: "PENDING" },
      data: { albumId: targetId },
    }),
    prisma.album.delete({ where: { id: sourceId } }),
  ]);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function setTrackNo(songId: string, trackNo: number | null): Promise<CrudResult> {
  await requireAdmin();
  const t = await getTranslations("admin.albums");
  if (trackNo !== null && (!Number.isInteger(trackNo) || trackNo < 1)) {
    return { error: t("invalidTrackNo") };
  }
  const song = await prisma.song.findUnique({ where: { id: songId }, select: { albumId: true } });
  if (!song) return { error: t("songNotFound") };
  await prisma.$transaction(async (tx) => {
    if (song.albumId) await makeRoomForTrack(tx, song.albumId, songId, trackNo);
    await tx.song.update({ where: { id: songId }, data: { trackNo } });
  });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removeSongFromAlbum(songId: string): Promise<CrudResult> {
  await requireAdmin();
  if (!(await prisma.song.findUnique({ where: { id: songId }, select: { id: true } }))) {
    const t = await getTranslations("admin.albums");
    return { error: t("songNotFound") };
  }
  await prisma.song.update({ where: { id: songId }, data: { albumId: null, trackNo: null } });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function addSongToAlbum(
  songId: string,
  albumId: string,
  trackNo: number | null
): Promise<CrudResult> {
  await requireAdmin();
  const t = await getTranslations("admin.albums");
  if (trackNo !== null && (!Number.isInteger(trackNo) || trackNo < 1)) {
    return { error: t("invalidTrackNo") };
  }
  const [song, album] = await Promise.all([
    prisma.song.findUnique({ where: { id: songId }, select: { artistId: true } }),
    prisma.album.findUnique({ where: { id: albumId }, select: { artistId: true } }),
  ]);
  if (!song) return { error: t("songNotFound") };
  if (!album) return { error: t("notFound") };
  if (song.artistId !== album.artistId) return { error: t("addSongArtistMismatch") };

  await prisma.$transaction(async (tx) => {
    await makeRoomForTrack(tx, albumId, songId, trackNo);
    await tx.song.update({ where: { id: songId }, data: { albumId, trackNo } });
  });
  revalidatePath("/", "layout");
  return { ok: true };
}
