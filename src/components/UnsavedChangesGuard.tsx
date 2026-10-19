"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ConfirmDialog } from "@/components/ConfirmDialog";

/**
 * While `active`, in-app link clicks, tab closes, and browser Back/Forward
 * all ask for confirmation before leaving the page. Programmatic navigation
 * (router.push) is not intercepted — only user-initiated exits.
 *
 * Popstate strategy: while active, push one sentinel history entry so that
 * pressing Back lands on the sentinel rather than the previous page. On
 * popstate (with dirty state), re-push the sentinel and open the dialog.
 * On confirm, remove the listener, pop two entries (sentinel + re-sentinel)
 * to reach the real previous page. On cancel, stay on the current URL.
 */
export function UnsavedChangesGuard({ active }: { active: boolean }) {
  const router = useRouter();
  const t = useTranslations("common.unsaved");
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  // track whether we need to do a real back-nav on confirm
  const [pendingBack, setPendingBack] = useState(false);
  // set once the user confirmed leaving: our own confirm-navigation popstate
  // must pass through, and the cleanup must not pop the sentinel (that would
  // navigate again after we already left)
  const leavingRef = useRef(false);

  // hard exits: close tab, reload, external nav
  useEffect(() => {
    if (!active) return;
    function onBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [active]);

  // sentinel-based popstate guard
  useEffect(() => {
    if (!active) return;

    // Push a sentinel entry so the first Back press lands here, not the prev page.
    history.pushState(null, "", window.location.href);

    function onPopstate() {
      // Our own confirm-navigation (history.go(-2)) also fires popstate —
      // let it through so the router actually leaves.
      if (leavingRef.current) return;
      // Re-push the sentinel so we stay here while the dialog is open.
      history.pushState(null, "", window.location.href);
      setPendingBack(true);
      setPendingHref(window.location.href); // non-null to open dialog
    }

    window.addEventListener("popstate", onPopstate);
    return () => {
      window.removeEventListener("popstate", onPopstate);
      // Pop the sentinel only when deactivating IN PLACE (form became clean /
      // submit started). After a confirmed departure the pointer is already
      // past the sentinel — another go(-1) would navigate a second time.
      if (!leavingRef.current) history.go(-1);
    };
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
      setPendingBack(false);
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
      onCancel={() => {
        setPendingHref(null);
        setPendingBack(false);
      }}
      onConfirm={() => {
        const href = pendingHref!;
        const isBack = pendingBack;
        setPendingHref(null);
        setPendingBack(false);
        leavingRef.current = true;
        if (isBack) {
          // Stack: [real-prev] [original-entry] [re-pushed-sentinel] ← here.
          // Two back-steps reach real-prev; the resulting popstate passes
          // through because leavingRef is set.
          history.go(-2);
        } else {
          router.push(href);
        }
      }}
    />
  );
}
