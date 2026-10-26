"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { rememberList } from "./ListMemory";

/**
 * Search-as-you-type box for the admin lists. Updates `?q=` after a short
 * pause, keeping filters, sort and page size but going back to page 1.
 */
export function AdminSearch({ initial, placeholder, clearLabel }: { initial: string; placeholder: string; clearLabel: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [value, setValue] = useState(initial);
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const input = useRef<HTMLInputElement>(null);

  // Follow the URL when it changes from outside the box ("Clear", a restored
  // view, back/forward), but never while someone is typing in it.
  useEffect(() => {
    if (document.activeElement !== input.current) setValue(initial);
  }, [initial]);

  function go(q: string) {
    const p = new URLSearchParams(params);
    p.delete("page");
    if (q.trim()) p.set("q", q.trim());
    else p.delete("q");
    rememberList(pathname, p.toString());
    start(() => router.replace(p.size ? `${pathname}?${p}` : pathname, { scroll: false }));
  }

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (timer.current) clearTimeout(timer.current);
        go(value);
      }}
      className="relative max-w-md"
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.25}
        strokeLinecap="round"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <input
        ref={input}
        type="search"
        name="q"
        value={value}
        autoComplete="off"
        placeholder={placeholder}
        onChange={(e) => {
          const v = e.target.value;
          setValue(v);
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => go(v), 250);
        }}
        className="w-full border-[1.5px] border-ink bg-paper py-2.5 pl-9 pr-16 text-sm shadow-[2.5px_2.5px_0_var(--ink)] placeholder:text-muted focus:border-accent focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      <span className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2">
        {pending && <span aria-hidden className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-rule border-t-accent" />}
        {value && (
          <button
            type="button"
            onClick={() => {
              setValue("");
              go("");
            }}
            aria-label={clearLabel}
            className="text-lg leading-none text-muted hover:text-accent"
          >
            ×
          </button>
        )}
      </span>
    </form>
  );
}
