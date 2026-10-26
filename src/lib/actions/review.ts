"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth";
import { findOrCreateAlbum } from "@/lib/albums";
import {
  buildNewSongData,
  buildNewAlbumData,
  tracksToCreate,
  mergeCorrection,
  mergeAlbumCorrection,
  uniqueSlug,
  slugify,
  type NewSongPayload,
  type NewAlbumPayload,
  type ArtistRefPayload,
  type CorrectionPayload,
  type AlbumCorrectionPayload,
} from "@/lib/review";

export type CrudResult = { ok?: true; error?: string };

/**
 * Resolve a language from submission form data. Returns the languageId to use.
 *
 * When payload.language === "__new__":
 *   - languageAction === "create": create a new Language row (approved=true) using
 *     languageNameLatin (required) + optional languageName override.
 *   - languageAction === "map": use the supplied languageId directly.
 *
 * When payload.language is a plain code: lowercase it and look up the DB.
 * Unknown code → error.
 */
type Db = Prisma.TransactionClient | typeof prisma;

async function resolveLanguageId(
  payloadLanguage: string,
  formData: FormData,
  db: Db = prisma,
): Promise<{ id: string } | { error: string }> {
  const t = await getTranslations("admin.languages");
  const code = payloadLanguage.toLowerCase();

  if (code === "__new__") {
    const languageAction = formData.get("languageAction") as string | null;

    if (languageAction === "map") {
      const languageId = formData.get("languageId") as string | null;
      if (!languageId?.trim()) {
        return { error: t("selectRequired") };
      }
      // Validate the languageId exists
      const existing = await db.language.findUnique({
        where: { id: languageId.trim() },
      });
      if (!existing) {
        return { error: t("unknownCode") };
      }
      // Mapping a submission onto a pending language is an explicit admin approval of it
      if (!existing.approved) {
        await db.language.update({
          where: { id: existing.id },
          data: { approved: true },
        });
      }
      return { id: existing.id };
    }

    if (languageAction === "create") {
      const nameLatin = (
        formData.get("languageNameLatin") as string | null
      )?.trim();
      if (!nameLatin) {
        return { error: t("latinRequired") };
      }
      const nameOverride = (
        formData.get("languageName") as string | null
      )?.trim();
      const nameFromPayload = (
        formData.get("_payloadLanguageName") as string | null
      )?.trim();
      const name = nameOverride || nameFromPayload || nameLatin;

      const codeSlug = await uniqueSlug(slugify(nameLatin), async (c) =>
        Boolean(await db.language.findUnique({ where: { code: c } })),
      );

      try {
        const lang = await db.language.create({
          data: {
            code: codeSlug,
            name,
            nameLatin,
            approved: true,
            builtin: false,
          },
        });
        return { id: lang.id };
      } catch (e: unknown) {
        const err = e as { code?: string };
        if (err.code === "P2002") {
          return { error: t("duplicateName") };
        }
        throw e;
      }
    }

    return { error: t("choiceRequired") };
  }

  // Plain code — lowercase lookup
  const lang = await db.language.findUnique({ where: { code } });
  if (!lang) {
    return { error: t("unknownCode") };
  }
  return { id: lang.id };
}

/** The submission's artist: by slug (picked in the form, or derived from the
 * name), else created with the singer/choir type the contributor chose. */
async function resolveArtist(
  tx: Prisma.TransactionClient,
  slug: string,
  p: ArtistRefPayload,
) {
  const found = await tx.artist.findUnique({ where: { slug } });
  if (found) return found;
  return tx.artist.create({
    data: {
      slug,
      name: p.artistName.trim(),
      nameLatin: slug.replace(/-/g, " "),
      type: p.artistType === "CHOIR" ? "CHOIR" : "SINGER",
    },
  });
}

/** Thrown inside a transaction to roll it back and surface a user-facing error. */
class LanguageResolveError extends Error {}

