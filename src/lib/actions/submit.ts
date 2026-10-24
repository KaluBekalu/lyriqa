"use server";

import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import { rateLimit } from "@/lib/api/ratelimit";
import { prisma } from "@/lib/db";
import { getApprovedLanguages } from "@/lib/languages";
import { validateSubmission, type SubmissionFields } from "@/lib/validate";

export type SubmitState =
  | { status: "idle" }
  | { status: "ok" }
  | { status: "error"; errors: Record<string, string> };

export async function submitContribution(
  _prev: SubmitState,
  formData: FormData
): Promise<SubmitState> {
  const t = await getTranslations("contribute");

  const f: SubmissionFields = {
    kind: formData.get("kind") === "CORRECTION" ? "CORRECTION" : "NEW_SONG",
    title: String(formData.get("title") ?? ""),
    artistName: String(formData.get("artistName") ?? ""),
    albumTitle: String(formData.get("albumTitle") ?? ""),
    language: String(formData.get("language") ?? ""),
    newLanguage: String(formData.get("newLanguage") ?? ""),
    body: String(formData.get("body") ?? ""),
    youtubeUrl: String(formData.get("youtubeUrl") ?? ""),
    contributorName: String(formData.get("contributorName") ?? ""),
    contributorEmail: String(formData.get("contributorEmail") ?? ""),
    rightsAffirmed: formData.get("rightsAffirmed") === "on",
    website: String(formData.get("website") ?? ""),
  };
  const songSlug = String(formData.get("songSlug") ?? "");

  const h = await headers();
  // Same trust rule as the API: x-real-ip (proxy-set), else the rightmost
  // x-forwarded-for entry — the leftmost is client-forgeable.
  const forwarded = h.get("x-forwarded-for")?.split(",") ?? [];
  const ip =
    h.get("x-real-ip")?.trim() ||
    forwarded[forwarded.length - 1]?.trim() ||
    "local";
  // Shared bucket with POST /api/v1/submissions: one 5/hour budget per IP
  // across both entry points into the moderation queue.
  if (
    process.env.NODE_ENV !== "development" &&
    !rateLimit(ip, "submit").ok
  ) {
    return {
      status: "error",
      errors: { form: t("errors.rateLimited") },
    };
  }

  const approvedLanguages = await getApprovedLanguages();
  const approvedCodes = approvedLanguages.map((l) => l.code);

  const result = validateSubmission(f, approvedCodes);
  if (!result.ok) {
    // Translate the keys returned by validateSubmission
    const translatedErrors: Record<string, string> = {};
    for (const [k, v] of Object.entries(result.errors)) {
      translatedErrors[k] = v.startsWith("errors.") ? t(v as Parameters<typeof t>[0]) : v;
    }
    return { status: "error", errors: translatedErrors };
  }

  let songId: string | null = null;
  if (f.kind === "CORRECTION" && songSlug) {
    const song = await prisma.song.findUnique({ where: { slug: songSlug } });
    if (!song) {
      return { status: "error", errors: { form: t("errors.songNotFound") } };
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
        newLanguage: f.language === "__new__" ? f.newLanguage?.trim() || null : null,
        body: f.body.trim(),
        youtubeUrl: f.youtubeUrl?.trim() || null,
      },
    },
  });

  return { status: "ok" };
}
