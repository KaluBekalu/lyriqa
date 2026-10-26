"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const key = (path: string) => `admin-list:${path}`;

/** Remember a list's query string for this tab (sessionStorage), "" included. */
export function rememberList(path: string, search: string) {
  try {
    sessionStorage.setItem(key(path), search);
  } catch {
    // private mode or storage blocked: the list still works, it just won't remember
  }
}

function recall(path: string) {
  try {
    return sessionStorage.getItem(key(path));
  } catch {
    return null;
  }
}

/**
 * Keeps an admin list's search, filters, sort and page until the tab closes.
 * Arriving at the bare path (admin nav, back from an edit page) restores the
 * last view. Links inside the list save their target before navigating, so
 * clearing a filter on purpose sticks instead of being restored.
 */
export function ListMemory({ path, children }: { path: string; children: ReactNode }) {
  const router = useRouter();
  const search = useSearchParams().toString();

  useEffect(() => {
    if (search) {
      rememberList(path, search);
      return;
    }
    const saved = recall(path);
    if (saved) router.replace(`${path}?${saved}`, { scroll: false });
  }, [path, search, router]);

  return (
    <div
      onClickCapture={(e) => {
        const a = (e.target as HTMLElement).closest("a");
        if (!a) return;
        const url = new URL(a.href);
        if (url.origin === location.origin && url.pathname === path) rememberList(path, url.search.slice(1));
      }}
    >
      {children}
    </div>
  );
}
