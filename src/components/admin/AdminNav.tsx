"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

const HREFS = [
  { href: "/admin", exact: true, key: "dashboard" },
  { href: "/admin/submissions", exact: false, key: "submissions" },
  { href: "/admin/songs", exact: false, key: "songs" },
  { href: "/admin/albums", exact: false, key: "albums" },
  { href: "/admin/artists", exact: false, key: "artists" },
  { href: "/admin/categories", exact: false, key: "categories" },
  { href: "/admin/languages", exact: false, key: "languages" },
] as const;

export function AdminNav() {
  const pathname = usePathname();
  const t = useTranslations("admin.nav");
  return (
    <nav className="flex flex-wrap gap-4 text-sm">
      {HREFS.map((l) => {
        const active = l.exact
          ? pathname === l.href
          : pathname === l.href || pathname.startsWith(`${l.href}/`);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={
              active
                ? "-mb-[14px] border-b-[3px] border-accent pb-[11px] font-semibold text-accent"
                : "hover:text-accent"
            }
          >
            {t(l.key)}
          </Link>
        );
      })}
    </nav>
  );
}
