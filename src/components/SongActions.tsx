"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isFavorite, toggleFavorite } from "@/lib/favorites";

const SIZE_KEY = "lyriqa:lyrics-size";
const SIZES = ["base", "lg", "xl"] as const;

function applySize(size: string) {
  if (size === "base") delete document.documentElement.dataset.lyricsSize;
  else document.documentElement.dataset.lyricsSize = size;
}

export function SongActions({
  slug,
  presentable = true,
}: {
  slug: string;
  presentable?: boolean;
}) {
  const [fav, setFav] = useState(false);
  const [copied, setCopied] = useState(false);
  const [size, setSize] = useState("base");

  useEffect(() => {
    setFav(isFavorite(slug));
    const saved = localStorage.getItem(SIZE_KEY) ?? "base";
    setSize(saved);
    applySize(saved);
  }, [slug]);

  function cycleSize() {
    const next = SIZES[(SIZES.indexOf(size as (typeof SIZES)[number]) + 1) % SIZES.length];
    setSize(next);
    localStorage.setItem(SIZE_KEY, next);
    applySize(next);
  }

  const btn = "btn";

  return (
    <div className="no-print flex flex-wrap gap-2">
      <button
        type="button"
        className={`${btn} ${fav ? "btn-active" : ""}`}
        onClick={() => setFav(toggleFavorite(slug))}
      >
        {fav ? "★ ተወዳጅ" : "☆ አስቀምጥ"}
      </button>
      {presentable && (
        <Link href={`/songs/${slug}/present`} className={btn}>
          ▣ አቅርብ / Present
        </Link>
      )}
      <button type="button" className={btn} onClick={() => window.print()}>
        ⎙ አትም / Print
      </button>
      <button
        type="button"
        className={btn}
        onClick={async () => {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? "✓ ተቀድቷል" : "⧉ አጋራ / Share"}
      </button>
      <Link href={`/contribute?song=${slug}`} className={btn}>
        ✎ እርማት ጠቁም
      </Link>
      {presentable && (
        <button
          type="button"
          className={btn}
          onClick={cycleSize}
          title="የግጥም ፊደል መጠን"
          aria-label="Lyrics text size"
        >
          {size === "base" ? "A" : size === "lg" ? "A+" : "A++"}
        </button>
      )}
    </div>
  );
}
