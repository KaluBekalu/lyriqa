/**
 * Where the native apps live and how the website links to them.
 *
 * Flip ANDROID_APP_ENABLED to true when the Play Store listing is live. Every
 * badge, the /app page copy and metadata, the home strip and the /get
 * redirect read this one switch.
 */

export const IOS_APP_ID = "6826993792";
export const ANDROID_PACKAGE = "com.tibeblabs.lyriqa";
export const ANDROID_APP_ENABLED = false;

import type { AppStore, AppStorePlacement } from "@lyriqa/core";

export type Store = AppStore;
/** Where on the site the link sits. Shows up in PostHog and, when a
 *  provider token is set, in App Store Connect > Analytics > Campaigns. */
export type Placement = AppStorePlacement;

/** Custom URL scheme registered by the Expo app (mobile/app.json). */
export const APP_SCHEME = "lyriqa";

/** App Store Connect "provider token" (pt=). Optional; without it Apple
 *  ignores the campaign token and only PostHog sees the placement. */
const PROVIDER_TOKEN = process.env.NEXT_PUBLIC_APP_STORE_PT?.trim();

export function storeUrl(store: Store, placement: Placement): string {
  if (store === "android") {
    const u = new URL("https://play.google.com/store/apps/details");
    u.searchParams.set("id", ANDROID_PACKAGE);
    u.searchParams.set("referrer", `utm_source=lyriqa_web&utm_medium=${placement}`);
    return u.toString();
  }
  const u = new URL(`https://apps.apple.com/app/id${IOS_APP_ID}`);
  if (PROVIDER_TOKEN) u.searchParams.set("pt", PROVIDER_TOKEN);
  u.searchParams.set("ct", placement);
  u.searchParams.set("mt", "8");
  return u.toString();
}

/** Stores the website should currently advertise, in display order. */
export function enabledStores(): Store[] {
  return ANDROID_APP_ENABLED ? ["ios", "android"] : ["ios"];
}

/**
 * Decide where /get sends a visitor from their User-Agent. iPhones and iPads
 * go straight to the App Store; Android goes to Play only once that flag is
 * on; everyone else lands on the /app page.
 */
export function resolveGetRedirect(
  userAgent: string | null | undefined,
  androidEnabled: boolean = ANDROID_APP_ENABLED,
): string {
  const ua = userAgent ?? "";
  // iPadOS 13+ Safari reports itself as a Mac; the touch-capable "Macintosh"
  // check is not available server-side, so iPad-on-desktop-UA lands on /app.
  if (/iPhone|iPad|iPod/i.test(ua)) return storeUrl("ios", "get");
  if (androidEnabled && /Android/i.test(ua)) return storeUrl("android", "get");
  return "/app";
}
