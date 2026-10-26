import Link from "next/link";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { PER_PAGE, listHref, pageCount, pageWindow, type Dir, type ListState } from "@/lib/adminList";
import { AdminSearch } from "./AdminSearch";
import { ListMemory } from "./ListMemory";
import { BulkProvider, RowCheck, SelectAll } from "./Bulk";

/** Hide a column below a breakpoint so the table fits a phone. */
type Hide = "sm" | "md";
const hideClass = (hide?: Hide) => (hide === "sm" ? "hidden sm:table-cell" : hide === "md" ? "hidden md:table-cell" : "");

export type Column = {
  label: string;
  /** Sort key from the page's ListSpec; omit for an unsortable column. */
  sort?: string;
  /** Direction on first click: text sorts A→Z, counts and dates newest/largest first. */
  firstDir?: Dir;
  align?: "right";
  hide?: Hide;
  className?: string;
};

export type FilterGroup = {
  key: string;
  label: string;
  options: { value: string; label: string }[];
};

/**
 * Shared frame for the admin tables: heading with the total, "+ New", live
 * search, filter chips, a sortable table, and numbered pages.
 */
export async function AdminList({
  heading,
  addHref,
  addLabel,
  searchPlaceholder,
  path,
  state,
  total,
  grandTotal,
  columns,
  filters = [],
  bulk,
  children,
}: {
  heading: string;
  addHref: string;
  addLabel: string;
  searchPlaceholder: string;
  path: string;
  state: ListState;
  /** Rows matching the search and filters. */
  total: number;
  /** Rows in the table with nothing applied, for the heading. */
  grandTotal: number;
  columns: Column[];
  filters?: FilterGroup[];
  /** Row ids on this page plus the action bar; turns on the checkbox column. */
  bulk?: { ids: string[]; bar: ReactNode };
  children: ReactNode;
}) {
  const t = await getTranslations("admin.list");
  const pages = pageCount(total, state.per);
  const page = Math.min(state.page, pages);
  const from = total === 0 ? 0 : (page - 1) * state.per + 1;
  const to = Math.min(page * state.per, total);
  const narrowed = Boolean(state.q) || Object.keys(state.filters).length > 0;

  return (
    <ListMemory path={path}>
      <BulkProvider ids={bulk?.ids ?? []}>
        <div className="max-w-5xl">
          <div className="rule-double flex items-baseline gap-3">
            <h1 className="font-serif text-3xl font-bold">{heading}</h1>
            <span className="text-sm tabular-nums text-muted">{grandTotal.toLocaleString()}</span>
            <Link href={addHref} className="btn btn-primary ml-auto">
              {addLabel}
            </Link>
          </div>

          <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
            <div className="lg:w-80 lg:shrink-0">
              <AdminSearch initial={state.q} placeholder={searchPlaceholder} clearLabel={t("clear")} />
            </div>
            {filters.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 lg:ml-auto lg:justify-end">
                {filters.map((g) => (
                  <FilterRow key={g.key} group={g} path={path} state={state} allLabel={t("all")} />
                ))}
                {narrowed && (
                  <Link
                    href={path}
                    scroll={false}
                    className="inline-flex items-center gap-1.5 border-[1.5px] border-accent px-2.5 py-1 text-xs leading-none text-accent transition-colors hover:bg-accent hover:text-paper"
                  >
                    <span aria-hidden className="text-sm leading-none">×</span>
                    {t("reset")}
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs text-muted" aria-live="polite">
            <span>
              {total === 0
                ? narrowed
                  ? state.q
                    ? t("noMatch", { q: state.q })
                    : t("noMatchFilters")
                  : t("empty")
                : state.q
                  ? t("rangeMatches", { from: from.toLocaleString(), to: to.toLocaleString(), total: total.toLocaleString(), q: state.q })
                  : t("range", { from: from.toLocaleString(), to: to.toLocaleString(), total: total.toLocaleString() })}
            </span>
          </div>

          <div className="mt-2 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-y-[1.5px] border-ink">
                  {bulk && (
                    <th scope="col" className="w-8 px-2 py-2">
                      <SelectAll label={t("selectAll")} />
                    </th>
                  )}
                  {columns.map((c) => (
                    <th
                      key={c.label}
                      scope="col"
                      aria-sort={c.sort && c.sort === state.sort ? (state.dir === "asc" ? "ascending" : "descending") : undefined}
                      className={`whitespace-nowrap px-2 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted ${c.align === "right" ? "text-right" : ""} ${hideClass(c.hide)} ${c.className ?? ""}`}
                    >
                      {c.sort ? <SortLink column={c} path={path} state={state} /> : c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>{children}</tbody>
            </table>
          </div>

          {bulk?.bar}

        <Pager path={path} state={state} page={page} pages={pages} total={total} t={t} />
        </div>
      </BulkProvider>
    </ListMemory>
  );
}

function SortLink({ column, path, state }: { column: Column; path: string; state: ListState }) {
  const active = column.sort === state.sort;
  const dir: Dir = active ? (state.dir === "asc" ? "desc" : "asc") : (column.firstDir ?? "asc");
  return (
    <Link
      href={listHref(path, state, { sort: column.sort, dir })}
      scroll={false}
      className={`inline-flex items-center gap-1 hover:text-accent ${active ? "text-ink" : ""} ${column.align === "right" ? "flex-row-reverse" : ""}`}
    >
      {column.label}
      <span aria-hidden className={`text-[0.6rem] ${active ? "text-accent" : "opacity-0"}`}>
        {active && state.dir === "asc" ? "▲" : "▼"}
      </span>
    </Link>
  );
}

function FilterRow({ group, path, state, allLabel }: { group: FilterGroup; path: string; state: ListState; allLabel: string }) {
  const current = state.filters[group.key];
  const chip = (label: string, value: string | null) => {
    const on = (current ?? null) === value;
    return (
      <Link
        key={value ?? "all"}
        href={listHref(path, state, { filters: { [group.key]: value } })}
        scroll={false}
        aria-current={on ? "true" : undefined}
        className={`-ml-[1.5px] whitespace-nowrap border-[1.5px] px-2 py-1 text-xs leading-none transition-colors first-of-type:ml-0 ${
          on ? "relative z-10 border-ink bg-ink text-paper" : "border-rule text-muted hover:relative hover:z-10 hover:border-ink hover:text-ink"
        }`}
      >
        {label}
      </Link>
    );
  };
  return (
    <div role="group" aria-label={group.label} className="flex items-center gap-2">
      <span className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted">{group.label}</span>
      <span className="flex">
        {chip(allLabel, null)}
        {group.options.map((o) => chip(o.label, o.value))}
      </span>
    </div>
  );
}

function Pager({
  path,
  state,
  page,
  pages,
  total,
  t,
}: {
  path: string;
  state: ListState;
  page: number;
  pages: number;
  total: number;
  t: Awaited<ReturnType<typeof getTranslations<"admin.list">>>;
}) {
  if (total <= PER_PAGE[0]) return null;
  const box = "flex h-8 min-w-8 items-center justify-center border-[1.5px] px-2 text-xs tabular-nums";
  const step = (label: string, to: number, disabled: boolean) =>
    disabled ? (
      <span className={`${box} border-rule text-muted/50`}>{label}</span>
    ) : (
      <Link href={listHref(path, state, { page: to })} scroll={false} className={`${box} border-ink hover:bg-ink hover:text-paper`}>
        {label}
      </Link>
    );

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
      <nav aria-label={t("pages")} className="flex flex-wrap items-center gap-1">
        {step(`‹ ${t("prev")}`, page - 1, page <= 1)}
        {pageWindow(page, pages).map((n, i) =>
          n === null ? (
            <span key={`gap${i}`} className="px-1 text-muted">
              …
            </span>
          ) : n === page ? (
            <span key={n} aria-current="page" className={`${box} border-ink bg-ink text-paper shadow-[2px_2px_0_var(--accent)]`}>
              {n}
            </span>
          ) : (
            <Link key={n} href={listHref(path, state, { page: n })} scroll={false} className={`${box} border-rule hover:border-ink`}>
              {n}
            </Link>
          ),
        )}
        {step(`${t("next")} ›`, page + 1, page >= pages)}
      </nav>
      <div className="flex items-center gap-1.5 text-xs text-muted">
        <span className="mr-1">{t("perPage")}</span>
        {PER_PAGE.map((n) =>
          n === state.per ? (
            <span key={n} className="border-b-2 border-accent px-1 font-semibold text-ink">
              {n}
            </span>
          ) : (
            <Link key={n} href={listHref(path, state, { per: n })} scroll={false} className="px-1 hover:text-accent">
              {n}
            </Link>
          ),
        )}
      </div>
    </div>
  );
}

/**
 * A table row whose first cell holds the link. The link's ::after covers the
 * whole row, so clicking anywhere opens the item and the markup stays a real table.
 */
export function AdminRow({
  href,
  label,
  select,
  children,
}: {
  href: string;
  label: ReactNode;
  /** Adds the row's checkbox when the list has bulk actions. */
  select?: { id: string; label: string };
  children?: ReactNode;
}) {
  return (
    <tr className="row-hover group relative border-b border-rule align-middle has-[:checked]:bg-gold/10">
      {select && (
        <td className="w-8 px-2 py-2.5">
          <RowCheck id={select.id} label={select.label} />
        </td>
      )}
      <td className="px-2 py-2.5">
        <Link href={href} className="block min-w-0 after:absolute after:inset-0 after:content-[''] group-hover:text-accent">
          {label}
        </Link>
      </td>
      {children}
    </tr>
  );
}

export function Cell({ children, align, hide, className }: { children?: ReactNode; align?: "right"; hide?: Hide; className?: string }) {
  return (
    <td className={`px-2 py-2.5 ${align === "right" ? "text-right tabular-nums" : ""} ${hideClass(hide)} ${className ?? ""}`}>
      {children}
    </td>
  );
}
