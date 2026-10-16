import Link from "next/link";
import { HeaderSearch } from "./HeaderSearch";
import { FontSetting } from "./FontSetting";

const NAV = [
  { href: "/songs", label: "መዝሙሮች", sub: "Songs" },
  { href: "/artists", label: "ዘማርያን", sub: "Artists" },
  { href: "/categories", label: "ምድቦች", sub: "Themes" },
  { href: "/contribute", label: "አበርክት", sub: "Contribute" },
] as const;

export function SiteHeader() {
  return (
    <header className="bg-ink text-paper">
      <div className="mx-auto flex max-w-5xl items-center gap-8 px-5 py-4">
        <Link href="/" className="group shrink-0 leading-none">
          <span className="font-serif text-3xl font-bold tracking-tight text-paper group-hover:text-gold">
            Lyriqa
          </span>
          <span className="mt-1 block text-[0.7rem] uppercase tracking-[0.3em] text-gold">
            ሊሪቃ · የመዝሙር ግጥሞች
          </span>
        </Link>
        <nav className="hidden flex-1 items-center gap-6 sm:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group leading-tight hover:text-gold"
            >
              <span className="block text-sm font-medium">{item.label}</span>
              <span className="block text-[0.7rem] uppercase tracking-[0.15em] text-paper/60 group-hover:text-gold/70">
                {item.sub}
              </span>
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex w-full max-w-64 items-center gap-2 sm:max-w-72">
          <div className="flex-1">
            <HeaderSearch />
          </div>
          <FontSetting />
        </div>
      </div>
      <nav className="flex items-center gap-5 overflow-x-auto border-t border-paper/15 px-5 py-2 sm:hidden">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="whitespace-nowrap py-1.5 text-base hover:text-gold"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="band-telet" />
    </header>
  );
}
