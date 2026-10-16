"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "ዳሽቦርድ", exact: true },
  { href: "/admin/submissions", label: "ገቢ አስተዋጽዎች", exact: false },
  { href: "/admin/songs", label: "መዝሙሮች", exact: false },
  { href: "/admin/artists", label: "ዘማርያን", exact: false },
  { href: "/admin/categories", label: "ምድቦች", exact: false },
] as const;

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-4 text-sm">
      {LINKS.map((l) => {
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
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
