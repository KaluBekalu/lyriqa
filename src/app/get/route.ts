import { NextResponse, type NextRequest } from "next/server";
import { resolveGetRedirect } from "@/lib/app-store";

export const dynamic = "force-dynamic";

/** Short link for sharing: phones go straight to their store, everyone
 *  else lands on /app. */
export function GET(req: NextRequest) {
  const target = resolveGetRedirect(req.headers.get("user-agent"));
  const url = target.startsWith("/") ? new URL(target, req.nextUrl.origin) : target;
  return NextResponse.redirect(url, { status: 302 });
}
