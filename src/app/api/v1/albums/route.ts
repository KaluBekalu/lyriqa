import { listAlbums } from "@/lib/api/catalog";
import { parseCursor, parseLimit } from "@/lib/api/params";
import { ok, withApi } from "@/lib/api/respond";

export const GET = withApi(async (req) => {
  const sp = req.nextUrl.searchParams;
  const { items, nextCursor } = await listAlbums({
    limit: parseLimit(sp),
    cursor: parseCursor(sp),
  });
  return ok(items, { meta: { nextCursor }, cache: "catalog" });
});
