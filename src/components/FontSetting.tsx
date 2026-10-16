"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

const FONT_KEY = "lyriqa:font";

const FONTS = [
  { id: "menbere", label: "መንበረ", sub: "Menbere" },
  { id: "sadiss", label: "ሳድስ", sub: "Sadiss" },
  { id: "brana", label: "ብራና", sub: "Brana" },
] as const;

export function FontSetting() {
  const t = useTranslations("settings");
  const [current, setCurrent] = useState("menbere");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrent(localStorage.getItem(FONT_KEY) ?? "menbere");
    function onClick(e: MouseEvent) {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function apply(id: string) {
    setCurrent(id);
    localStorage.setItem(FONT_KEY, id);
    if (id === "menbere") delete document.documentElement.dataset.font;
    else document.documentElement.dataset.font = id;
    setOpen(false);
  }

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="border border-paper/30 px-2 py-1 text-sm text-paper/80 hover:border-gold hover:text-gold"
        aria-label={t("fontLabel")}
        title={t("fontTitle")}
      >
        ፊደል <span className="text-xs">Aa</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-30 mt-1 w-44 border border-rule bg-paper text-ink">
          <p className="border-b border-rule px-3 pb-1 pt-2 text-[0.6rem] uppercase tracking-[0.2em] text-muted">
            {t("fontHeading")}
          </p>
          {FONTS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => apply(f.id)}
              className={`flex w-full items-baseline gap-2 px-3 py-2 text-left hover:bg-paper-deep ${
                current === f.id ? "text-accent" : ""
              }`}
            >
              <span
                className="text-lg"
                style={{ fontFamily: `"${f.sub}", serif` }}
              >
                {f.label}
              </span>
              <span className="text-xs text-muted">{f.sub}</span>
              {current === f.id && <span className="ml-auto text-accent">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
