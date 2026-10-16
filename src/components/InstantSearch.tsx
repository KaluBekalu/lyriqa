"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Results = {
  songs: { slug: string; title: string; titleLatin: string | null; artistName: string }[];
  artists: { slug: string; name: string; nameLatin: string }[];
  albums: { slug: string; title: string; artistName: string }[];
};

const EMPTY: Results = { songs: [], artists: [], albums: [] };

export function InstantSearch({
  compact = false,
  autoFocus = false,
}: {
  compact?: boolean;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Results>(EMPTY);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults(EMPTY);
      setOpen(false);
      return;
    }
    const t = setTimeout(async () => {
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
          setOpen(true);
          setActive(-1);
        }
      } catch {
        /* aborted or offline — keep previous results */
      }
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // "/" anywhere focuses the nearest search box (common reader pattern)
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable) return;
      e.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const flat = [
    ...results.songs.map((s) => ({ href: `/songs/${s.slug}`, key: `s-${s.slug}` })),
    ...results.artists.map((a) => ({ href: `/artists/${a.slug}`, key: `a-${a.slug}` })),
    ...results.albums.map((a) => ({ href: `/albums/${a.slug}`, key: `al-${a.slug}` })),
  ];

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

  let flatIndex = -1;
  const rowClass = (i: number) =>
    `block px-4 py-2 text-sm ${i === active ? "bg-paper-deep text-accent" : ""}`;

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
        placeholder={compact ? "ፈልግ ( / )" : "መዝሙር፣ ዘማሪ ወይም ግጥም ይፈልጉ… (Ge'ez or Latin)"}
        className={
          compact
            ? "w-full border border-paper/30 bg-paper/10 px-3 py-1.5 text-sm text-paper placeholder:text-paper/50 focus:border-gold focus:outline-none"
            : "w-full border-[1.5px] border-ink bg-white/70 px-5 py-4 text-lg text-ink placeholder:text-muted focus:border-accent focus:outline-none"
        }
        style={compact ? undefined : { boxShadow: "3px 3px 0 var(--ink)" }}
        aria-label="Search"
      />
      {open && flat.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-96 overflow-y-auto border border-rule bg-paper shadow-none">
          {results.songs.length > 0 && (
            <div>
              <p className="border-b border-rule px-4 pb-1 pt-2 text-[0.65rem] uppercase tracking-[0.2em] text-muted">
                መዝሙሮች
              </p>
              {results.songs.map((s) => {
                flatIndex++;
                const i = flatIndex;
                return (
                  <Link
                    key={`s-${s.slug}`}
                    href={`/songs/${s.slug}`}
                    className={rowClass(i)}
                    onClick={() => setOpen(false)}
                  >
                    <span className="font-serif">{s.title}</span>
                    <span className="ml-2 text-muted">{s.artistName}</span>
                  </Link>
                );
              })}
            </div>
          )}
          {results.artists.length > 0 && (
            <div>
              <p className="border-b border-rule px-4 pb-1 pt-2 text-[0.65rem] uppercase tracking-[0.2em] text-muted">
                ዘማርያን
              </p>
              {results.artists.map((a) => {
                flatIndex++;
                const i = flatIndex;
                return (
                  <Link
                    key={`a-${a.slug}`}
                    href={`/artists/${a.slug}`}
                    className={rowClass(i)}
                    onClick={() => setOpen(false)}
                  >
                    {a.name} <span className="text-muted">{a.nameLatin}</span>
                  </Link>
                );
              })}
            </div>
          )}
          {results.albums.length > 0 && (
            <div>
              <p className="border-b border-rule px-4 pb-1 pt-2 text-[0.65rem] uppercase tracking-[0.2em] text-muted">
                አልበሞች
              </p>
              {results.albums.map((a) => {
                flatIndex++;
                const i = flatIndex;
                return (
                  <Link
                    key={`al-${a.slug}`}
                    href={`/albums/${a.slug}`}
                    className={rowClass(i)}
                    onClick={() => setOpen(false)}
                  >
                    {a.title} <span className="text-muted">{a.artistName}</span>
                  </Link>
                );
              })}
            </div>
          )}
          <Link
            href={`/search?q=${encodeURIComponent(q.trim())}`}
            onClick={() => setOpen(false)}
            className="block border-t border-rule px-4 py-2.5 text-sm font-medium text-accent hover:bg-paper-deep"
          >
            ሁሉንም ውጤቶች ይመልከቱ →
          </Link>
        </div>
      )}
    </div>
  );
}
