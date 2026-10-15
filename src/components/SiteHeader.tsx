import Link from "next/link";
import { HeaderSearch } from "./HeaderSearch";

const NAV = [
  { href: "/songs", label: "መዝሙሮች", sub: "Songs" },
  { href: "/artists", label: "ዘማርያን", sub: "Artists" },
  { href: "/categories", label: "ምድቦች", sub: "Themes" },
  { href: "/contribute", label: "አበርክት", sub: "Contribute" },
] as const;

export function SiteHeader() {
  return (
    <header className="border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-5xl items-baseline gap-8 px-5 py-4">
        <Link href="/" className="shrink-0">
          <span className="font-serif text-2xl font-bold tracking-tight">
            መዝሙር
          </span>
          <span className="ml-2 text-xs uppercase tracking-[0.2em] text-muted">
            Mezmur
          </span>
        </Link>
        <nav className="hidden flex-1 items-baseline gap-6 sm:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group text-sm text-ink hover:text-accent"
            >
              {item.label}
              <span className="ml-1 text-xs text-muted group-hover:text-accent-soft">
                {item.sub}
              </span>
            </Link>
          ))}
        </nav>
        <div className="ml-auto w-full max-w-50 sm:max-w-56">
          <HeaderSearch />
        </div>
      </div>
      <nav className="flex items-center gap-5 overflow-x-auto border-t border-rule px-5 py-2 sm:hidden">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="whitespace-nowrap text-sm hover:text-accent"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
