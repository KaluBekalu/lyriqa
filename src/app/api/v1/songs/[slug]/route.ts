import { getSong } from "@/lib/api/catalog";
import { notFound } from "@/lib/api/errors";
import { parseSlug } from "@/lib/api/params";
import { ok, withApi } from "@/lib/api/respond";

export const GET = withApi(async (_req, { params }) => {
  const song = await getSong(parseSlug((await params).slug));
  if (!song) throw notFound();
  return ok(song, { cache: "catalog" });
});
