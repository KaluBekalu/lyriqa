import { after, NextResponse, type NextRequest } from "next/server";
import { EVENTS } from "@lyriqa/core";
import { resolveGetRedirect } from "@/lib/app-store";
import { absUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

/** Short link for sharing: phones go straight to their store, everyone
 *  else lands on /app. The hit is counted in PostHog after the redirect
 *  is sent, so attribution does not depend on Apple's campaign token. */
export function GET(req: NextRequest) {
  const target = resolveGetRedirect(req.headers.get("user-agent"));
  const store = target.includes("play.google.com") ? "android" : target.includes("apps.apple.com") ? "ios" : null;
  if (store) after(() => captureGet(store));
  return NextResponse.redirect(target.startsWith("/") ? absUrl(target) : target, { status: 302 });
}

// Minimal server-side capture: one event, no person profile, nothing about
// the visitor beyond the store they were sent to. posthog-node is not a
// dependency of the web app and this is the only server-side event.
async function captureGet(store: "ios" | "android") {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
  if (!key) return;
  try {
    await fetch("https://eu.i.posthog.com/i/v0/e/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: key,
        event: EVENTS.appStoreClicked,
        distinct_id: "server:get",
        properties: { store, placement: "get", $process_person_profile: false, $lib: "lyriqa-web-server" },
      }),
    });
  } catch {
    /* analytics must never break the redirect */
  }
}
