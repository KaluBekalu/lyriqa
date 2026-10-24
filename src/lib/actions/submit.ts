"use server";

import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import {
  validateSubmission,
  validateAlbumCorrection,
  validateAlbumSubmission,
  type SubmissionFields,
} from "@/lib/validate";
import { getApprovedLanguages } from "@/lib/languages";
import type { NewAlbumPayload } from "@/lib/review";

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
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "local";
  if (process.env.NODE_ENV !== "development" && rateLimited(ip)) {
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

  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "local";
  if (process.env.NODE_ENV !== "development" && rateLimited(ip)) {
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

  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "local";
  // the whole album counts as one hit
  if (process.env.NODE_ENV !== "development" && rateLimited(ip)) {
    return { status: "error", errors: { form: t("errors.rateLimited") } };
  }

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
    artistName: f.artistName.trim(),
    year: yearStr ? Number(yearStr) : null,
    language: f.language,
    newLanguage: f.language === "__new__" ? f.newLanguage.trim() || null : null,
    tracks: rawTracks.map((tr) => ({
      title: tr.title.trim(),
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
