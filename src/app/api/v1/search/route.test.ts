import { beforeEach, describe, expect, it, vi } from "vitest";
import * as catalog from "@/lib/api/catalog";
import { apiReq, routeCtx } from "@/lib/api/test-utils";
import { GET } from "./route";

vi.mock("@/lib/api/catalog", () => ({ searchCatalog: vi.fn() }));
const searchCatalog = vi.mocked(catalog.searchCatalog);

beforeEach(() => vi.resetAllMocks());

describe("GET /api/v1/search", () => {
  it("rejects a missing q with 400 (required by the contract)", async () => {
    const res = await GET(apiReq("/search"), routeCtx());
    expect(res.status).toBe(400);
    expect(searchCatalog).not.toHaveBeenCalled();
  });

  it("returns empty sets for a too-short query without touching the service", async () => {
    const res = await GET(apiReq("/search?q=a"), routeCtx());
    expect(await res.json()).toEqual({
      data: { songs: [], artists: [], albums: [] },
    });
    expect(searchCatalog).not.toHaveBeenCalled();
  });

  it("rejects an over-long query", async () => {
    const res = await GET(apiReq(`/search?q=${"a".repeat(101)}`), routeCtx());
    expect(res.status).toBe(400);
  });

  it("delegates a valid query and uses the search cache profile", async () => {
    searchCatalog.mockResolvedValue({ songs: [], artists: [], albums: [] });
    const res = await GET(apiReq("/search?q=sew"), routeCtx());
    expect(searchCatalog).toHaveBeenCalledWith("sew");
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=60");
  });
});
