import { describe, expect, it } from "vitest";
import { apiReq, routeCtx } from "@/lib/api/test-utils";
import { GET } from "./route";

describe("GET /api/v1/health", () => {
  it("returns ok and is not cached", async () => {
    const res = await GET(apiReq("/health"), routeCtx());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: { ok: true } });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
});
