import { getArtist } from "@/lib/api/catalog";
import { notFound } from "@/lib/api/errors";
import { parseSlug } from "@/lib/api/params";
import { ok, withApi } from "@/lib/api/respond";

export const GET = withApi(async (_req, { params }) => {
  const artist = await getArtist(parseSlug((await params).slug));
  if (!artist) throw notFound();
  return ok(artist, { cache: "catalog" });
});
