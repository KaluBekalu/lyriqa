/**
 * URL state for the admin tables (songs, artists, albums): search, page,
 * page size, sort and filters all live in the query string, so a view can be
 * bookmarked or shared and the pages stay server-rendered.
 */

export const PER_PAGE = [25, 50, 100] as const;
const DEFAULT_PER = PER_PAGE[0];

export type Dir = "asc" | "desc";
type SearchParams = Record<string, string | string[] | undefined>;

export type ListSpec = {
  sorts: readonly string[];
  defaultSort: string;
  defaultDir: Dir;
  /** Filter key → allowed values; `null` accepts any non-empty value (e.g. a language code). */
  filters?: Record<string, readonly string[] | null>;
};

export type ListState = {
  q: string;
  page: number;
  per: number;
  sort: string;
  dir: Dir;
  filters: Record<string, string>;
  spec: ListSpec;
};

const str = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim() : "");

export function listParams(sp: SearchParams, spec: ListSpec): ListState {
  const page = Number(str(sp.page));
  const per = Number(str(sp.per));
  const sort = str(sp.sort);
  const dir = str(sp.dir);
  const filters: Record<string, string> = {};
  for (const [key, allowed] of Object.entries(spec.filters ?? {})) {
    const v = str(sp[key]);
    if (v && (allowed === null || allowed.includes(v))) filters[key] = v;
  }
  return {
    q: str(sp.q),
    page: Number.isInteger(page) && page > 1 ? page : 1,
    per: (PER_PAGE as readonly number[]).includes(per) ? per : DEFAULT_PER,
    sort: spec.sorts.includes(sort) ? sort : spec.defaultSort,
    dir: dir === "asc" || dir === "desc" ? dir : spec.defaultDir,
    filters,
    spec,
  };
}

export type ListPatch = Partial<Pick<ListState, "q" | "page" | "per" | "sort" | "dir">> & {
  filters?: Record<string, string | null>;
};

/**
 * Href for the list with some state changed. Anything other than a page
 * change goes back to page 1; defaults are left out of the URL.
 */
export function listHref(path: string, s: ListState, patch: ListPatch = {}) {
  const filters = { ...s.filters };
  for (const [k, v] of Object.entries(patch.filters ?? {})) {
    if (v) filters[k] = v;
    else delete filters[k];
  }
  const next = {
    q: patch.q ?? s.q,
    per: patch.per ?? s.per,
    sort: patch.sort ?? s.sort,
    dir: patch.dir ?? s.dir,
    page: patch.page ?? (Object.keys(patch).length ? 1 : s.page),
  };
  const p = new URLSearchParams();
  if (next.q) p.set("q", next.q);
  for (const [k, v] of Object.entries(filters)) p.set(k, v);
  if (next.sort !== s.spec.defaultSort || next.dir !== s.spec.defaultDir) {
    p.set("sort", next.sort);
    p.set("dir", next.dir);
  }
  if (next.per !== DEFAULT_PER) p.set("per", String(next.per));
  if (next.page > 1) p.set("page", String(next.page));
  return p.size ? `${path}?${p}` : path;
}

export const pageCount = (total: number, per: number) => Math.max(1, Math.ceil(total / per));

/** Page numbers to show, with `null` for a gap: 1 … 4 5 6 … 20. */
export function pageWindow(page: number, pages: number, around = 1): (number | null)[] {
  const keep = new Set([1, pages]);
  for (let i = page - around; i <= page + around; i++) if (i >= 1 && i <= pages) keep.add(i);
  const sorted = [...keep].sort((a, b) => a - b);
  const out: (number | null)[] = [];
  for (const n of sorted) {
    const prev = out.at(-1);
    // A gap of exactly one page shows the page instead of "…".
    if (typeof prev === "number" && n - prev === 2) out.push(prev + 1);
    else if (typeof prev === "number" && n - prev > 2) out.push(null);
    out.push(n);
  }
  return out;
}
