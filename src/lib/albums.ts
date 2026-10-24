import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { slugify, uniqueSlug } from "@/lib/review";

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
  args: { title: string; artistId: string; year?: number | null },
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
      artistId: args.artistId,
      ...(args.year != null ? { year: args.year } : {}),
    },
  });
  return { id: album.id, created: true };
}
