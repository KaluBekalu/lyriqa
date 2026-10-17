"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";

/** Letterpress-styled replacement for window.confirm(). */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const t = useTranslations("common");
  const cancelRef = useRef<HTMLButtonElement>(null);

  const resolvedTitle = title ?? t("confirmTitle");
  const resolvedConfirm = confirmLabel ?? t("confirmOk");
  const resolvedCancel = cancelLabel ?? t("cancel");

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      onMouseDown={onCancel}
      role="presentation"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={resolvedTitle}
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-sm border-[1.5px] border-ink bg-paper p-6"
        style={{ boxShadow: "6px 6px 0 var(--ink)" }}
      >
        <p className="font-serif text-xl font-bold">{resolvedTitle}</p>
        <p className="mt-2 text-sm leading-6 text-muted">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button ref={cancelRef} type="button" onClick={onCancel} className="btn">
            {resolvedCancel}
          </button>
          <button type="button" onClick={onConfirm} className="btn btn-primary">
            {resolvedConfirm}
          </button>
        </div>
      </div>
    </div>
  );
}
