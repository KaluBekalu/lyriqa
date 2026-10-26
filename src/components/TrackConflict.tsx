"use client";

import { useTranslations } from "next-intl";
import type { TrackPlan } from "@/lib/tracks";
import { ConfirmDialog } from "./ConfirmDialog";

/** Track number typed as text → a positive integer, or null. */
export function parseTrackNo(raw: string): number | null {
  const n = Number(raw.trim());
  return raw.trim() && Number.isInteger(n) && n > 0 ? n : null;
}

/** What a renumbering will do, in words; null when nothing else moves. */
export function useTrackPlanText() {
  const t = useTranslations("songFields");
  return (plan: TrackPlan | null, n: number | null): string | null => {
    if (!plan || plan.kind === "free" || n == null) return null;
    return plan.kind === "swap"
      ? t("trackSwap", { n, title: plan.other.title, m: plan.otherGets })
      : t("trackInsert", { n, title: plan.shifted[0].title, count: plan.shifted.length });
  };
}

/** Inline warning shown while the chosen number is taken. */
export function TrackConflictNotice({ plan, n }: { plan: TrackPlan | null; n: number | null }) {
  const t = useTranslations("songFields");
  const text = useTrackPlanText()(plan, n);
  if (!text) return null;
  return (
    <div role="alert" className="flex gap-3 border-[1.5px] border-gold bg-gold/10 px-3 py-2.5 text-sm">
      <span aria-hidden className="font-bold text-gold">⚠</span>
      <div>
        <p className="font-medium">{t("trackTakenTitle")}</p>
        <p className="mt-0.5 text-muted">{text}</p>
      </div>
    </div>
  );
}

/** Asks before saving a number that reorders other tracks. */
export function TrackConflictDialog({
  plan,
  n,
  open,
  onConfirm,
  onCancel,
}: {
  plan: TrackPlan | null;
  n: number | null;
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const t = useTranslations("songFields");
  const text = useTrackPlanText()(plan, n);
  return (
    <ConfirmDialog
      open={open && Boolean(text)}
      title={t("trackConfirmTitle")}
      message={text ?? ""}
      confirmLabel={t("trackConfirmOk")}
      cancelLabel={t("trackConfirmCancel")}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}
