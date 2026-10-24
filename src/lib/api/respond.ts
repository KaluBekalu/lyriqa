// PROTOTYPE — public API v1 response envelope, rate limiting, structured
// request logging, and error rendering. Every route is wrapped by withApi().
import { createHash } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import { ApiError, ERROR_CODES, apiError } from "./errors";
import { type Bucket, clientIp, rateLimit } from "./ratelimit";

type CacheProfile = "catalog" | "search" | "none";

const CACHE: Record<CacheProfile, string> = {
  catalog: "public, s-maxage=300, stale-while-revalidate=3600",
  search: "public, s-maxage=60",
  none: "no-store",
};

function baseHeaders(cache: CacheProfile): Record<string, string> {
  return {
    "Cache-Control": CACHE[cache],
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    // Public data, GET/POST from any origin. Errors need it too, or
    // cross-origin JS sees an opaque failure instead of the error envelope.
    "Access-Control-Allow-Origin": "*",
  };
}

/** Shared CORS preflight handler for routes with non-simple requests. */
export function preflight(): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    },
  });
}

export function ok<T>(
  data: T,
  opts: {
    meta?: Record<string, unknown>;
    cache?: CacheProfile;
    status?: number;
  } = {}
): NextResponse {
  const { meta, cache = "none", status = 200 } = opts;
  return NextResponse.json(meta ? { data, meta } : { data }, {
    status,
    headers: baseHeaders(cache),
  });
}

function ipHash(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 12);
}

function logRequest(fields: Record<string, unknown>): void {
  if (process.env.NODE_ENV === "test") return;
  console.log(JSON.stringify(fields));
}

type Handler = (
  req: NextRequest,
  ctx: { params: Promise<Record<string, string>>; requestId: string }
) => Promise<NextResponse>;

export function withApi(handler: Handler, opts: { bucket?: Bucket } = {}) {
  const bucket = opts.bucket ?? "read";

  return async (
    req: NextRequest,
    ctx: { params: Promise<Record<string, string>> }
  ): Promise<NextResponse> => {
    const requestId = crypto.randomUUID();
    const started = Date.now();
    const ip = clientIp(req);
    let res: NextResponse;

    try {
      const limited = rateLimit(ip, bucket);
      if (!limited.ok) {
        throw apiError(ERROR_CODES.rateLimited, {
          retryAfter: limited.retryAfter,
        });
      }
      res = await handler(req, { ...ctx, requestId });
    } catch (err) {
      const e = err instanceof ApiError ? err : apiError(ERROR_CODES.internal);
      if (e.code === ERROR_CODES.internal) {
        console.error(
          JSON.stringify({
            requestId,
            route: req.nextUrl.pathname,
            err: String(err),
          })
        );
      }
      const headers = baseHeaders("none");
      if (e.retryAfter !== undefined) {
        headers["Retry-After"] = String(e.retryAfter);
      }
      res = NextResponse.json(
        {
          error: {
            code: e.code,
            message: e.message,
            ...(e.fields ? { fields: e.fields } : {}),
          },
          meta: { requestId },
        },
        { status: e.status, headers }
      );
    }

    logRequest({
      requestId,
      method: req.method,
      route: req.nextUrl.pathname,
      status: res.status,
      durationMs: Date.now() - started,
      ipHash: ipHash(ip),
    });
    return res;
  };
}
