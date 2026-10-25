import { ApiError } from "./client";
import { createQueryClient, retryDelay, shouldRetry, STALE } from "./query-client";

describe("shouldRetry", () => {
  it("never retries 4xx other than 429", () => {
    expect(shouldRetry(0, new ApiError(404, "not_found", ""))).toBe(false);
    expect(shouldRetry(0, new ApiError(400, "invalid_request", ""))).toBe(false);
  });

  it("retries a 429 exactly once", () => {
    const err = new ApiError(429, "rate_limited", "", 5000);
    expect(shouldRetry(0, err)).toBe(true);
    expect(shouldRetry(1, err)).toBe(false);
  });

  it("retries network failures twice", () => {
    const err = new ApiError(0, "network", "");
    expect(shouldRetry(0, err)).toBe(true);
    expect(shouldRetry(1, err)).toBe(true);
    expect(shouldRetry(2, err)).toBe(false);
  });

  it("does not retry 5xx or unknown errors", () => {
    expect(shouldRetry(0, new ApiError(500, "internal", ""))).toBe(false);
    expect(shouldRetry(0, new Error("boom"))).toBe(false);
  });
});

describe("retryDelay", () => {
  it("uses Retry-After for a 429", () => {
    expect(retryDelay(0, new ApiError(429, "rate_limited", "", 5000))).toBe(5000);
  });

  it("backs off exponentially otherwise", () => {
    const err = new ApiError(0, "network", "");
    expect(retryDelay(0, err)).toBe(1000);
    expect(retryDelay(1, err)).toBe(2000);
  });
});

describe("createQueryClient", () => {
  it("applies the catalog staleTime and polite retry defaults", () => {
    const qc = createQueryClient();
    const d = qc.getDefaultOptions().queries!;
    expect(d.staleTime).toBe(STALE.catalog);
    expect(STALE.catalog).toBe(5 * 60_000);
    expect(STALE.search).toBe(60_000);
    expect(d.retry).toBe(shouldRetry);
    expect(d.retryDelay).toBe(retryDelay);
    expect(d.gcTime).toBe(31 * 24 * 3600_000);
  });
});
