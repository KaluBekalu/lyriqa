"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

/** History-aware back button: goes back if there is somewhere to go back
 * to, otherwise to the section fallback (deep links, fresh tabs). */
export function BackButton({
  fallback = "/",
  label,
}: {
  fallback?: string;
  label?: string;
}) {
  const t = useTranslations("common");
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push(fallback);
      }}
      className="btn no-print text-sm"
      aria-label={t("back")}
    >
      ← {label ?? t("back")}
    </button>
  );
}
