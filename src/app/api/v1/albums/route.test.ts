import { beforeEach, describe, expect, it, vi } from "vitest";
import * as catalog from "@/lib/api/catalog";
import { apiReq, routeCtx } from "@/lib/api/test-utils";
import { GET } from "./route";

vi.mock("@/lib/api/catalog", () => ({ listAlbums: vi.fn() }));
const listAlbums = vi.mocked(catalog.listAlbums);

beforeEach(() => vi.resetAllMocks());

describe("GET /api/v1/albums", () => {
  it("returns a paginated listing with catalog caching", async () => {
    listAlbums.mockResolvedValue({ items: [], nextCursor: null });
    const res = await GET(apiReq("/albums"), routeCtx());
    expect(listAlbums).toHaveBeenCalledWith({ limit: 20, cursor: undefined });
    expect(await res.json()).toEqual({ data: [], meta: { nextCursor: null } });
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=300");
  });
});
