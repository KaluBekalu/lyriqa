"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

type Peek = {
  title: string;
  artistName: string;
  hidden: boolean;
  lines: { text: string; chorus: boolean }[];
  more: boolean;
};

// simple client-side cache so re-hovers don't refetch
const cache = new Map<string, Peek>();

const GAP = 18; // distance from the pointer

/**
 * Wrap a song link: hovering shows a floating lyric preview. The card is
 * mounted AWAY from the pointer — right/left and below/above flip based on
 * which viewport quadrant the mouse is in, so it never sits under the cursor
 * or covers the rows the user is scanning toward.
 */
export function SongPeek({
  slug,
  children,
  className,
}: {
  slug: string;
  children: React.ReactNode;
  className?: string;
}) {
  const t = useTranslations("song");
  const [peek, setPeek] = useState<Peek | null>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const cardRef = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abort = useRef<AbortController | null>(null);

  function enter(e: React.MouseEvent) {
    mouse.current = { x: e.clientX, y: e.clientY };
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

  function track(e: React.MouseEvent) {
    if (!open) mouse.current = { x: e.clientX, y: e.clientY };
  }

  function leave() {
    if (timer.current) clearTimeout(timer.current);
    abort.current?.abort();
    setOpen(false);
    setPos(null);
  }

  // place after render, when the card's real size is measurable
  useLayoutEffect(() => {
    if (!open || !cardRef.current) return;
    const { width: w, height: h } = cardRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const { x, y } = mouse.current;

    // horizontal: open on the side with more room, offset from the pointer
    let left = x < vw / 2 ? x + GAP : x - GAP - w;
    // vertical: below the pointer in the top half, above it in the bottom half
    let top = y < vh / 2 ? y + GAP : y - GAP - h;

    left = Math.max(8, Math.min(left, vw - w - 8));
    top = Math.max(8, Math.min(top, vh - h - 8));
    setPos({ left, top });
  }, [open, peek]);

  return (
    <span className={className} onMouseEnter={enter} onMouseMove={track} onMouseLeave={leave}>
      {children}
      {open && peek && (
        <span
          ref={cardRef}
          role="tooltip"
          className="pointer-events-none fixed z-30 block w-80 max-w-[80vw] border-[1.5px] border-ink bg-paper p-4 text-left"
          style={{
            boxShadow: "4px 4px 0 var(--ink)",
            left: pos?.left ?? -9999,
            top: pos?.top ?? -9999,
            visibility: pos ? "visible" : "hidden",
          }}
        >
          <span className="mb-2 block border-b border-rule pb-1.5 font-serif text-sm font-semibold">
            {peek.title}
            <span className="ml-2 font-sans text-xs font-normal text-muted">
              {peek.artistName}
            </span>
          </span>
          {peek.hidden ? (
            <span className="block text-sm text-muted">
              {t("peekHidden")}
            </span>
          ) : (
            <>
              {peek.lines.map((l, i) => (
                <span
                  key={i}
                  className={`block break-words font-serif text-sm leading-6 ${
                    l.chorus ? "italic text-accent" : ""
                  }`}
                >
                  {l.text}
                </span>
              ))}
              {peek.more && (
                <span className="mt-1 block text-xs text-muted">
                  {t("peekMore")}
                </span>
              )}
            </>
          )}
        </span>
      )}
    </span>
  );
}
