import { describe, expect, it } from "vitest";
import { ApiError, ERROR_CODES, apiError, invalidRequest, notFound } from "./errors";

describe("api errors", () => {
  it("maps every code to a status and a generic message", () => {
    for (const code of Object.values(ERROR_CODES)) {
      const e = apiError(code);
      expect(e).toBeInstanceOf(ApiError);
      expect(e.code).toBe(code);
      expect(e.status).toBeGreaterThanOrEqual(400);
      expect(e.message.length).toBeGreaterThan(0);
    }
  });

  it("uses the canonical statuses", () => {
    expect(notFound().status).toBe(404);
    expect(invalidRequest().status).toBe(400);
    expect(apiError(ERROR_CODES.invalidCursor).status).toBe(400);
    expect(apiError(ERROR_CODES.rateLimited).status).toBe(429);
    expect(apiError(ERROR_CODES.internal).status).toBe(500);
  });
});
