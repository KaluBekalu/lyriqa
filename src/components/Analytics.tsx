"use client";

import { useEffect } from "react";
import posthog from "posthog-js";

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;

/**
 * PostHog, cookieless. No cookie or localStorage identifier is written; PostHog
 * hashes IP + user agent + a daily salt server-side to count daily uniques, so
 * no consent banner is needed. Pageviews are automatic; everything else is an
 * explicit track() call. Admin pages are excluded.
 */
export function Analytics() {
  useEffect(() => {
    if (!KEY || posthog.__loaded) return;
    posthog.init(KEY, {
      // same-origin proxy (next.config.ts rewrites) so content blockers don't eat events
      api_host: "/ingest",
      ui_host: "https://eu.posthog.com",
      cookieless_mode: "always",
      capture_pageview: "history_change",
      capture_pageleave: true,
      autocapture: false,
      disable_session_recording: true,
      disable_surveys: true,
      person_profiles: "identified_only",
      before_send: (event) => {
        const url = event?.properties?.$current_url as string | undefined;
        if (url && new URL(url).pathname.startsWith("/admin")) return null;
        return event;
      },
    });
  }, []);
  return null;
}
