import Link from "next/link";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { moreHref } from "@/lib/adminList";
import { AdminSearch } from "./AdminSearch";

/**
 * Shared frame for the admin lists (songs, artists, albums): heading with the
 * total, the "+ New" button, a live search, the rows, and "Show more".
 */
export async function AdminList({
  heading,
  addHref,
  addLabel,
  searchPlaceholder,
  path,
  q,
  show,
  total,
  shownCount,
  children,
}: {
  heading: string;
  addHref: string;
  addLabel: string;
  searchPlaceholder: string;
  path: string;
  q: string;
  show: number;
  /** Rows matching the search (or all rows when there's no search). */
  total: number;
  shownCount: number;
  children: ReactNode;
}) {
  const t = await getTranslations("admin.list");
  return (
    <div className="max-w-3xl">
      <div className="rule-double flex items-baseline gap-3">
        <h1 className="font-serif text-3xl font-bold">{heading}</h1>
        <span className="text-sm tabular-nums text-muted">{total.toLocaleString()}</span>
        <Link href={addHref} className="btn btn-primary ml-auto">
          {addLabel}
        </Link>
      </div>

      <div className="mt-6">
        <AdminSearch initial={q} placeholder={searchPlaceholder} clearLabel={t("clear")} />
        <p className="mt-3 text-xs text-muted" aria-live="polite">
          {total === 0
            ? q
              ? t("noMatch", { q })
              : t("empty")
            : q
              ? t("showingMatches", { shown: shownCount, total, q })
              : t("showing", { shown: shownCount, total })}
        </p>
      </div>

      <ul className="mt-2 border-t-[1.5px] border-ink">{children}</ul>

      {shownCount < total && (
        <div className="mt-6 flex items-center gap-4">
          <Link href={moreHref(path, q, show)} scroll={false} className="btn">
            {t("showMore", { n: Math.min(25, total - shownCount) })}
          </Link>
          <span className="text-xs text-muted">{t("remaining", { n: total - shownCount })}</span>
        </div>
      )}
    </div>
  );
}

/** One linked row: main text on the left, quiet meta on the right. */
export function AdminRow({ href, children, meta }: { href: string; children: ReactNode; meta?: ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="row-hover group flex items-baseline justify-between gap-4 border-b border-rule px-2 py-3"
      >
        <span className="min-w-0 group-hover:text-accent">{children}</span>
        {meta && <span className="shrink-0 text-right text-xs text-muted">{meta}</span>}
      </Link>
    </li>
  );
}
