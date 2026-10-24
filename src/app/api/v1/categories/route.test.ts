import { beforeEach, describe, expect, it, vi } from "vitest";
import * as catalog from "@/lib/api/catalog";
import { apiReq, routeCtx } from "@/lib/api/test-utils";
import { GET } from "./route";

vi.mock("@/lib/api/catalog", () => ({ listCategoryGroups: vi.fn() }));
const listCategoryGroups = vi.mocked(catalog.listCategoryGroups);

beforeEach(() => vi.resetAllMocks());

describe("GET /api/v1/categories", () => {
  it("returns grouped categories with catalog caching", async () => {
    listCategoryGroups.mockResolvedValue([] as never);
    const res = await GET(apiReq("/categories"), routeCtx());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: [] });
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=300");
  });
});
