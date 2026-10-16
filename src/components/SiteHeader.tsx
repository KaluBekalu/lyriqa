"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { HeaderSearch } from "./HeaderSearch";
import { FontSetting } from "./FontSetting";
import { LocaleToggle } from "./LocaleToggle";

const STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
};

// Minimal letterpress-style line icons (not emojis) for the condensed bar.
const ICONS = {
  songs: (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" {...STROKE}>
      <path d="M9 18V6l11-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </svg>
  ),
  artists: (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" {...STROKE}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-4 5-5.5 8-5.5s6.5 1.5 8 5.5" />
    </svg>
  ),
  themes: (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" {...STROKE}>
      <path d="M3 11.5 11.5 3H21v9.5L12.5 21 3 11.5Z" />
      <circle cx="16" cy="8" r="1.4" />
    </svg>
  ),
  contribute: (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" {...STROKE}>
      <path d="M4 20l1.5-5L17 3.5 20.5 7 9 18.5 4 20Z" />
      <path d="M14.5 6 18 9.5" />
    </svg>
  ),
} as const;

const NAV = [
  { href: "/songs", key: "songs", subKey: "songsSub", icon: "songs" },
  { href: "/artists", key: "artists", subKey: "artistsSub", icon: "artists" },
  { href: "/categories", key: "themes", subKey: "themesSub", icon: "themes" },
  { href: "/contribute", key: "contribute", subKey: "contributeSub", icon: "contribute" },
] as const;

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const t = useTranslations("nav");
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    let raf = 0;
    function onScroll() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        // hysteresis: the shrink itself changes page height, so enter/exit
        // thresholds must be further apart than the height delta or the
        // header oscillates at the boundary
        setScrolled((prev) => (prev ? y > 40 : y > 140));
      });
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-ink text-paper">
      <div
        className={`mx-auto flex max-w-5xl items-center gap-6 px-5 transition-[padding] duration-200 ${
          scrolled ? "py-1.5" : "py-4"
        }`}
      >
        <Link href="/" className="group shrink-0 leading-none">
          <span
            className={`font-serif font-bold tracking-tight text-paper transition-all duration-200 group-hover:text-gold ${
              scrolled ? "text-xl" : "text-3xl"
            }`}
          >
            Lyriqa
          </span>
          {!scrolled && (
            <span className="mt-1 block text-[0.7rem] uppercase tracking-[0.3em] text-gold">
              {t("tagline")}
            </span>
          )}
        </Link>

        <nav
          className={`hidden items-center sm:flex ${scrolled ? "gap-4" : "gap-6"}`}
        >
          {NAV.map((item) =>
            scrolled ? (
              <Link
                key={item.href}
                href={item.href}
                className={`p-1 hover:text-gold ${isActive(item.href) ? "text-gold" : "text-paper/80"}`}
                aria-current={isActive(item.href) ? "page" : undefined}
                aria-label={`${t(item.key)} · ${t(item.subKey)}`}
                title={`${t(item.key)} · ${t(item.subKey)}`}
              >
                {ICONS[item.icon]}
              </Link>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={`group leading-tight hover:text-gold ${isActive(item.href) ? "text-gold" : ""}`}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                <span className={`block text-sm font-medium ${isActive(item.href) ? "border-b-2 border-gold pb-0.5" : ""}`}>{t(item.key)}</span>
                <span className="block text-[0.7rem] uppercase tracking-[0.15em] text-paper/60 group-hover:text-gold/70">
                  {t(item.subKey)}
                </span>
              </Link>
            )
          )}
        </nav>

        <div
          className={`ml-auto flex items-center gap-2 transition-all duration-200 ${
            scrolled ? "w-full max-w-48 sm:max-w-52" : "w-full max-w-64 sm:max-w-72"
          }`}
        >
          <div className="flex-1">
            <HeaderSearch />
          </div>
          {!scrolled && <FontSetting />}
          <LocaleToggle />
        </div>
      </div>

      {/* mobile label nav — hidden once condensed (icons hit sm+ nav) */}
      {!scrolled && (
        <nav className="flex items-center gap-5 overflow-x-auto border-t border-paper/15 px-5 py-2 sm:hidden">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap py-1.5 text-base hover:text-gold ${isActive(item.href) ? "text-gold underline underline-offset-4" : ""}`}
              aria-current={isActive(item.href) ? "page" : undefined}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>
      )}
      {scrolled && (
        <nav className="flex items-center justify-around border-t border-paper/15 px-5 py-1 sm:hidden">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`p-1 hover:text-gold ${isActive(item.href) ? "text-gold" : "text-paper/80"}`}
              aria-current={isActive(item.href) ? "page" : undefined}
              aria-label={`${t(item.key)} · ${t(item.subKey)}`}
            >
              {ICONS[item.icon]}
            </Link>
          ))}
        </nav>
      )}
      <div
        className="band-telet transition-[height] duration-200"
        style={{ height: scrolled ? 3 : 6 }}
      />
    </header>
  );
}
