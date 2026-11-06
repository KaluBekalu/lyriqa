"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { TypeBadge, NoLyricsBadge } from "./badges";
import { track } from "@/lib/analytics";
import { EVENTS } from "@lyriqa/core";

type Results = {
  songs: {
    slug: string;
    title: string;
    titleLatin: string | null;
    artistName: string;
    lyricsVisible: boolean;
  }[];
  artists: { slug: string; name: string; nameLatin: string; songCount: number }[];
  albums: { slug: string; title: string; year: number | null; artistName: string }[];
};

const EMPTY: Results = { songs: [], artists: [], albums: [] };

export function InstantSearch({
  compact = false,
  autoFocus = false,
}: {
  compact?: boolean;
  autoFocus?: boolean;
}) {
  const t = useTranslations("search");
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Results>(EMPTY);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults(EMPTY);
      setOpen(false);
      return;
    }
    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
          signal: ctrl.signal,
        });
        if (res.ok) {
          const data: Results = await res.json();
          setResults(data);
          track(EVENTS.searched, {
            query: q.trim(),
            songs: data.songs.length,
            artists: data.artists.length,
            albums: data.albums.length,
          });
          setOpen(true);
          setActive(-1);
        }
      } catch {
        /* aborted or offline — keep previous results */
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [q]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // "/" anywhere focuses the nearest search box (common reader pattern)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
        return;
      e.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Artist hits lead when present — an artist-name query should surface the
  // artist page first, not eight of their songs.
  const sections: Array<{
    heading: string;
    rows: Array<{ href: string; key: string; node: React.ReactNode }>;
  }> = [];

  if (results.artists.length > 0) {
    sections.push({
      heading: t("headingArtists"),
      rows: results.artists.map((a) => ({
        href: `/artists/${a.slug}`,
        key: `ar-${a.slug}`,
        node: (
          <>
            <TypeBadge kind="artist" />
            <span className="truncate font-medium">{a.name}</span>
            <span className="truncate text-xs text-muted">{a.nameLatin}</span>
            <span className="ml-auto shrink-0 text-xs text-muted">
              {t("songCount", { count: a.songCount })}
            </span>
          </>
        ),
      })),
    });
  }
  if (results.songs.length > 0) {
    sections.push({
      heading: t("headingSongs"),
      rows: results.songs.map((s) => ({
        href: `/songs/${s.slug}`,
        key: `s-${s.slug}`,
        node: (
          <>
            <TypeBadge kind="song" />
            <span className="truncate font-serif">{s.title}</span>
            {!s.lyricsVisible && <NoLyricsBadge />}
            <span className="ml-auto shrink-0 text-xs text-muted">
              {s.artistName}
            </span>
          </>
        ),
      })),
    });
  }
  if (results.albums.length > 0) {
    sections.push({
      heading: t("headingAlbums"),
      rows: results.albums.map((a) => ({
        href: `/albums/${a.slug}`,
        key: `al-${a.slug}`,
        node: (
          <>
            <TypeBadge kind="album" />
            <span className="truncate font-serif">{a.title}</span>
            {a.year && (
              <span className="shrink-0 text-xs text-muted">{a.year}</span>
            )}
            <span className="ml-auto shrink-0 text-xs text-muted">
              {a.artistName}
            </span>
          </>
        ),
      })),
    });
  }

  const flat = sections.flatMap((s) => s.rows);

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((v) => Math.min(v + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((v) => Math.max(v - 1, -1));
    } else if (e.key === "Enter") {
      if (active >= 0 && flat[active]) {
        router.push(flat[active].href);
      } else if (q.trim()) {
        router.push(`/search?q=${encodeURIComponent(q.trim())}`);
      }
      setOpen(false);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  let i = -1;

  return (
    <div ref={boxRef} className="relative">
      <input
        ref={inputRef}
        type="search"
        value={q}
        autoFocus={autoFocus}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => q.trim().length >= 2 && setOpen(true)}
        placeholder={compact ? t("placeholderCompact") : t("placeholder")}
        className={
          compact
            ? "w-full border border-paper/30 bg-paper/10 px-3 py-1.5 text-sm text-paper placeholder:text-paper/50 focus:border-gold focus:outline-none"
            : "w-full border-[1.5px] border-ink bg-white/70 px-5 py-4 font-serif text-lg text-ink placeholder:text-muted focus:border-accent focus:outline-none"
        }
        style={compact ? undefined : { boxShadow: "3px 3px 0 var(--ink)" }}
        aria-label={t("ariaLabel")}
      />
      {open && flat.length > 0 && (
        <div
          className={`absolute top-full z-20 mt-1 max-h-96 overflow-y-auto border border-rule bg-paper text-left text-ink ${
            compact
              ? "right-0 w-[26rem] max-w-[calc(100vw-2rem)]"
              : "left-0 right-0"
          }`}
        >
          {sections.map((section) => (
            <div key={section.heading}>
              <p className="border-b border-rule bg-paper-deep/50 px-3 pb-1 pt-2 text-[0.65rem] uppercase tracking-[0.2em] text-muted">
                {section.heading}
              </p>
              {section.rows.map((row) => {
                i++;
                const idx = i;
                return (
                  <Link
                    key={row.key}
                    href={row.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2 text-sm ${
                      idx === active ? "bg-paper-deep text-accent" : ""
                    }`}
                  >
                    {row.node}
                  </Link>
                );
              })}
            </div>
          ))}
          <Link
            href={`/search?q=${encodeURIComponent(q.trim())}`}
            onClick={() => setOpen(false)}
            className="block border-t border-rule px-3 py-2.5 text-sm font-medium text-accent hover:bg-paper-deep"
          >
            {t("viewAll")}
          </Link>
        </div>
      )}
    </div>
  );
}
