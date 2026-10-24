import { beforeEach, describe, expect, it, vi } from "vitest";
import * as catalog from "@/lib/api/catalog";
import { apiReq, routeCtx } from "@/lib/api/test-utils";
import { GET } from "./route";

vi.mock("@/lib/api/catalog", () => ({ getArtist: vi.fn() }));
const getArtist = vi.mocked(catalog.getArtist);

beforeEach(() => vi.resetAllMocks());

describe("GET /api/v1/artists/[slug]", () => {
  it("returns the artist by slug", async () => {
    getArtist.mockResolvedValue({ slug: "x" } as never);
    const res = await GET(apiReq("/artists/x"), routeCtx("real-artist"));
    expect(getArtist).toHaveBeenCalledWith("real-artist");
    expect(res.status).toBe(200);
  });

  it("404s when missing and 400s on a bad slug", async () => {
    getArtist.mockResolvedValue(null);
    expect((await GET(apiReq("/artists/x"), routeCtx("gone"))).status).toBe(404);
    expect((await GET(apiReq("/artists/x"), routeCtx("BAD SLUG"))).status).toBe(400);
  });
});
