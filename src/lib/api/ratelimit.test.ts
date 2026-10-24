import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { clientIp, rateLimit, resetRateLimits } from "./ratelimit";

afterEach(() => {
  resetRateLimits();
  vi.useRealTimers();
});

describe("clientIp", () => {
  it("prefers the proxy-set x-real-ip", () => {
    const req = new NextRequest("http://localhost/x", {
      headers: {
        "x-real-ip": "10.0.0.9",
        "x-forwarded-for": "forged, 10.0.0.9",
      },
    });
    expect(clientIp(req)).toBe("10.0.0.9");
  });

  it("ignores the client-forgeable leftmost x-forwarded-for entry", () => {
    const req = new NextRequest("http://localhost/x", {
      headers: { "x-forwarded-for": "forged-by-attacker, 1.2.3.4" },
    });
    expect(clientIp(req)).toBe("1.2.3.4");
  });

  it("falls back to local", () => {
    expect(clientIp(new NextRequest("http://localhost/x"))).toBe("local");
  });
});

describe("rateLimit", () => {
  it("allows up to the bucket max, then rejects with retryAfter", () => {
    for (let i = 0; i < 5; i++) {
      expect(rateLimit("9.9.9.9", "submit").ok).toBe(true);
    }
    const sixth = rateLimit("9.9.9.9", "submit");
    expect(sixth.ok).toBe(false);
    if (!sixth.ok) expect(sixth.retryAfter).toBeGreaterThan(0);
  });

  it("tracks buckets and IPs independently", () => {
    for (let i = 0; i < 5; i++) rateLimit("9.9.9.9", "submit");
    expect(rateLimit("9.9.9.9", "read").ok).toBe(true);
    expect(rateLimit("8.8.8.8", "submit").ok).toBe(true);
  });

  it("slides the window", () => {
    vi.useFakeTimers();
    for (let i = 0; i < 5; i++) rateLimit("9.9.9.9", "submit");
    expect(rateLimit("9.9.9.9", "submit").ok).toBe(false);
    vi.advanceTimersByTime(3_600_001);
    expect(rateLimit("9.9.9.9", "submit").ok).toBe(true);
  });
});
