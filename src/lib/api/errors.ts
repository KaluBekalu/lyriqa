// PROTOTYPE — canonical API error codes. Every error the API can return is
// declared here; handlers throw ApiError and withApi() renders it.
export const ERROR_CODES = {
  notFound: "not_found",
  invalidRequest: "invalid_request",
  invalidCursor: "invalid_cursor",
  validationFailed: "validation_failed",
  payloadTooLarge: "payload_too_large",
  botCheckFailed: "bot_check_failed",
  rateLimited: "rate_limited",
  internal: "internal",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

const STATUS: Record<ErrorCode, number> = {
  not_found: 404,
  invalid_request: 400,
  invalid_cursor: 400,
  validation_failed: 422,
  payload_too_large: 413,
  bot_check_failed: 403,
  rate_limited: 429,
  internal: 500,
};

// Client-facing messages: generic by design, never echo input or internals.
const MESSAGE: Record<ErrorCode, string> = {
  not_found: "Not found.",
  invalid_request: "Invalid request.",
  invalid_cursor: "Invalid pagination cursor.",
  validation_failed: "Validation failed.",
  payload_too_large: "Request body too large.",
  bot_check_failed: "Bot check failed.",
  rate_limited: "Too many requests.",
  internal: "Internal error.",
};

type ApiErrorOpts = {
  /** Seconds the client should wait; rendered as a Retry-After header. */
  retryAfter?: number;
  /** Per-field validation errors, safe to show to end users. */
  fields?: Record<string, string>;
};

export class ApiError extends Error {
  readonly status: number;
  readonly retryAfter?: number;
  readonly fields?: Record<string, string>;

  constructor(readonly code: ErrorCode, opts: ApiErrorOpts = {}) {
    super(MESSAGE[code]);
    this.status = STATUS[code];
    this.retryAfter = opts.retryAfter;
    this.fields = opts.fields;
  }
}

export const apiError = (code: ErrorCode, opts?: ApiErrorOpts) =>
  new ApiError(code, opts);
export const notFound = () => apiError(ERROR_CODES.notFound);
export const invalidRequest = () => apiError(ERROR_CODES.invalidRequest);
