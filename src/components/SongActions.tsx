"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isFavorite, toggleFavorite } from "@/lib/favorites";

export function SongActions({ slug }: { slug: string }) {
  const [fav, setFav] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setFav(isFavorite(slug));
  }, [slug]);

  const btn =
    "border border-rule px-3 py-1.5 text-sm hover:border-accent hover:text-accent transition-colors";

  return (
    <div className="no-print flex flex-wrap gap-2">
      <button
        type="button"
        className={`${btn} ${fav ? "border-accent text-accent" : ""}`}
        onClick={() => setFav(toggleFavorite(slug))}
      >
        {fav ? "★ ተወዳጅ" : "☆ አስቀምጥ"}
      </button>
      <Link href={`/songs/${slug}/present`} className={btn}>
        ▣ አቅርብ / Present
      </Link>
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
    </div>
  );
}
