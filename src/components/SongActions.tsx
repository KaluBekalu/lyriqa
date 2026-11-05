"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { isFavorite, toggleFavorite } from "@/lib/favorites";
import { track } from "@/lib/analytics";
import { EVENTS } from "@lyriqa/core";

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
  const t = useTranslations("song");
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
        onClick={() => {
          const on = toggleFavorite(slug);
          setFav(on);
          track(EVENTS.favoriteToggled, { slug, on });
        }}
      >
        {fav ? t("favorited") : t("favorite")}
      </button>
      {presentable && (
        <Link
          href={`/songs/${slug}/present`}
          className={btn}
          onClick={() => track(EVENTS.songPresented, { slug })}
        >
          {t("present")}
        </Link>
      )}
      <button
        type="button"
        className={btn}
        onClick={() => {
          track(EVENTS.songPrinted, { slug });
          window.print();
        }}
      >
        {t("print")}
      </button>
      <button
        type="button"
        className={btn}
        onClick={async () => {
          await navigator.clipboard.writeText(window.location.href);
          track(EVENTS.songShared, { slug });
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
      >
        {copied ? t("copied") : t("share")}
      </button>
      <Link href={`/contribute?song=${slug}`} className={btn}>
        {t("suggestEdit")}
      </Link>
      {presentable && (
        <button
          type="button"
          className={btn}
          onClick={cycleSize}
          title={t("textSizeTitle")}
          aria-label={t("textSizeAria")}
        >
          {size === "base" ? "A" : size === "lg" ? "A+" : "A++"}
        </button>
      )}
    </div>
  );
}
