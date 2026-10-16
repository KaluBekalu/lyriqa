"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { buildSearchText } from "@/lib/translit";
import { slugify } from "@/lib/review";
import { getTranslations } from "next-intl/server";
import type { Language, ArtistType } from "@/generated/prisma/enums";

export type CrudResult = { ok?: boolean; error?: string };

export async function upsertSong(formData: FormData): Promise<CrudResult> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const titleLatin = String(formData.get("titleLatin") ?? "").trim() || null;
  const body = String(formData.get("body") ?? "").trim();
  const language = String(formData.get("language") ?? "AM") as Language;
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

  const artist = await prisma.artist.findUnique({ where: { id: artistId } });
  if (!artist) {
    const t = await getTranslations("admin.forms");
    return { error: t("artistNotFound") };
  }

  const searchText = buildSearchText(title, titleLatin, artist.name, artist.nameLatin, body);
  const data = { title, titleLatin, body, language, youtubeUrl, artistId, albumId, trackNo, lyricsVisible, searchText };

  const categoryIds = formData.getAll("categoryIds").map(String).filter(Boolean);

  let songId = id;
  if (id) {
    await prisma.song.update({ where: { id }, data });
  } else {
    let slug = slugify(titleLatin ?? title);
    while (await prisma.song.findUnique({ where: { slug } })) slug = `${slug}-2`;
    const created = await prisma.song.create({ data: { ...data, slug } });
    songId = created.id;
  }

  await prisma.$transaction([
    prisma.songCategory.deleteMany({ where: { songId } }),
    prisma.songCategory.createMany({
      data: categoryIds.map((categoryId) => ({ songId, categoryId })),
      skipDuplicates: true,
    }),
  ]);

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
    let slug = slugify(nameLatin);
    while (await prisma.artist.findUnique({ where: { slug } })) slug = `${slug}-2`;
    await prisma.artist.create({ data: { slug, name, nameLatin, type, bio } });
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
  await requireAdmin();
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
    let slug = slugify(nameLatin);
    while (await prisma.category.findUnique({ where: { slug } })) slug = `${slug}-2`;
    await prisma.category.create({ data: { slug, name, nameLatin } });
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
