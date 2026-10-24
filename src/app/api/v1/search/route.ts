import { searchCatalog } from "@/lib/api/catalog";
import { QUERY_MAX_LENGTH, QUERY_MIN_LENGTH } from "@/lib/api/constants";
import { invalidRequest } from "@/lib/api/errors";
import { ok, withApi } from "@/lib/api/respond";

const EMPTY = { songs: [], artists: [], albums: [] };

export const GET = withApi(
  async (req) => {
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    if (q.length < QUERY_MIN_LENGTH) return ok(EMPTY, { cache: "search" });
    if (q.length > QUERY_MAX_LENGTH) throw invalidRequest();
    return ok(await searchCatalog(q), { cache: "search" });
  },
  { bucket: "search" }
);
