// Shared helpers for API route tests. Not imported by production code.
import { NextRequest } from "next/server";

export function apiReq(path: string, init?: RequestInit): NextRequest {
  return new NextRequest(`http://localhost/api/v1${path}`, init as never);
}

export function routeCtx(slug?: string) {
  const params: Record<string, string> = slug ? { slug } : {};
  return { params: Promise.resolve(params) };
}
