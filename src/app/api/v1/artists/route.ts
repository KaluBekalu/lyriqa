import { listArtists } from "@/lib/api/catalog";
import { artistSortParam, artistTypeFilter, parseCursor, parseLimit } from "@/lib/api/params";
import { ok, withApi } from "@/lib/api/respond";

export const GET = withApi(async (req) => {
  const sp = req.nextUrl.searchParams;
  const { items, nextCursor } = await listArtists({
    limit: parseLimit(sp),
    cursor: parseCursor(sp),
    type: artistTypeFilter(sp),
    sort: artistSortParam(sp),
  });
  return ok(items, { meta: { nextCursor }, cache: "catalog" });
});
