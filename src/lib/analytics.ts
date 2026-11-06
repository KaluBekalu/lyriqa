"use client";

// Thin wrapper over posthog-js. Safe to call anywhere on the client: a no-op
// until <Analytics /> has initialised the SDK (or forever, when no key is set).

import posthog from "posthog-js";
import type { EventName, EventProps } from "@lyriqa/core";

export function track<E extends EventName>(event: E, props: EventProps[E]) {
  if (!posthog.__loaded) return;
  posthog.capture(event, props);
}
