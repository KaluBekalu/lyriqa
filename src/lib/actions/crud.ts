"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { buildSearchText } from "@/lib/translit";
import { slugify, uniqueSlug } from "@/lib/review";
import { stripSectionHeaders } from "@/lib/lyrics";
import { makeRoomForTrack } from "@/lib/albums";
import { getTranslations } from "next-intl/server";
import type { ArtistType } from "@/generated/prisma/enums";

export type CrudResult = { ok?: boolean; error?: string; id?: string };

export async function upsertSong(formData: FormData): Promise<CrudResult> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const titleLatin = String(formData.get("titleLatin") ?? "").trim() || null;
  const body = String(formData.get("body") ?? "").trim();
  const languageId = String(formData.get("languageId") ?? "").trim();
  const youtubeUrl = String(formData.get("youtubeUrl") ?? "").trim() || null;
  const artistId = String(formData.get("artistId") ?? "");
  const albumId = String(formData.get("albumId") ?? "") || null;
  const trackNoRaw = String(formData.get("trackNo") ?? "").trim();
  const trackNo = trackNoRaw ? Number(trackNoRaw) : null;
  const lyricsVisible = formData.get("lyricsVisible") === "on";

  if (!title || !body || !artistId) {
    const t = await getTranslations("admin.forms");
    return { error: t("songRequired") };
  }
  if (!languageId || !(await prisma.language.findUnique({ where: { id: languageId } }))) {
    const t = await getTranslations("admin.forms");
    return { error: t("songLanguageRequired") };
  }

  const artist = await prisma.artist.findUnique({ where: { id: artistId } });
  if (!artist) {
    const t = await getTranslations("admin.forms");
    return { error: t("artistNotFound") };
  }

  if (trackNo !== null && (!Number.isInteger(trackNo) || trackNo < 1)) {
    const t = await getTranslations("admin.albums");
    return { error: t("invalidTrackNo") };
  }
  if (albumId) {
    const album = await prisma.album.findUnique({ where: { id: albumId }, select: { artistId: true } });
    if (!album || album.artistId !== artistId) {
      const t = await getTranslations("admin.albums");
      return { error: t("addSongArtistMismatch") };
    }
  }

  const searchText = buildSearchText(title, titleLatin, artist.name, artist.nameLatin, stripSectionHeaders(body));
  const data = { title, titleLatin, body, languageId, youtubeUrl, artistId, albumId, trackNo, lyricsVisible, searchText };

  if (id) {
    await prisma.$transaction(async (tx) => {
      if (albumId) await makeRoomForTrack(tx, albumId, id, trackNo);
      await tx.song.update({ where: { id }, data });
    });
  } else {
    const base = slugify(titleLatin ?? title);
    const slug = await uniqueSlug(base, (s) =>
      prisma.song.findUnique({ where: { slug: s } }).then(Boolean)
    );
    try {
      await prisma.$transaction(async (tx) => {
        if (albumId) await makeRoomForTrack(tx, albumId, null, trackNo);
        await tx.song.create({ data: { ...data, slug } });
      });
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "P2002") {
        const t = await getTranslations("admin.forms");
        return { error: t("songRequired") };
      }
      throw err;
    }
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteSong(id: string): Promise<CrudResult> {
  await requireAdmin();
  await prisma.song.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function upsertArtist(formData: FormData): Promise<CrudResult> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const nameLatin = String(formData.get("nameLatin") ?? "").trim();
  const type = String(formData.get("type") ?? "SINGER") as ArtistType;
  const bio = String(formData.get("bio") ?? "").trim() || null;

  if (!name || !nameLatin) {
    const t = await getTranslations("admin.forms");
    return { error: t("nameRequired") };
  }

  if (id) {
    await prisma.artist.update({ where: { id }, data: { name, nameLatin, type, bio } });
  } else {
    const base = slugify(nameLatin);
    const slug = await uniqueSlug(base, (s) =>
      prisma.artist.findUnique({ where: { slug: s } }).then(Boolean)
    );
    try {
      await prisma.artist.create({ data: { slug, name, nameLatin, type, bio } });
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "P2002") {
        const t = await getTranslations("admin.forms");
        return { error: t("nameRequired") };
      }
      throw err;
    }
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteArtist(id: string): Promise<CrudResult> {
  await requireAdmin();
  const count = await prisma.song.count({ where: { artistId: id } });
  if (count > 0) {
    const t = await getTranslations("admin.forms");
    return { error: t("artistHasSongs", { count }) };
  }
  await prisma.album.deleteMany({ where: { artistId: id } });
  await prisma.artist.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function upsertCategory(formData: FormData): Promise<CrudResult> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const nameLatin = String(formData.get("nameLatin") ?? "").trim();
  if (!name || !nameLatin) {
    const t = await getTranslations("admin.forms");
    return { error: t("categoryNameRequired") };
  }

  if (id) {
    await prisma.category.update({ where: { id }, data: { name, nameLatin } });
  } else {
    const groupId = String(formData.get("groupId") ?? "");
    if (!groupId) return { error: "ቡድን ያስፈልጋል።" };
    const base = slugify(nameLatin);
    const slug = await uniqueSlug(base, (s) =>
      prisma.category.findUnique({ where: { slug: s } }).then(Boolean)
    );
    try {
      await prisma.category.create({ data: { slug, name, nameLatin, groupId, createdById: admin.id } });
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "P2002") {
        const t = await getTranslations("admin.forms");
        return { error: t("categoryNameRequired") };
      }
      throw err;
    }
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteCategory(id: string): Promise<CrudResult> {
  await requireAdmin();
  // join rows cascade; songs themselves are untouched
  await prisma.category.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function upsertCategoryGroup(formData: FormData): Promise<CrudResult> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const nameLatin = String(formData.get("nameLatin") ?? "").trim();
  const singleChoice = formData.get("singleChoice") === "on";
  if (!name || !nameLatin) return { error: "ስም (ግዕዝ) እና Latin ስም ያስፈልጋሉ።" };

  if (id) {
    await prisma.categoryGroup.update({
      where: { id },
      data: { name, nameLatin, singleChoice },
    });
  } else {
    const base = slugify(nameLatin);
    const slug = await uniqueSlug(base, (s) =>
      prisma.categoryGroup.findUnique({ where: { slug: s } }).then(Boolean)
    );
    try {
      await prisma.categoryGroup.create({
        data: { slug, name, nameLatin, singleChoice, createdById: admin.id },
      });
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "P2002") {
        return { error: "ስም (ግዕዝ) እና Latin ስም ያስፈልጋሉ።" };
      }
      throw err;
    }
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteCategoryGroup(id: string): Promise<CrudResult> {
  await requireAdmin();
  const count = await prisma.category.count({ where: { groupId: id } });
  if (count > 0) {
    return { error: `ቡድኑ ${count} ምድቦች አሉት — መጀመሪያ ምድቦቹን ይሰርዙ።` };
  }
  await prisma.categoryGroup.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function addSongToCategory(
  songId: string,
  categoryId: string
): Promise<CrudResult> {
  await requireAdmin();
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    include: { group: true },
  });
  if (!category) return { error: "ምድቡ አልተገኘም።" };

  const existing = await prisma.songCategory.findUnique({
    where: { songId_categoryId: { songId, categoryId } },
  });
  if (existing) return { ok: true }; // idempotent

  if (category.group.singleChoice) {
    // move: a song holds one category per single-choice group — atomically
    await prisma.$transaction([
      prisma.songCategory.deleteMany({
        where: { songId, category: { groupId: category.groupId } },
      }),
      prisma.songCategory.create({ data: { songId, categoryId } }),
    ]);
  } else {
    await prisma.songCategory.create({ data: { songId, categoryId } });
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removeSongFromCategory(
  songId: string,
  categoryId: string
): Promise<CrudResult> {
  await requireAdmin();
  await prisma.songCategory.deleteMany({ where: { songId, categoryId } });
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Case-insensitive check that no other language already uses this name or Latin name. */
async function languageNameTaken(name: string, nameLatin: string, excludeId?: string) {
  const clash = await prisma.language.findFirst({
    where: {
      ...(excludeId ? { id: { not: excludeId } } : {}),
      OR: [
        { name: { equals: name, mode: "insensitive" } },
        { nameLatin: { equals: nameLatin, mode: "insensitive" } },
      ],
    },
    select: { id: true },
  });
  return Boolean(clash);
}

export async function upsertLanguage(formData: FormData): Promise<CrudResult> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const nameLatin = String(formData.get("nameLatin") ?? "").trim();
  const approved = formData.get("approved") === "on";
  const ethiopic = formData.get("ethiopic") === "on";

  if (!name || !nameLatin) {
    const t = await getTranslations("admin.languages");
    return { error: t("nameRequired") };
  }

  if (id) {
    // Update: code is immutable; builtin approved cannot be turned off
    const existing = await prisma.language.findUnique({ where: { id } });
    if (!existing) {
      const t = await getTranslations("admin.languages");
      return { error: t("notFound") };
    }
    const approvedFinal = existing.builtin ? true : approved;
    if (await languageNameTaken(name, nameLatin, id)) {
      const t = await getTranslations("admin.languages");
      return { error: t("duplicateName") };
    }
    await prisma.language.update({
      where: { id },
      data: { name, nameLatin, approved: approvedFinal, ethiopic },
    });
  } else {
    // Create: generate code from nameLatin
    if (await languageNameTaken(name, nameLatin)) {
      const t = await getTranslations("admin.languages");
      return { error: t("duplicateName") };
    }
    const base = slugify(nameLatin);
    const code = await uniqueSlug(base, (s) =>
      prisma.language.findUnique({ where: { code: s } }).then(Boolean)
    );
    await prisma.language.create({
      data: { code, name, nameLatin, approved, ethiopic, builtin: false },
    });
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteLanguage(id: string): Promise<CrudResult> {
  await requireAdmin();
  const lang = await prisma.language.findUnique({
    where: { id },
    include: { _count: { select: { songs: true } } },
  });
  if (!lang) {
    const t = await getTranslations("admin.languages");
    return { error: t("notFound") };
  }
  if (lang.builtin) {
    const t = await getTranslations("admin.languages");
    return { error: t("builtinDelete") };
  }
  if (lang._count.songs > 0) {
    const t = await getTranslations("admin.languages");
    return { error: t("hasSongs", { count: lang._count.songs }) };
  }
  await prisma.language.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: true };
}
