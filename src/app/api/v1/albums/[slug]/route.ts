import { getAlbum } from "@/lib/api/catalog";
import { notFound } from "@/lib/api/errors";
import { parseSlug } from "@/lib/api/params";
import { ok, withApi } from "@/lib/api/respond";

export const GET = withApi(async (_req, { params }) => {
  const album = await getAlbum(parseSlug((await params).slug));
  if (!album) throw notFound();
  return ok(album, { cache: "catalog" });
});
