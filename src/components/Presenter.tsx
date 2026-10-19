"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { Section } from "@/lib/lyrics";
import type { SectionTypeRow } from "@/lib/sections";
import { sectionDisplay } from "@/lib/sections";

export function Presenter({
  title,
  artistName,
  stanzas,
  byType,
  backHref,
}: {
  title: string;
  artistName: string;
  stanzas: Section[];
  byType: [string, SectionTypeRow][];
  backHref: string;
}) {
  const t = useTranslations("song");
  const router = useRouter();
  const [i, setI] = useState(0);
  const [scale, setScale] = useState(1);

  const next = useCallback(
    () => setI((v) => Math.min(v + 1, stanzas.length - 1)),
    [stanzas.length]
  );
  const prev = useCallback(() => setI((v) => Math.max(v - 1, 0)), []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        prev();
      } else if (e.key === "Escape") {
        router.push(backHref);
      } else if (e.key === "+" || e.key === "=") {
        setScale((s) => Math.min(s + 0.1, 1.8));
      } else if (e.key === "-") {
        setScale((s) => Math.max(s - 0.1, 0.6));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, router, backHref]);

  if (stanzas.length === 0) return null;

  const byTypeMap = new Map(byType);
  const stanza = stanzas[i];
  const d = sectionDisplay(stanza, byTypeMap);

  return (
    <div
      className="fixed inset-0 z-50 flex cursor-pointer flex-col bg-paper"
      onClick={next}
    >
      <header className="flex items-baseline justify-between px-8 py-5 text-sm text-muted">
        <span>
          <span className="font-serif text-ink">{title}</span> — {artistName}
        </span>
        <span className="flex items-center gap-4">
          <button
            type="button"
            className="hover:text-accent"
            onClick={(e) => {
              e.stopPropagation();
              setScale((s) => Math.max(s - 0.1, 0.6));
            }}
            aria-label={t("textSmaller")}
          >
            A−
          </button>
          <button
            type="button"
            className="hover:text-accent"
            onClick={(e) => {
              e.stopPropagation();
              setScale((s) => Math.min(s + 0.1, 1.8));
            }}
            aria-label={t("textLarger")}
          >
            A+
          </button>
          <button
            type="button"
            className="hover:text-accent"
            onClick={(e) => {
              e.stopPropagation();
              router.push(backHref);
            }}
          >
            {t("exit")}
          </button>
        </span>
      </header>

      <div className="flex flex-1 items-center justify-center px-10 pb-24 text-center">
        <div>
          {d.label && (
            <p className="section-label mb-6 text-sm uppercase tracking-[0.3em] text-accent" style={d.labelStyle}>
              {d.label}
            </p>
          )}
          <div
            className="font-serif leading-relaxed"
            style={{ fontSize: `calc(clamp(1.8rem, 4.5vw, 3.6rem) * ${scale})` }}
          >
            {stanza.lines.map((line, j) => (
              <p key={j}>{line}</p>
            ))}
          </div>
        </div>
      </div>

      <footer className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 pb-6">
        {stanzas.map((s, j) => (
          <button
            key={j}
            type="button"
            aria-label={t("stanza", { n: j + 1 })}
            onClick={(e) => {
              e.stopPropagation();
              setI(j);
            }}
            className={`h-2 w-2 rounded-full ${
              j === i
                ? "bg-accent"
                : s.type === "chorus"
                  ? "border border-accent bg-transparent"
                  : "bg-rule"
            }`}
          />
        ))}
      </footer>
    </div>
  );
}
