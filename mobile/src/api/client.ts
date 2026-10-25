import type { ApiFail, ApiOk } from "@lyriqa/core";
import Constants from "expo-constants";

export const API_BASE =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") ?? "https://lyriqa.tibeblabs.com/api/v1";

const CLIENT_HEADER = `mobile/${Constants.expoConfig?.version ?? "dev"}`;

const DEFAULT_RETRY_AFTER_MS = 10_000;

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public retryAfterMs?: number,
    public requestId?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type QueryParams = Record<string, string | number | null | undefined>;

function buildUrl(path: string, params?: QueryParams): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params ?? {})) {
    // null arrives from JSON-rehydrated cache state (undefined → null); never send it.
    if (v !== undefined && v !== null) sp.set(k, String(v));
  }
  const qs = sp.toString();
  return `${API_BASE}${path}${qs ? `?${qs}` : ""}`;
}

async function readFailure(res: Response): Promise<ApiError> {
  let body: Partial<ApiFail> | undefined;
  try {
    body = (await res.json()) as ApiFail;
  } catch {
    body = undefined;
  }
  const code = body?.error?.code ?? "http_error";
  const message = body?.error?.message ?? `HTTP ${res.status}`;
  const retryAfter =
    res.status === 429
      ? (Number(res.headers.get("Retry-After")) || DEFAULT_RETRY_AFTER_MS / 1000) * 1000
      : undefined;
  return new ApiError(res.status, code, message, retryAfter, body?.meta?.requestId);
}

export async function apiGet<T>(
  path: string,
  params?: QueryParams,
): Promise<{ data: T; meta?: ApiOk<T>["meta"] }> {
  let res: Response;
  try {
    res = await fetch(buildUrl(path, params), {
      headers: { Accept: "application/json", "X-Lyriqa-Client": CLIENT_HEADER },
    });
  } catch (e) {
    throw new ApiError(0, "network", e instanceof Error ? e.message : "Network error");
  }
  if (!res.ok) throw await readFailure(res);
  const body = (await res.json()) as ApiOk<T>;
  return { data: body.data, meta: body.meta };
}
