"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { isFavorite, toggleFavorite } from "@/lib/favorites";

export function SongActions({
  slug,
  presentable = true,
}: {
  slug: string;
  presentable?: boolean;
}) {
  const [fav, setFav] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setFav(isFavorite(slug));
  }, [slug]);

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
    </div>
  );
}
