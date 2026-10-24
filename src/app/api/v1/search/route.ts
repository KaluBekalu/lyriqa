import { searchCatalog } from "@/lib/api/catalog";
import { QUERY_MAX_LENGTH, QUERY_MIN_LENGTH } from "@/lib/api/constants";
import { invalidRequest } from "@/lib/api/errors";
import { ok, withApi } from "@/lib/api/respond";

const EMPTY = { songs: [], artists: [], albums: [] };

export const GET = withApi(
  async (req) => {
    const raw = req.nextUrl.searchParams.get("q");
    // q is required by the contract; its absence is a client bug, not an
    // empty result. A present-but-short q legitimately matches nothing.
    if (raw === null) throw invalidRequest();
    const q = raw.trim();
    if (q.length < QUERY_MIN_LENGTH) return ok(EMPTY, { cache: "search" });
    if (q.length > QUERY_MAX_LENGTH) throw invalidRequest();
    return ok(await searchCatalog(q), { cache: "search" });
  },
  { bucket: "search" }
);
