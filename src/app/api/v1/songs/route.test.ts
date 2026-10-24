import { beforeEach, describe, expect, it, vi } from "vitest";
import * as catalog from "@/lib/api/catalog";
import { encodeCursor } from "@/lib/api/params";
import { apiReq, routeCtx } from "@/lib/api/test-utils";
import { GET } from "./route";

vi.mock("@/lib/api/catalog", () => ({ listSongs: vi.fn() }));
const listSongs = vi.mocked(catalog.listSongs);

beforeEach(() => {
  vi.resetAllMocks();
  listSongs.mockResolvedValue({ items: [], nextCursor: null });
});

describe("GET /api/v1/songs", () => {
  it("passes parsed filters to the service and returns items with nextCursor", async () => {
    listSongs.mockResolvedValue({ items: [], nextCursor: "abc" });
    const res = await GET(apiReq("/songs?limit=5&artist=a-1&category=c-1"), routeCtx());
    expect(listSongs).toHaveBeenCalledWith({
      limit: 5,
      cursor: undefined,
      artist: "a-1",
      album: undefined,
      category: "c-1",
      language: undefined,
    });
    expect(await res.json()).toEqual({ data: [], meta: { nextCursor: "abc" } });
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=300");
  });

  it("decodes a valid cursor into a date keyset", async () => {
    const cursor = encodeCursor({ key: "2026-01-01T00:00:00.000Z", id: "ck1" });
    await GET(apiReq(`/songs?cursor=${cursor}`), routeCtx());
    expect(listSongs).toHaveBeenCalledWith(
      expect.objectContaining({
        cursor: { createdAt: new Date("2026-01-01T00:00:00.000Z"), id: "ck1" },
      })
    );
  });

  it("rejects an invalid limit without touching the service", async () => {
    const res = await GET(apiReq("/songs?limit=999"), routeCtx());
    expect(res.status).toBe(400);
    expect(listSongs).not.toHaveBeenCalled();
  });

  it("rejects a forged cursor with invalid_cursor", async () => {
    const res = await GET(apiReq("/songs?cursor=AAAA"), routeCtx());
    expect(res.status).toBe(400);
    expect((await res.json()).error.code).toBe("invalid_cursor");
    expect(listSongs).not.toHaveBeenCalled();
  });
});
