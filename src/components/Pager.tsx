import Link from "next/link";
import { useTranslations } from "next-intl";

/** Letterpress pagination: ← prev · page X of N · next → */
export function Pager({ page, total, pageSize, basePath, params = {} }: {
  page: number; total: number; pageSize: number; basePath: string;
  params?: Record<string, string>;
}) {
  const t = useTranslations("pager");
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;

  const href = (p: number) => {
    const sp = new URLSearchParams(params);
    if (p > 1) sp.set("page", String(p));
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  return (
    <nav className="mt-8 flex items-center justify-between gap-4" aria-label={t("ariaLabel")}>
      {page > 1 ? (
        <Link href={href(page - 1)} className="btn">← {t("prev")}</Link>
      ) : (
        <span className="btn opacity-30" aria-disabled>← {t("prev")}</span>
      )}
      <span className="text-sm text-muted">
        {t.rich("pageOf", {
          page: () => <b className="text-ink">{page}</b>,
          pages: () => <>{pages}</>,
        })}
      </span>
      {page < pages ? (
        <Link href={href(page + 1)} className="btn">{t("next")} →</Link>
      ) : (
        <span className="btn opacity-30" aria-disabled>{t("next")} →</span>
      )}
    </nav>
  );
}

export function parsePage(v: unknown): number {
  const n = typeof v === "string" ? parseInt(v, 10) : 1;
  return Number.isFinite(n) && n > 0 ? n : 1;
}
