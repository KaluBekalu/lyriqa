"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ConfirmDialog } from "@/components/ConfirmDialog";

/**
 * While `active`, in-app link clicks and tab closes ask for confirmation
 * before leaving the page. Programmatic navigation (router.push) is not
 * intercepted — only user-initiated exits.
 */
export function UnsavedChangesGuard({ active }: { active: boolean }) {
  const router = useRouter();
  const t = useTranslations("common.unsaved");
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  // hard exits: close tab, reload, external nav
  useEffect(() => {
    if (!active) return;
    function onBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [active]);

  // in-app anchor clicks (capture phase runs before Next's Link handler)
  useEffect(() => {
    if (!active) return;
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as Element | null)?.closest?.("a[href]");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      if (anchor.getAttribute("target") === "_blank" || anchor.hasAttribute("download")) return;
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return; // beforeunload covers these
      e.preventDefault();
      e.stopPropagation();
      setPendingHref(url.pathname + url.search + url.hash);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [active]);

  return (
    <ConfirmDialog
      open={pendingHref !== null}
      title={t("title")}
      message={t("message")}
      confirmLabel={t("confirm")}
      cancelLabel={t("cancel")}
      onCancel={() => setPendingHref(null)}
      onConfirm={() => {
        const href = pendingHref!;
        setPendingHref(null);
        router.push(href);
      }}
    />
  );
}
