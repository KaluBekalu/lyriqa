import { beforeEach, describe, expect, it, vi } from "vitest";
import * as catalog from "@/lib/api/catalog";
import { apiReq, routeCtx } from "@/lib/api/test-utils";
import { GET } from "./route";

vi.mock("@/lib/api/catalog", () => ({ listLanguages: vi.fn() }));
const listLanguages = vi.mocked(catalog.listLanguages);

beforeEach(() => vi.resetAllMocks());

describe("GET /api/v1/languages", () => {
  it("returns approved languages with catalog caching", async () => {
    listLanguages.mockResolvedValue([] as never);
    const res = await GET(apiReq("/languages"), routeCtx());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: [] });
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=300");
  });
});
