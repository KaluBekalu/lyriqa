import { EVENTS, type EventName, type EventProps } from "@lyriqa/core";
import { usePathname } from "expo-router";
import { useEffect } from "react";
import PostHog from "posthog-react-native";

export { EVENTS };

const KEY = process.env.EXPO_PUBLIC_POSTHOG_KEY;

/**
 * One PostHog client for the app, or undefined when no key is configured
 * (local dev, tests). The SDK stores a random anonymous id on the device;
 * we never call identify(), so nothing links it to a person.
 */
export const posthog: PostHog | undefined = KEY
  ? new PostHog(KEY, {
      host: "https://eu.i.posthog.com",
      captureAppLifecycleEvents: true,
      enableSessionReplay: false,
    })
  : undefined;

export function track<E extends EventName>(event: E, props: EventProps[E]) {
  posthog?.capture(event, props);
}

/**
 * Screen views from expo-router. The SDK's own navigation autocapture expects
 * a bare React Navigation container, so we read the router's pathname instead.
 * Dynamic segments are generalised ("/songs/[slug]") so screens group cleanly;
 * the slug itself travels on song_viewed.
 */
export function useScreenTracking() {
  const pathname = usePathname();
  useEffect(() => {
    if (!posthog || !pathname) return;
    posthog.screen(screenName(pathname), { $screen_path: pathname });
  }, [pathname]);
}

const DYNAMIC = /^\/(songs|artists|albums|categories)\/[^/]+$/;

export function screenName(pathname: string): string {
  const m = pathname.match(DYNAMIC);
  if (m) return `/${m[1]}/[slug]`;
  return pathname === "" ? "/" : pathname;
}
