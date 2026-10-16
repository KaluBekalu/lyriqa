"use client";

import { useEffect, useRef, useState } from "react";

type Peek = {
  title: string;
  artistName: string;
  hidden: boolean;
  lines: { text: string; chorus: boolean }[];
  more: boolean;
};

// simple client-side cache so re-hovers don't refetch
const cache = new Map<string, Peek>();

/** Wrap a song link: hovering shows a floating preview of the lyrics. */
export function SongPeek({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  const [peek, setPeek] = useState<Peek | null>(null);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abort = useRef<AbortController | null>(null);

  function enter() {
    timer.current = setTimeout(async () => {
      const cached = cache.get(slug);
      if (cached) {
        setPeek(cached);
        setOpen(true);
        return;
      }
      abort.current?.abort();
      const ctrl = new AbortController();
      abort.current = ctrl;
      try {
        const res = await fetch(`/api/peek?slug=${encodeURIComponent(slug)}`, {
          signal: ctrl.signal,
        });
        if (!res.ok) return;
        const data: Peek = await res.json();
        cache.set(slug, data);
        setPeek(data);
        setOpen(true);
      } catch {
        /* aborted */
      }
    }, 350);
  }

  function leave() {
    if (timer.current) clearTimeout(timer.current);
    abort.current?.abort();
    setOpen(false);
  }

  useEffect(() => () => leave(), []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      {children}
      {open && peek && (
        <span
          role="tooltip"
          className="pointer-events-none absolute left-0 top-full z-30 mt-2 block w-80 max-w-[80vw] border-[1.5px] border-ink bg-paper p-4 text-left"
          style={{ boxShadow: "4px 4px 0 var(--ink)" }}
        >
          <span className="mb-2 block border-b border-rule pb-1.5 font-serif text-sm font-semibold">
            {peek.title}
            <span className="ml-2 font-sans text-xs font-normal text-muted">
              {peek.artistName}
            </span>
          </span>
          {peek.hidden ? (
            <span className="block text-sm text-muted">
              ግጥሙ ገና አልታተመም — ዝርዝሩን ለማየት ይጫኑ
            </span>
          ) : (
            <>
              {peek.lines.map((l, i) => (
                <span
                  key={i}
                  className={`block truncate font-serif text-sm leading-7 ${
                    l.chorus ? "italic text-accent" : ""
                  }`}
                >
                  {l.text}
                </span>
              ))}
              {peek.more && (
                <span className="mt-1 block text-xs text-muted">⋯ ተጨማሪ ለማንበብ ይጫኑ</span>
              )}
            </>
          )}
        </span>
      )}
    </span>
  );
}
