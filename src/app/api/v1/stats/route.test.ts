import { beforeEach, describe, expect, it, vi } from "vitest";
import * as catalog from "@/lib/api/catalog";
import { apiReq, routeCtx } from "@/lib/api/test-utils";
import { GET } from "./route";

vi.mock("@/lib/api/catalog", () => ({ getStats: vi.fn() }));
const getStats = vi.mocked(catalog.getStats);

beforeEach(() => vi.resetAllMocks());

describe("GET /api/v1/stats", () => {
  it("returns public catalog counts with catalog caching", async () => {
    getStats.mockResolvedValue({ songs: 3099, artists: 191, albums: 410 });
    const res = await GET(apiReq("/stats"), routeCtx());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: { songs: 3099, artists: 191, albums: 410 } });
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=300");
  });
});
