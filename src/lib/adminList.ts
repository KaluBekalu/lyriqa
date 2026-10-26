/** Rows per "page" on the admin lists; "Show more" adds this many. */
export const ADMIN_PAGE = 25;
const MAX_ROWS = 1000;

/** `?q=` and `?show=` from an admin list URL. */
export function listParams(sp: Record<string, string | string[] | undefined>) {
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const raw = Number(typeof sp.show === "string" ? sp.show : "");
  const show = Number.isInteger(raw) && raw > 0 ? Math.min(raw, MAX_ROWS) : ADMIN_PAGE;
  return { q, show };
}

/** Href for the next page, keeping the search. */
export function moreHref(path: string, q: string, show: number) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  p.set("show", String(show + ADMIN_PAGE));
  return `${path}?${p}`;
}
