import { beforeEach, describe, expect, it, vi } from "vitest";
import * as catalog from "@/lib/api/catalog";
import { apiReq, routeCtx } from "@/lib/api/test-utils";
import { GET } from "./route";

vi.mock("@/lib/api/catalog", () => ({ listArtists: vi.fn() }));
const listArtists = vi.mocked(catalog.listArtists);

beforeEach(() => vi.resetAllMocks());

describe("GET /api/v1/artists", () => {
  it("returns a paginated listing with catalog caching", async () => {
    listArtists.mockResolvedValue({ items: [], nextCursor: "n" });
    const res = await GET(apiReq("/artists?limit=10"), routeCtx());
    expect(listArtists).toHaveBeenCalledWith({ limit: 10, cursor: undefined });
    expect(await res.json()).toEqual({ data: [], meta: { nextCursor: "n" } });
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=300");
  });

  it("rejects an invalid limit", async () => {
    const res = await GET(apiReq("/artists?limit=0"), routeCtx());
    expect(res.status).toBe(400);
    expect(listArtists).not.toHaveBeenCalled();
  });
});
