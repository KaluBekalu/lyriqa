import { beforeEach, describe, expect, it, vi } from "vitest";
import * as catalog from "@/lib/api/catalog";
import { apiReq, routeCtx } from "@/lib/api/test-utils";
import { GET } from "./route";

vi.mock("@/lib/api/catalog", () => ({ getSong: vi.fn() }));
const getSong = vi.mocked(catalog.getSong);

beforeEach(() => vi.resetAllMocks());

describe("GET /api/v1/songs/[slug]", () => {
  it("returns the song with catalog caching", async () => {
    getSong.mockResolvedValue({ slug: "x" } as never);
    const res = await GET(apiReq("/songs/x"), routeCtx("some-song"));
    expect(getSong).toHaveBeenCalledWith("some-song");
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=300");
  });

  it("404s when the service returns null", async () => {
    getSong.mockResolvedValue(null);
    const res = await GET(apiReq("/songs/x"), routeCtx("missing-song"));
    expect(res.status).toBe(404);
    expect((await res.json()).error.code).toBe("not_found");
  });

  it("400s on an invalid slug without touching the service", async () => {
    const res = await GET(apiReq("/songs/x"), routeCtx("NOT VALID!"));
    expect(res.status).toBe(400);
    expect(getSong).not.toHaveBeenCalled();
  });
});
