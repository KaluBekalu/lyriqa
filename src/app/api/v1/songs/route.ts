import { listSongs } from "@/lib/api/catalog";
import { dateCursor, parseCursor, parseLimit, slugFilter } from "@/lib/api/params";
import { ok, withApi } from "@/lib/api/respond";

export const GET = withApi(async (req) => {
  const sp = req.nextUrl.searchParams;
  const cursor = parseCursor(sp);
  const { items, nextCursor } = await listSongs({
    limit: parseLimit(sp),
    cursor: cursor ? dateCursor(cursor) : undefined,
    artist: slugFilter(sp, "artist"),
    album: slugFilter(sp, "album"),
    category: slugFilter(sp, "category"),
    language: slugFilter(sp, "language"),
  });
  return ok(items, { meta: { nextCursor }, cache: "catalog" });
});
