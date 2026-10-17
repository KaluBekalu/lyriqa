"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { validateSubmission, type SubmissionFields } from "@/lib/validate";

// Best-effort in-memory rate limit: max 5 submissions per IP per hour.
const hits = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) return true;
  list.push(now);
  hits.set(ip, list);
  return false;
}

export type SubmitState =
  | { status: "idle" }
  | { status: "ok" }
  | { status: "error"; errors: Record<string, string> };

export async function submitContribution(
  _prev: SubmitState,
  formData: FormData
): Promise<SubmitState> {
  const f: SubmissionFields = {
    kind: formData.get("kind") === "CORRECTION" ? "CORRECTION" : "NEW_SONG",
    title: String(formData.get("title") ?? ""),
    artistName: String(formData.get("artistName") ?? ""),
    albumTitle: String(formData.get("albumTitle") ?? ""),
    language: String(formData.get("language") ?? "AM"),
    body: String(formData.get("body") ?? ""),
    youtubeUrl: String(formData.get("youtubeUrl") ?? ""),
    contributorName: String(formData.get("contributorName") ?? ""),
    contributorEmail: String(formData.get("contributorEmail") ?? ""),
    rightsAffirmed: formData.get("rightsAffirmed") === "on",
    website: String(formData.get("website") ?? ""),
  };
  const songSlug = String(formData.get("songSlug") ?? "");

  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "local";
  if (process.env.NODE_ENV !== "development" && rateLimited(ip)) {
    return {
      status: "error",
      errors: { form: "በጣም ብዙ ልመናዎች — ትንሽ ቆይተው ይሞክሩ።" },
    };
  }

  const result = validateSubmission(f);
  if (!result.ok) return { status: "error", errors: result.errors };

  let songId: string | null = null;
  if (f.kind === "CORRECTION" && songSlug) {
    const song = await prisma.song.findUnique({ where: { slug: songSlug } });
    if (!song) {
      return { status: "error", errors: { form: "መዝሙሩ አልተገኘም።" } };
    }
    songId = song.id;
  }

  await prisma.submission.create({
    data: {
      kind: f.kind,
      songId,
      contributorName: f.contributorName?.trim() || null,
      contributorEmail: f.contributorEmail?.trim() || null,
      payload: {
        title: f.title.trim(),
        artistName: f.artistName.trim(),
        albumTitle: f.albumTitle?.trim() || null,
        language: f.language,
        body: f.body.trim(),
        youtubeUrl: f.youtubeUrl?.trim() || null,
      },
    },
  });

  return { status: "ok" };
}
