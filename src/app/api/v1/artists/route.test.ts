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
    expect(listArtists).toHaveBeenCalledWith({ limit: 10, cursor: undefined, type: undefined, sort: "name" });
    expect(await res.json()).toEqual({ data: [], meta: { nextCursor: "n" } });
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=300");
  });

  it("passes the type filter to listArtists", async () => {
    listArtists.mockResolvedValue({ items: [], nextCursor: null });
    await GET(apiReq("/artists?type=CHOIR"), routeCtx());
    expect(listArtists).toHaveBeenCalledWith(expect.objectContaining({ type: "CHOIR" }));
  });

  it("passes sort=songs to listArtists", async () => {
    listArtists.mockResolvedValue({ items: [], nextCursor: null });
    await GET(apiReq("/artists?sort=songs&limit=6"), routeCtx());
    expect(listArtists).toHaveBeenCalledWith(expect.objectContaining({ sort: "songs", limit: 6 }));
  });

  it("rejects an invalid sort", async () => {
    const res = await GET(apiReq("/artists?sort=popular"), routeCtx());
    expect(res.status).toBe(400);
    expect(listArtists).not.toHaveBeenCalled();
  });

  it("rejects an invalid type", async () => {
    const res = await GET(apiReq("/artists?type=choir"), routeCtx());
    expect(res.status).toBe(400);
    expect(listArtists).not.toHaveBeenCalled();
  });

  it("rejects an invalid limit", async () => {
    const res = await GET(apiReq("/artists?limit=0"), routeCtx());
    expect(res.status).toBe(400);
    expect(listArtists).not.toHaveBeenCalled();
  });
});
