import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { slugify, uniqueSlug } from "@/lib/review";
import { planTrackPlacement } from "@/lib/tracks";

type Db = Prisma.TransactionClient | typeof prisma;

export function albumMatchPlan(
  existing: { slug: string; artistId: string } | null,
  wantSlug: string,
  artistId: string,
): "use-existing" | "create-new" {
  return existing && existing.slug === wantSlug && existing.artistId === artistId
    ? "use-existing"
    : "create-new";
}

/** Find the artist's album by title slug, or create it (globally unique slug). */
export async function findOrCreateAlbum(
  tx: Db,
  args: { title: string; titleLatin?: string | null; artistId: string; year?: number | null },
): Promise<{ id: string; created: boolean }> {
  const base = slugify(args.title);
  const existing = await tx.album.findFirst({
    where: { slug: base, artistId: args.artistId },
  });
  if (existing && albumMatchPlan(existing, base, args.artistId) === "use-existing") {
    return { id: existing.id, created: false };
  }
  const slug = await uniqueSlug(base, async (s) =>
    Boolean(await tx.album.findUnique({ where: { slug: s } })),
  );
  const album = await tx.album.create({
    data: {
      slug,
      title: args.title,
      ...(args.titleLatin ? { titleLatin: args.titleLatin } : {}),
      artistId: args.artistId,
      ...(args.year != null ? { year: args.year } : {}),
    },
  });
  return { id: album.id, created: true };
}

/**
 * Make room for `songId` (null = a song about to be created) at `trackNo` on
 * `albumId`, per planTrackPlacement: swap with the holder, or shift later
 * tracks down. Call inside the same transaction that saves the song.
 */
export async function makeRoomForTrack(
  tx: Db,
  albumId: string,
  songId: string | null,
  trackNo: number | null,
): Promise<void> {
  if (trackNo == null) return;
  const tracks = await tx.song.findMany({
    where: { albumId },
    select: { id: true, title: true, trackNo: true },
  });
  const plan = planTrackPlacement(tracks, songId, trackNo);
  if (plan.kind === "swap") {
    await tx.song.update({ where: { id: plan.other.id }, data: { trackNo: plan.otherGets } });
  } else if (plan.kind === "insert") {
    // highest first, so no two tracks share a number mid-way
    for (const t of [...plan.shifted].reverse()) {
      await tx.song.update({ where: { id: t.id }, data: { trackNo: t.trackNo! + 1 } });
    }
  }
}
