// PROTOTYPE — per-IP sliding-window rate limiting. In-memory store; the
// production build swaps in Upstash Redis behind the same function and
// fails closed on `submit` if the backend is down.
import type { NextRequest } from "next/server";

export type Bucket = "read" | "search" | "submit";

const WINDOW: Record<Bucket, { max: number; windowMs: number }> = {
  read: { max: 120, windowMs: 60_000 },
  search: { max: 30, windowMs: 60_000 },
  submit: { max: 5, windowMs: 3_600_000 },
};

const hits = new Map<string, number[]>();

export function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
}

export function rateLimit(
  ip: string,
  bucket: Bucket
): { ok: true } | { ok: false; retryAfter: number } {
  const { max, windowMs } = WINDOW[bucket];
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    return { ok: false, retryAfter: Math.ceil((recent[0] + windowMs - now) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  return { ok: true };
}

/** Test helper: clears all rate-limit state. */
export function resetRateLimits(): void {
  hits.clear();
}
