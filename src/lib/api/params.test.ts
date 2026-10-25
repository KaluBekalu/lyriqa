import { describe, expect, it } from "vitest";
import { PAGE_DEFAULT, PAGE_MAX } from "./constants";
import { ApiError } from "./errors";
import {
  artistSortParam,
  artistTypeFilter,
  dateCursor,
  encodeCursor,
  parseCursor,
  parseLimit,
  parseSlug,
  slugFilter,
} from "./params";

const sp = (query: string) => new URLSearchParams(query);

describe("artistSortParam", () => {
  it("defaults to name and accepts songs", () => {
    expect(artistSortParam(sp(""))).toBe("name");
    expect(artistSortParam(sp("sort=name"))).toBe("name");
    expect(artistSortParam(sp("sort=songs"))).toBe("songs");
  });

  it("rejects unknown sorts", () => {
    for (const q of ["sort=", "sort=Songs", "sort=popular"]) {
      expect(() => artistSortParam(sp(q))).toThrowError(ApiError);
    }
  });
});

describe("artistTypeFilter", () => {
  it("returns the enum value when valid", () => {
    expect(artistTypeFilter(sp("type=CHOIR"))).toBe("CHOIR");
    expect(artistTypeFilter(sp("type=SINGER"))).toBe("SINGER");
  });

  it("returns undefined when absent", () => {
    expect(artistTypeFilter(sp(""))).toBeUndefined();
  });

  it("rejects lowercase, empty and unknown values", () => {
    for (const q of ["type=choir", "type=", "type=BAND"]) {
      expect(() => artistTypeFilter(sp(q))).toThrowError(ApiError);
    }
  });
});

describe("parseLimit", () => {
  it("defaults when absent", () => {
    expect(parseLimit(sp(""))).toBe(PAGE_DEFAULT);
  });

  it("accepts values up to the cap", () => {
    expect(parseLimit(sp(`limit=${PAGE_MAX}`))).toBe(PAGE_MAX);
  });

  it.each(["0", String(PAGE_MAX + 1), "-5", "abc", "1.5"])(
    "rejects %s with a 400 ApiError",
    (v) => {
      expect(() => parseLimit(sp(`limit=${v}`))).toThrowError(ApiError);
    }
  );
});

describe("parseSlug / slugFilter", () => {
  it("accepts valid slugs", () => {
    expect(parseSlug("abc-123")).toBe("abc-123");
    expect(slugFilter(sp("artist=some-artist"), "artist")).toBe("some-artist");
  });

  it("returns undefined for an absent filter", () => {
    expect(slugFilter(sp(""), "artist")).toBeUndefined();
  });

  it.each(["UPPER", "has space", "a".repeat(121), "", "ʼ;--"])(
    "rejects %s",
    (v) => {
      expect(() => parseSlug(v)).toThrowError(ApiError);
    }
  );
});

describe("cursor", () => {
  it("round-trips", () => {
    const c = { key: "2026-01-02T03:04:05.000Z", id: "ck123" };
    const decoded = parseCursor(sp(`cursor=${encodeCursor(c)}`));
    expect(decoded).toEqual(c);
  });

  it("dateCursor parses a date key and rejects a non-date key", () => {
    const parsed = dateCursor({ key: "2026-01-02T03:04:05.000Z", id: "ck1" });
    expect(parsed.createdAt.toISOString()).toBe("2026-01-02T03:04:05.000Z");
    expect(parsed.id).toBe("ck1");
    expect(() => dateCursor({ key: "junk", id: "ck1" })).toThrowError(ApiError);
  });

  it.each([
    "AAAA",
    "not base64url!!",
    Buffer.from("[1,2,3]").toString("base64url"),
    Buffer.from('{"k":"x","i":5}').toString("base64url"),
    "x".repeat(10_000),
  ])("rejects forged cursor %#", (v) => {
    let thrown: unknown;
    try {
      parseCursor(sp(`cursor=${encodeURIComponent(v)}`));
    } catch (e) {
      thrown = e;
    }
    expect(thrown).toBeInstanceOf(ApiError);
    expect((thrown as ApiError).status).toBe(400);
  });
});
