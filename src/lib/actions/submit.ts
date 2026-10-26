"use server";

import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import { rateLimit } from "@/lib/api/ratelimit";
import { prisma } from "@/lib/db";
import { getApprovedLanguages } from "@/lib/languages";
import type { NewAlbumPayload } from "@/lib/review";
import {
  type SubmissionFields,
  validateAlbumCorrection,
  validateAlbumSubmission,
  validateSubmission,
} from "@/lib/validate";

// Shared 5/hour-per-IP budget with POST /api/v1/submissions: one bucket
// across every entry point into the moderation queue. IP trust rule matches
// the API: x-real-ip (proxy-set), else the rightmost x-forwarded-for entry —
// the leftmost is client-forgeable.
async function submitRateLimited(): Promise<boolean> {
  if (process.env.NODE_ENV === "development") return false;
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",") ?? [];
  const ip =
    h.get("x-real-ip")?.trim() ||
    forwarded[forwarded.length - 1]?.trim() ||
    "local";
  return !rateLimit(ip, "submit").ok;
}

/** The picker posts an artist id for an existing singer; store its slug (stable
 * across renames of the display name) plus the type chosen for a new one. */
async function artistRef(formData: FormData) {
  const id = String(formData.get("artistId") ?? "").trim();
  const found = id
    ? await prisma.artist.findUnique({ where: { id }, select: { slug: true, name: true } })
    : null;
  const type = formData.get("artistType") === "CHOIR" ? ("CHOIR" as const) : ("SINGER" as const);
  return {
    artistSlug: found?.slug ?? null,
    artistNameOverride: found?.name ?? null,
    artistType: type,
  };
}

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
  const titleLatin = String(formData.get("titleLatin") ?? "").trim() || null;

  if (await submitRateLimited()) {
    return {
      status: "error",
      errors: { form: t("errors.rateLimited") },
    };
  }
  const ref = await artistRef(formData);
  if (ref.artistNameOverride) f.artistName = ref.artistNameOverride;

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
        titleLatin,
        artistName: f.artistName.trim(),
        artistSlug: ref.artistSlug,
        artistType: ref.artistType,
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

export async function submitAlbumCorrection(
  _prev: SubmitState,
  formData: FormData
): Promise<SubmitState> {
  const t = await getTranslations("contribute");
  const str = (k: string) => String(formData.get(k) ?? "");

  const albumSlug = str("albumSlug");
  const album = albumSlug
    ? await prisma.album.findUnique({ where: { slug: albumSlug } })
    : null;
  if (!album) {
    return { status: "error", errors: { form: t("errors.albumNotFound") } };
  }

  const f = {
    title: str("title"),
    titleLatin: str("titleLatin"),
    year: str("year"),
    note: str("note"),
    contributorName: str("contributorName"),
    contributorEmail: str("contributorEmail"),
    website: str("website"),
  };

  if (await submitRateLimited()) {
    return { status: "error", errors: { form: t("errors.rateLimited") } };
  }

  const result = validateAlbumCorrection(f);
  if (!result.ok) {
    const translatedErrors: Record<string, string> = {};
    for (const [k, v] of Object.entries(result.errors)) {
      translatedErrors[k] = v.startsWith("errors.") ? t(v as Parameters<typeof t>[0]) : v;
    }
    return { status: "error", errors: translatedErrors };
  }

  const yearStr = f.year.trim();
  await prisma.submission.create({
    data: {
      kind: "ALBUM_CORRECTION",
      albumId: album.id,
      contributorName: f.contributorName.trim() || null,
      contributorEmail: f.contributorEmail.trim() || null,
      payload: {
        title: f.title.trim() || null,
        titleLatin: f.titleLatin.trim() || null,
        year: yearStr ? Number(yearStr) : null,
        note: f.note.trim() || null,
      },
    },
  });

  return { status: "ok" };
}

function parseTrackNo(raw: string): number | null {
  const s = raw.trim();
  if (!/^\d{1,4}$/.test(s)) return null;
  return Number(s);
}

export async function submitAlbumContribution(
  _prev: SubmitState,
  formData: FormData
): Promise<SubmitState> {
  const t = await getTranslations("contribute");
  const str = (k: string) => String(formData.get(k) ?? "");

  // Collect indexed fields: tracks[<i>][field]
  const indices = new Set<number>();
  for (const key of formData.keys()) {
    const m = /^tracks\[(\d+)\]\[/.exec(key);
    if (m) indices.add(Number(m[1]));
  }
  const sorted = [...indices].sort((a, b) => a - b).slice(0, 100);
  const rawTracks = sorted.map((i) => ({
    title: str(`tracks[${i}][title]`),
    titleLatin: str(`tracks[${i}][titleLatin]`),
    trackNo: str(`tracks[${i}][trackNo]`),
    body: str(`tracks[${i}][body]`),
    youtubeUrl: str(`tracks[${i}][youtubeUrl]`),
  }));

  const f = {
    albumTitle: str("albumTitle"),
    artistName: str("artistName"),
    year: str("year"),
    language: str("language"),
    newLanguage: str("newLanguage"),
    tracks: rawTracks,
    contributorName: str("contributorName"),
    contributorEmail: str("contributorEmail"),
    rightsAffirmed: formData.get("rightsAffirmed") === "on",
    website: str("website"),
  };

  // The whole album counts as one hit.
  if (await submitRateLimited()) {
    return { status: "error", errors: { form: t("errors.rateLimited") } };
  }

  const ref = await artistRef(formData);
  if (ref.artistNameOverride) f.artistName = ref.artistNameOverride;
  const approvedCodes = (await getApprovedLanguages()).map((l) => l.code);
  const result = validateAlbumSubmission(f, approvedCodes);
  if (!result.ok) {
    const translatedErrors: Record<string, string> = {};
    for (const [k, v] of Object.entries(result.errors)) {
      translatedErrors[k] = v.startsWith("errors.") ? t(v as Parameters<typeof t>[0]) : v;
    }
    return { status: "error", errors: translatedErrors };
  }

  const yearStr = f.year.trim();
  const payload: NewAlbumPayload = {
    albumTitle: f.albumTitle.trim(),
    albumTitleLatin: str("albumTitleLatin").trim() || null,
    artistName: f.artistName.trim(),
    artistSlug: ref.artistSlug,
    artistType: ref.artistType,
    year: yearStr ? Number(yearStr) : null,
    language: f.language,
    newLanguage: f.language === "__new__" ? f.newLanguage.trim() || null : null,
    tracks: rawTracks.map((tr) => ({
      title: tr.title.trim(),
      titleLatin: tr.titleLatin.trim() || null,
      trackNo: parseTrackNo(tr.trackNo),
      body: tr.body.trim(),
      youtubeUrl: tr.youtubeUrl.trim() || null,
    })),
  };

  await prisma.submission.create({
    data: {
      kind: "NEW_ALBUM",
      contributorName: f.contributorName.trim() || null,
      contributorEmail: f.contributorEmail.trim() || null,
      payload,
    },
  });

  return { status: "ok" };
}
