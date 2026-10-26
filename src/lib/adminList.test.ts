import { describe, expect, it } from "vitest";
import { listHref, listParams, pageCount, pageWindow, type ListSpec } from "./adminList";

const spec: ListSpec = {
  sorts: ["title", "updated"],
  defaultSort: "updated",
  defaultDir: "desc",
  filters: { lyrics: ["hidden", "visible"], lang: null },
};

describe("listParams", () => {
  it("falls back to defaults for missing or bad values", () => {
    const s = listParams({ page: "0", per: "33", sort: "nope", dir: "up", lyrics: "maybe" }, spec);
    expect(s).toMatchObject({ q: "", page: 1, per: 25, sort: "updated", dir: "desc", filters: {} });
  });

  it("reads valid values", () => {
    const s = listParams({ q: " eyulign ", page: "3", per: "100", sort: "title", dir: "asc", lyrics: "hidden", lang: "om" }, spec);
    expect(s).toMatchObject({ q: "eyulign", page: 3, per: 100, sort: "title", dir: "asc", filters: { lyrics: "hidden", lang: "om" } });
  });
});

describe("listHref", () => {
  const s = listParams({ q: "abc", page: "4", lyrics: "hidden" }, spec);

  it("keeps state and changes the page", () => {
    expect(listHref("/x", s, { page: 5 })).toBe("/x?q=abc&lyrics=hidden&page=5");
  });

  it("resets to page 1 on any other change", () => {
    expect(listHref("/x", s, { sort: "title", dir: "asc" })).toBe("/x?q=abc&lyrics=hidden&sort=title&dir=asc");
    expect(listHref("/x", s, { filters: { lyrics: null } })).toBe("/x?q=abc");
    expect(listHref("/x", s, { per: 50 })).toBe("/x?q=abc&lyrics=hidden&per=50");
  });

  it("leaves defaults out", () => {
    expect(listHref("/x", listParams({}, spec))).toBe("/x");
  });
});

describe("pageWindow", () => {
  it("shows every page when there are few", () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("collapses long runs into gaps", () => {
    expect(pageWindow(10, 20)).toEqual([1, null, 9, 10, 11, null, 20]);
    expect(pageWindow(1, 20)).toEqual([1, 2, null, 20]);
    expect(pageWindow(20, 20)).toEqual([1, null, 19, 20]);
  });

  it("fills a one-page gap with the page", () => {
    expect(pageWindow(4, 20)).toEqual([1, 2, 3, 4, 5, null, 20]);
  });
});

describe("pageCount", () => {
  it("is at least one", () => {
    expect(pageCount(0, 25)).toBe(1);
    expect(pageCount(3108, 25)).toBe(125);
  });
});