export async function approveSubmission(
  submissionId: string,
  formData?: FormData,
): Promise<CrudResult> {
  await requireAdmin();
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: { song: { include: { artist: true, language: true } } },
  });
  if (!submission || submission.status !== "PENDING") {
    return { error: "Submission not found or already reviewed." };
  }

  if (submission.kind === "NEW_SONG") {
    const p = submission.payload as unknown as NewSongPayload;
    const d = buildNewSongData(p);

    const fd = formData ?? new FormData();
    try {
      await prisma.$transaction(async (tx) => {
        // Resolve (and possibly create) the language inside the transaction so a
        // failed approval does not leave an orphan Language row behind.
        const langResult = await resolveLanguageId(p.language ?? "am", fd, tx);
        if ("error" in langResult)
          throw new LanguageResolveError(langResult.error);
        const languageId = langResult.id;

        const artist = await resolveArtist(tx, d.artistSlug, p);

        let albumId: string | null = null;
        if (d.albumSlug && p.albumTitle) {
          const album = await findOrCreateAlbum(tx, {
            title: p.albumTitle.trim(),
            artistId: artist.id,
          });
          albumId = album.id;
        }

        const slug = await uniqueSlug(d.songSlug, async (s) =>
          Boolean(await tx.song.findUnique({ where: { slug: s } })),
        );

        await tx.song.create({
          data: {
            slug,
            ...d.song,
            searchText: d.searchText,
            languageId,
            artistId: artist.id,
            albumId,
          },
        });

        await tx.submission.update({
          where: { id: submission.id },
          data: { status: "APPROVED", reviewedAt: new Date() },
        });
      });
    } catch (e) {
      if (e instanceof LanguageResolveError) return { error: e.message };
      throw e;
    }
  } else if (submission.kind === "NEW_ALBUM") {
    const p = submission.payload as unknown as NewAlbumPayload;
    const d = buildNewAlbumData(p);
    const fd = formData ?? new FormData();
    try {
      await prisma.$transaction(async (tx) => {
        const langResult = await resolveLanguageId(p.language ?? "am", fd, tx);
        if ("error" in langResult)
          throw new LanguageResolveError(langResult.error);
        const languageId = langResult.id;

        const artist = await resolveArtist(tx, d.artistSlug, p);

        const album = await findOrCreateAlbum(tx, {
          title: p.albumTitle.trim(),
          titleLatin: p.albumTitleLatin?.trim() || null,
          artistId: artist.id,
          year: p.year ?? null,
        });

        let tracks = d.tracks;
        if (!album.created) {
          const existing = await tx.song.findMany({
            where: { albumId: album.id },
            select: { title: true },
          });
          tracks = tracksToCreate(
            existing.map((s) => s.title),
            d.tracks.map((t) => ({ ...t, title: t.song.title })),
          );
        }

        for (const tr of tracks) {
          const slug = await uniqueSlug(tr.songSlug, async (s) =>
            Boolean(await tx.song.findUnique({ where: { slug: s } })),
          );
          await tx.song.create({
            data: {
              slug,
              ...tr.song,
              searchText: tr.searchText,
              languageId,
              artistId: artist.id,
              albumId: album.id,
              lyricsVisible: true,
            },
          });
        }

        await tx.submission.update({
          where: { id: submission.id },
          data: { status: "APPROVED", reviewedAt: new Date() },
        });
      }, { timeout: 30_000, maxWait: 10_000 });
    } catch (e) {
      if (e instanceof LanguageResolveError) return { error: e.message };
      throw e;
    }
  } else if (submission.kind === "ALBUM_CORRECTION") {
    const album = submission.albumId
      ? await prisma.album.findUnique({ where: { id: submission.albumId } })
      : null;
    if (!album) return { error: "Original album no longer exists." };
    const p = submission.payload as unknown as AlbumCorrectionPayload;
    const merged = mergeAlbumCorrection(album, p);
    await prisma.$transaction([
      prisma.album.update({ where: { id: album.id }, data: merged }),
      prisma.submission.update({
        where: { id: submission.id },
        data: { status: "APPROVED", reviewedAt: new Date() },
      }),
    ]);
  } else {
    // CORRECTION
    if (!submission.song) return { error: "Original song no longer exists." };
    const p = submission.payload as unknown as CorrectionPayload;
    const merged = mergeCorrection(
      {
        title: submission.song.title,
        body: submission.song.body,
        youtubeUrl: submission.song.youtubeUrl,
        artistName: submission.song.artist.name,
        languageCode: submission.song.language.code,
      },
      p,
    );

    // If the correction proposes a language change, resolve it
    let languageId: string | undefined;
    if (
      merged.languageCode &&
      merged.languageCode !== submission.song.language.code
    ) {
      const fd = formData ?? new FormData();
      const langResult = await resolveLanguageId(merged.languageCode, fd);
      if ("error" in langResult) return { error: langResult.error };
      languageId = langResult.id;
    }

    const { languageCode: _lc, ...mergedFields } = merged;
    const updateData = {
      ...mergedFields,
      ...(languageId ? { languageId } : {}),
    };

    const applyAlbum = formData?.get("applyAlbum") === "on";
    if (!applyAlbum) {
      await prisma.$transaction([
        prisma.song.update({
          where: { id: submission.song.id },
          data: updateData,
        }),
        prisma.submission.update({
          where: { id: submission.id },
          data: { status: "APPROVED", reviewedAt: new Date() },
        }),
      ]);
    } else {
      const song = submission.song;
      const albumAction = formData?.get("albumAction");
      const chosenId = String(formData?.get("albumId") ?? "").trim();
      const proposedTitle = (p.albumTitle ?? "").trim();
      try {
        await prisma.$transaction(
          async (tx) => {
            let albumId: string;
            if (albumAction === "match") {
              const existing = chosenId
                ? await tx.album.findUnique({ where: { id: chosenId } })
                : null;
              if (!existing || existing.artistId !== song.artistId)
                throw new LanguageResolveError("Selected album not found.");
              albumId = existing.id;
            } else if (albumAction === "create") {
              if (!proposedTitle)
                throw new LanguageResolveError("Album title is required.");
              const created = await findOrCreateAlbum(tx, {
                title: proposedTitle,
                artistId: song.artistId,
              });
              albumId = created.id;
            } else {
              throw new LanguageResolveError("Choose an album action.");
            }
            await tx.song.update({
              where: { id: song.id },
              data: { ...updateData, albumId },
            });
            await tx.submission.update({
              where: { id: submission.id },
              data: { status: "APPROVED", reviewedAt: new Date() },
            });
          },
          { timeout: 30_000, maxWait: 10_000 },
        );
      } catch (e) {
        if (e instanceof LanguageResolveError) return { error: e.message };
        throw e;
      }
    }
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function rejectSubmission(
  submissionId: string,
  note: string,
): Promise<CrudResult> {
  await requireAdmin();
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
  });
  if (!submission || submission.status !== "PENDING") {
    return { error: "Submission not found or already reviewed." };
  }
  await prisma.submission.update({
    where: { id: submissionId },
    data: {
      status: "REJECTED",
      adminNote: note.trim() || null,
      reviewedAt: new Date(),
    },
  });
  revalidatePath("/admin", "layout");
  return { ok: true };
}
