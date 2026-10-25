// PROTOTYPE — request parsing: pagination, cursors, slug validation.
// Cursors are opaque {key, id} pairs; `key` is the sort value (ISO date for
// songs, name/title for alphabetical lists).
import type { ArtistType } from "@lyriqa/core";
import { PAGE_DEFAULT, PAGE_MAX, SLUG_PATTERN } from "./constants";
import { apiError, ERROR_CODES, invalidRequest } from "./errors";

export type Cursor = { key: string; id: string };

export function parseLimit(sp: URLSearchParams): number {
  const raw = sp.get("limit");
  if (raw === null) return PAGE_DEFAULT;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 1 || n > PAGE_MAX) throw invalidRequest();
  return n;
}

export function parseSlug(value: string): string {
  if (!SLUG_PATTERN.test(value)) throw invalidRequest();
  return value;
}

const ARTIST_TYPES: readonly ArtistType[] = ["SINGER", "CHOIR"];

/** Optional ?type= filter for artist lists. Exact enum values only. */
export function artistTypeFilter(sp: URLSearchParams): ArtistType | undefined {
  const value = sp.get("type");
  if (value === null) return undefined;
  if (!(ARTIST_TYPES as readonly string[]).includes(value)) throw invalidRequest();
  return value as ArtistType;
}

export type ArtistSort = "name" | "songs";

/** ?sort= for artist lists: alphabetical (default) or by public song count. */
export function artistSortParam(sp: URLSearchParams): ArtistSort {
  const value = sp.get("sort");
  if (value === null) return "name";
  if (value !== "name" && value !== "songs") throw invalidRequest();
  return value;
}

/** Optional slug-valued query param (e.g. ?artist=, ?category=). */
export function slugFilter(sp: URLSearchParams, name: string): string | undefined {
  const value = sp.get(name);
  if (value === null) return undefined;
  return parseSlug(value);
}

export function encodeCursor(c: Cursor): string {
  return Buffer.from(JSON.stringify({ k: c.key, i: c.id })).toString("base64url");
}

export function parseCursor(sp: URLSearchParams): Cursor | undefined {
  const raw = sp.get("cursor");
  if (raw === null) return undefined;
  try {
    const { k, i } = JSON.parse(Buffer.from(raw, "base64url").toString());
    if (typeof k !== "string" || typeof i !== "string") throw new Error();
    return { key: k, id: i };
  } catch {
    throw apiError(ERROR_CODES.invalidCursor);
  }
}

/** Interprets a cursor's key as a date (songs feed); rejects forgeries. */
export function dateCursor(c: Cursor): { createdAt: Date; id: string } {
  const createdAt = new Date(c.key);
  if (Number.isNaN(createdAt.getTime())) {
    throw apiError(ERROR_CODES.invalidCursor);
  }
  return { createdAt, id: c.id };
}
