// PROTOTYPE — API-wide limits and patterns. No magic numbers in routes.
export const PAGE_DEFAULT = 20;
export const PAGE_MAX = 50;
export const QUERY_MIN_LENGTH = 2;
export const QUERY_MAX_LENGTH = 100;
export const SEARCH_RESULT_LIMIT = 8;
export const SLUG_PATTERN = /^[a-z0-9-]{1,120}$/;
export const MAX_SUBMISSION_BYTES = 32_768;
