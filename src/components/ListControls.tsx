import Link from "next/link";
import { useTranslations } from "next-intl";

/** Sort-alphabet toggle + page-size picker + search box for list pages.
 * Pure GET semantics: everything round-trips through the URL. */
export function ListControls({
  basePath,
  params,
  sort,
  pageSize,
  q,
  searchPlaceholder,
}: {
  basePath: string;
  params: Record<string, string>;
  sort: "geez" | "latin";
  pageSize: number;
  q: string;
  searchPlaceholder: string;
}) {
  const t = useTranslations("search");
  const qs = (over: Record<string, string | null>) => {
    const p = new URLSearchParams(params);
    for (const [k, v] of Object.entries(over)) {
      if (v === null) p.delete(k);
      else p.set(k, v);
    }
    const s = p.toString();
    return s ? `?${s}` : "";
  };

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <form action={basePath} className="min-w-56 flex-1">
        {Object.entries(params)
          .filter(([k]) => k !== "q" && k !== "page")
          .map(([k, v]) => (
            <input key={k} type="hidden" name={k} value={v} />
          ))}
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={searchPlaceholder}
          className="w-full border-[1.5px] border-ink bg-white/70 px-3 py-2 text-sm focus:border-accent focus:outline-none"
        />
      </form>

      <div className="flex items-center gap-1 text-sm" aria-label={t("sortAria")}>
        <span className="mr-1 text-xs text-muted">{t("sortLabel")}</span>
        <Link
          href={`${basePath}${qs({ sort: null, page: null })}`}
          className={`chip ${sort === "geez" ? "chip-active" : ""}`}
        >
          ሀ–ፐ
        </Link>
        <Link
          href={`${basePath}${qs({ sort: "latin", page: null })}`}
          className={`chip ${sort === "latin" ? "chip-active" : ""}`}
        >
          A–Z
        </Link>
      </div>

      <div className="flex items-center gap-1 text-sm" aria-label={t("pageSizeAria")}>
        <span className="mr-1 text-xs text-muted">{t("pageSizeLabel")}</span>
        {[25, 50, 100].map((n) => (
          <Link
            key={n}
            href={`${basePath}${qs({ size: n === 25 ? null : String(n), page: null })}`}
            className={`chip ${pageSize === n ? "chip-active" : ""}`}
          >
            {n}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function parsePageSize(v: unknown): number {
  const n = typeof v === "string" ? parseInt(v, 10) : 25;
  return [25, 50, 100].includes(n) ? n : 25;
}
