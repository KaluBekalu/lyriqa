import { QueryClient } from "@tanstack/react-query";

import { ApiError } from "./client";

export const STALE = { catalog: 5 * 60_000, search: 60_000 } as const;

/** Keep cached data for a month so the persisted cache can serve it offline. */
export const GC_TIME_MS = 31 * 24 * 3600_000;

/** Polite client: never hammer the API. 4xx is final, 429 retries once, network twice. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (!(error instanceof ApiError)) return false;
  if (error.code === "network") return failureCount < 2;
  if (error.status === 429) return failureCount < 1;
  return false;
}

export function retryDelay(attempt: number, error: unknown): number {
  if (error instanceof ApiError && error.status === 429 && error.retryAfterMs) {
    return error.retryAfterMs;
  }
  return 1000 * 2 ** attempt;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE.catalog,
        gcTime: GC_TIME_MS,
        retry: shouldRetry,
        retryDelay,
      },
    },
  });
}
