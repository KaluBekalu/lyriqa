"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import {
  buildNewSongData,
  mergeCorrection,
  type NewSongPayload,
  type CorrectionPayload,
} from "@/lib/review";

async function uniqueSlug(
  base: string,
  exists: (slug: string) => Promise<boolean>
): Promise<string> {
  let slug = base;
  let n = 2;
  while (await exists(slug)) {
    slug = `${base}-${n++}`;
  }
  return slug;
}

export async function approveSubmission(submissionId: string) {
  await requireAdmin();
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: { song: { include: { artist: true } } },
  });
  if (!submission || submission.status !== "PENDING") {
    return { error: "Submission not found or already reviewed." };
  }

  if (submission.kind === "NEW_SONG") {
    const p = submission.payload as unknown as NewSongPayload;
    const d = buildNewSongData(p);

    await prisma.$transaction(async (tx) => {
      let artist = await tx.artist.findUnique({ where: { slug: d.artistSlug } });
      if (!artist) {
        artist = await tx.artist.create({
          data: {
            slug: d.artistSlug,
            name: p.artistName.trim(),
            nameLatin: d.artistSlug.replace(/-/g, " "),
          },
        });
      }

      let albumId: string | null = null;
      if (d.albumSlug && p.albumTitle) {
        let album = await tx.album.findUnique({ where: { slug: d.albumSlug } });
        if (!album) {
          album = await tx.album.create({
            data: {
              slug: d.albumSlug,
              title: p.albumTitle.trim(),
              artistId: artist.id,
            },
          });
        }
        albumId = album.id;
      }

      const slug = await uniqueSlug(d.songSlug, async (s) =>
        Boolean(await tx.song.findUnique({ where: { slug: s } }))
      );

      await tx.song.create({
        data: {
          slug,
          ...d.song,
          searchText: d.searchText,
          artistId: artist.id,
          albumId,
        },
      });

      await tx.submission.update({
        where: { id: submission.id },
        data: { status: "APPROVED", reviewedAt: new Date() },
      });
    });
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
        language: submission.song.language,
      },
      p
    );

    await prisma.$transaction([
      prisma.song.update({
        where: { id: submission.song.id },
        data: merged,
      }),
      prisma.submission.update({
        where: { id: submission.id },
        data: { status: "APPROVED", reviewedAt: new Date() },
      }),
    ]);
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

export async function rejectSubmission(submissionId: string, note: string) {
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
