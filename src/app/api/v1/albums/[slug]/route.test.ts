import { beforeEach, describe, expect, it, vi } from "vitest";
import * as catalog from "@/lib/api/catalog";
import { apiReq, routeCtx } from "@/lib/api/test-utils";
import { GET } from "./route";

vi.mock("@/lib/api/catalog", () => ({ getAlbum: vi.fn() }));
const getAlbum = vi.mocked(catalog.getAlbum);

beforeEach(() => vi.resetAllMocks());

describe("GET /api/v1/albums/[slug]", () => {
  it("returns the album by slug", async () => {
    getAlbum.mockResolvedValue({ slug: "x" } as never);
    const res = await GET(apiReq("/albums/x"), routeCtx("real-album"));
    expect(getAlbum).toHaveBeenCalledWith("real-album");
    expect(res.status).toBe(200);
  });

  it("404s when missing and 400s on a bad slug", async () => {
    getAlbum.mockResolvedValue(null);
    expect((await GET(apiReq("/albums/x"), routeCtx("gone"))).status).toBe(404);
    expect((await GET(apiReq("/albums/x"), routeCtx("BAD SLUG"))).status).toBe(400);
  });
});
