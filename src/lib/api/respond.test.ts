import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { ERROR_CODES, notFound } from "./errors";
import { ok, preflight, withApi } from "./respond";

const req = () => new NextRequest("http://localhost/api/v1/test");
const params = Promise.resolve({});

describe("ok()", () => {
  it("wraps data in the envelope with meta", async () => {
    const res = ok({ a: 1 }, { meta: { nextCursor: null }, cache: "catalog" });
    expect(await res.json()).toEqual({ data: { a: 1 }, meta: { nextCursor: null } });
  });

  it("sets cache and security headers per profile", () => {
    const catalog = ok({}, { cache: "catalog" });
    expect(catalog.headers.get("Cache-Control")).toContain("s-maxage=300");
    expect(catalog.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(catalog.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(catalog.headers.get("Referrer-Policy")).toBe("no-referrer");

    const none = ok({});
    expect(none.headers.get("Cache-Control")).toBe("no-store");
    // CORS must be present on every response, or cross-origin JS can't
    // read errors and write results.
    expect(none.headers.get("Access-Control-Allow-Origin")).toBe("*");
  });
});

describe("preflight()", () => {
  it("answers OPTIONS with CORS allowances and no body", async () => {
    const res = preflight();
    expect(res.status).toBe(204);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(res.headers.get("Access-Control-Allow-Methods")).toContain("POST");
    expect(res.headers.get("Access-Control-Allow-Headers")).toContain(
      "Content-Type"
    );
  });
});

describe("withApi()", () => {
  it("renders a thrown ApiError with its code, status, and requestId", async () => {
    const handler = withApi(async () => {
      throw notFound();
    });
    const res = await handler(req(), { params });
    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body.error.code).toBe(ERROR_CODES.notFound);
    expect(typeof body.meta.requestId).toBe("string");
  });

  it("hides unknown errors behind a generic 500", async () => {
    const handler = withApi(async () => {
      throw new Error("database password is hunter2");
    });
    const res = await handler(req(), { params });
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error.code).toBe(ERROR_CODES.internal);
    expect(JSON.stringify(body)).not.toContain("hunter2");
  });

  it("error responses are never cached but stay CORS-readable", async () => {
    const handler = withApi(async () => {
      throw notFound();
    });
    const res = await handler(req(), { params });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");
  });
});
