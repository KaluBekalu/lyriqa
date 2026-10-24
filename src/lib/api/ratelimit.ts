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

// Beyond this many tracked keys, expired windows are swept on the next call
// so the map can't grow unbounded under IP-cycling abuse.
const SWEEP_THRESHOLD = 5_000;

const hits = new Map<string, number[]>();

export function clientIp(req: NextRequest): string {
  // x-forwarded-for can be prefixed by the client; only the proxy-appended
  // entries are trustworthy. Vercel sets x-real-ip to the true client, so
  // prefer that, then fall back to the rightmost forwarded entry.
  const real = req.headers.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded.split(",");
    const last = parts[parts.length - 1]?.trim();
    if (last) return last;
  }
  return "local";
}

function sweepExpired(now: number): void {
  for (const [key, times] of hits) {
    const bucket = key.slice(0, key.indexOf(":")) as Bucket;
    const windowMs = WINDOW[bucket]?.windowMs ?? 3_600_000;
    const recent = times.filter((t) => now - t < windowMs);
    if (recent.length === 0) hits.delete(key);
    else hits.set(key, recent);
  }
}

export function rateLimit(
  ip: string,
  bucket: Bucket
): { ok: true } | { ok: false; retryAfter: number } {
  const { max, windowMs } = WINDOW[bucket];
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  if (hits.size > SWEEP_THRESHOLD) sweepExpired(now);
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return {
      ok: false,
      retryAfter: Math.ceil((recent[0] + windowMs - now) / 1000),
    };
  }
  recent.push(now);
  hits.set(key, recent);
  return { ok: true };
}

/** Test helper: clears all rate-limit state. */
export function resetRateLimits(): void {
  hits.clear();
}
