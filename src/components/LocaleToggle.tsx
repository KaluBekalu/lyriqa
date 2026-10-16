"use client";

import { useLocale } from "next-intl";
import { useTransition } from "react";
import { setLocale } from "@/lib/actions/locale";

const OTHER = { am: "en", en: "am" } as const;
const SHORT = { am: "አማ", en: "EN" } as const;

export function LocaleToggle() {
  const locale = useLocale();
  const [pending, startTransition] = useTransition();
  const next = OTHER[locale as keyof typeof OTHER] ?? "en";

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => setLocale(next))}
      className="shrink-0 border border-paper/30 px-1.5 py-0.5 text-[0.7rem] uppercase tracking-[0.15em] text-paper/80 hover:border-gold hover:text-gold disabled:opacity-50"
      aria-label={next === "en" ? "EN — Switch to English" : "አማ — ወደ አማርኛ ቀይር"}
    >
      {SHORT[next as keyof typeof SHORT]}
    </button>
  );
}
