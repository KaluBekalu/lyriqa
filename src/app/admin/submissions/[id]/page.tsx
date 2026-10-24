import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { LyricsBody } from "@/components/LyricsBody";
import { DiffView } from "@/components/admin/DiffView";
import { ReviewButtons } from "@/components/admin/ReviewButtons";
import { getTranslations } from "next-intl/server";
import { BackButton } from "@/components/BackButton";
import { slugify, tracksToCreate } from "@/lib/review";
import type {
  AlbumCorrectionPayload,
  CorrectionPayload,
  NewAlbumPayload,
  NewSongPayload,
} from "@/lib/review";
import { getSectionTypes } from "@/lib/sections";
import { getLanguages } from "@/lib/languages";
import {
  findSimilarAlbums,
  findSimilarSongs,
  withTimeout,
  type AlbumMatch,
  type SongMatch,
} from "@/lib/duplicates";
import { DuplicateHints } from "@/components/admin/DuplicateHints";

export default async function SubmissionDetailPage({
  params,
}: PageProps<"/admin/submissions/[id]">) {
  const { id } = await params;
  const [submission, allLanguages] = await Promise.all([
    prisma.submission.findUnique({
      where: { id },
      include: {
        song: {
          include: {
            artist: true,
            album: true,
            language: true,
          },
        },
        album: true,
      },
    }),
    getLanguages(),
  ]);
  if (!submission) notFound();

  const t = await getTranslations("admin.submissions");
  const tForms = await getTranslations("admin.forms");
  const tReview = await getTranslations("admin.review");
  const tLangs = await getTranslations("admin.languages");

  const isNew = submission.kind === "NEW_SONG";
  const isNewAlbum = submission.kind === "NEW_ALBUM";
  const isAlbum = submission.kind === "ALBUM_CORRECTION";
  const ap = submission.payload as unknown as AlbumCorrectionPayload;
  const album = submission.album;
  const p = submission.payload as unknown as NewSongPayload & CorrectionPayload;

  const np = submission.payload as unknown as NewAlbumPayload;
  const sectionTypes = await getSectionTypes();
  const isNewLanguage = p.language === "__new__";

  // NEW_ALBUM: does the artist already have this album, and which tracks get skipped?
  let existingAlbum = false;
  let skippedTitles: string[] = [];
  if (isNewAlbum) {
    const found = await prisma.album.findFirst({
      where: {
        slug: slugify(np.albumTitle),
        artist: { slug: slugify(np.artistName.trim()) },
      },
      include: { songs: { select: { title: true } } },
    });
    if (found) {
      existingAlbum = true;
      const kept = new Set(
        tracksToCreate(
          found.songs.map((s) => s.title),
          np.tracks,
        ),
      );
      skippedTitles = np.tracks.filter((tr) => !kept.has(tr)).map((tr) => tr.title);
    }
  }

  // Informational duplicate hints: never block or break review. Each fetch is
  // time-bounded and falls back to [] on error/timeout; all run concurrently.
  const HINT_MS = 3000;
  const [songHints, albumHints, trackHints] = await Promise.all([
    isNew && p.title
      ? withTimeout(
          // An empty artist just disables the artist-match bonus.
          findSimilarSongs({ title: p.title, artistName: p.artistName ?? "", body: p.body }).catch(
            () => [] as SongMatch[],
          ),
          HINT_MS,
          [] as SongMatch[],
        )
      : Promise.resolve([] as SongMatch[]),
    isNewAlbum
      ? withTimeout(
          findSimilarAlbums({ title: np.albumTitle, artistName: np.artistName }).catch(
            () => [] as AlbumMatch[],
          ),
          HINT_MS,
          [] as AlbumMatch[],
        )
      : Promise.resolve([] as AlbumMatch[]),
    isNewAlbum
      ? Promise.all(
          np.tracks.map((tr) =>
            withTimeout(
              findSimilarSongs({
                title: tr.title,
                artistName: np.artistName,
                body: tr.body,
                limit: 3,
              }).catch(() => [] as SongMatch[]),
              HINT_MS,
              [] as SongMatch[],
            ),
          ),
        )
      : Promise.resolve([] as SongMatch[][]),
  ]);
  const proposedAlbumTitle =
    !isNew && !isNewAlbum && !isAlbum && submission.song
      ? (p.albumTitle ?? "").trim()
      : "";
  const albumChanged =
    proposedAlbumTitle !== "" &&
    proposedAlbumTitle !== (submission.song?.album?.title ?? "");
  const artistAlbums =
    albumChanged && submission.song
      ? await prisma.album.findMany({
          where: { artistId: submission.song.artistId },
          select: { id: true, title: true },
          orderBy: { title: "asc" },
        })
      : undefined;
  const languageLabel = (code: string | undefined) =>
    code ? allLanguages.find((l) => l.code === code.toLowerCase())?.name ?? code : "—";

  return (
    <div className="max-w-4xl">
      <div className="mb-5">
        <BackButton fallback="/admin/submissions" />
      </div>
      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        {isNew
          ? t("kindNewSong")
          : isNewAlbum
            ? t("kindNewAlbum")
            : isAlbum
            ? t("kindAlbumCorrection")
            : t("kindCorrection")}{" "}
        · {submission.status}
      </p>
      <h1 className="mt-1 font-serif text-3xl font-bold">
        {isNew
          ? p.title
          : isNewAlbum
            ? np.albumTitle
            : isAlbum
            ? album?.title ?? t("albumDeleted")
            : submission.song?.title ?? t("songDeleted")}
      </h1>

      <dl className="mt-4 grid max-w-xl grid-cols-2 gap-x-8 gap-y-2 border-b border-rule pb-4 text-sm">
        {isNew && (
          <>
            <div>
              <dt className="text-muted">{tForms("artistField")}</dt>
              <dd>{p.artistName}</dd>
            </div>
            <div>
              <dt className="text-muted">{tForms("album")}</dt>
              <dd>{p.albumTitle || "—"}</dd>
            </div>
            <div>
              <dt className="text-muted">{tForms("language")}</dt>
              <dd>
                {isNewLanguage ? (
                  <span className="font-medium text-accent">
                    {tLangs("proposedTitle")} — {p.newLanguage ?? "—"}
                  </span>
                ) : (
                  languageLabel(p.language)
                )}
              </dd>
            </div>
          </>
        )}
        {isNewAlbum && (
          <>
            <div>
              <dt className="text-muted">{tForms("artistField")}</dt>
              <dd>{np.artistName}</dd>
            </div>
            <div>
              <dt className="text-muted">{t("fieldYear")}</dt>
              <dd>{np.year ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-muted">{tForms("language")}</dt>
              <dd>
                {isNewLanguage ? (
                  <span className="font-medium text-accent">
                    {tLangs("proposedTitle")} — {np.newLanguage ?? "—"}
                  </span>
                ) : (
                  languageLabel(np.language)
                )}
              </dd>
            </div>
          </>
        )}
        {isAlbum && album && (
          <>
            {(
              [
                ["title", t("fieldTitle"), album.title, ap.title],
                ["titleLatin", t("fieldTitleLatin"), album.titleLatin, ap.titleLatin],
                ["year", t("fieldYear"), album.year, ap.year],
              ] as const
            ).map(([key, label, current, proposed]) =>
              proposed != null && String(proposed).trim() !== "" ? (
                <div key={key} className="col-span-2">
                  <dt className="text-muted">{label}</dt>
                  <dd>
                    <s className="text-muted">{current ?? "—"}</s> →{" "}
                    <b>{String(proposed).trim()}</b>
                  </dd>
                </div>
              ) : null,
            )}
          </>
        )}
        {isAlbum && ap.note?.trim() && (
          <div className="col-span-2">
            <dt className="text-muted">{t("note")}</dt>
            <dd className="whitespace-pre-wrap">{ap.note}</dd>
          </div>
        )}
        {!isNew && !isAlbum && submission.song && (
          <>
            <div>
              <dt className="text-muted">{tForms("artistField")}</dt>
              <dd>
                <Link
                  href={`/songs/${submission.song.slug}`}
                  className="text-accent hover:underline"
                >
                  {submission.song.artist.name} — {t("viewCurrent")}
                </Link>
              </dd>
            </div>
            {p.title?.trim() && p.title.trim() !== submission.song.title && (
              <div className="col-span-2">
                <dt className="text-muted">{t("proposedTitle")}</dt>
                <dd>
                  <s className="text-muted">{submission.song.title}</s>{" "}
                  → <b>{p.title.trim()}</b>
                </dd>
              </div>
            )}
            {p.language &&
              p.language.toLowerCase() !== submission.song.language?.code && (
                <div className="col-span-2">
                  <dt className="text-muted">{t("proposedLanguage")}</dt>
                  <dd>
                    <s className="text-muted">
                      {submission.song.language?.name ?? submission.song.languageId}
                    </s>{" "}
                    →{" "}
                    <b>{p.newLanguage ?? languageLabel(p.language)}</b>
                  </dd>
                </div>
              )}
            {p.albumTitle?.trim() &&
              p.albumTitle.trim() !== (submission.song.album?.title ?? "") && (
                <div className="col-span-2">
                  <dt className="text-muted">{t("proposedAlbum")}</dt>
                  <dd>
                    <s className="text-muted">{submission.song.album?.title || "—"}</s>{" "}
                    → <b>{p.albumTitle.trim()}</b>{" "}
                  </dd>
                </div>
              )}
          </>
        )}
        <div>
          <dt className="text-muted">{t("contributor")}</dt>
          <dd>
            {submission.contributorName || t("anonymous")}
            {submission.contributorEmail && (
              <span className="text-muted"> · {submission.contributorEmail}</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-muted">{t("date")}</dt>
          <dd>
            {new Intl.DateTimeFormat("en-GB", {
              dateStyle: "medium",
              timeStyle: "short",
            }).format(submission.createdAt)}
          </dd>
        </div>
        {p.youtubeUrl && (
          <div className="col-span-2">
            <dt className="text-muted">YouTube</dt>
            <dd>
              <a
                href={p.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="text-accent hover:underline"
              >
                {p.youtubeUrl}
              </a>
            </dd>
          </div>
        )}
        {submission.adminNote && (
          <div className="col-span-2">
            <dt className="text-muted">{t("adminNote")}</dt>
            <dd>{submission.adminNote}</dd>
          </div>
        )}
      </dl>

      {isNew && <DuplicateHints kind="song" matches={songHints} />}
      {isNewAlbum && <DuplicateHints kind="album" matches={albumHints} />}

      <div className="mt-8">
        {isNew ? (
          <div className="border border-rule p-6">
            <p className="mb-4 text-xs uppercase tracking-[0.2em] text-muted">
              {t("preview")}
            </p>
            <LyricsBody body={p.body ?? ""} types={sectionTypes} />
          </div>
        ) : isNewAlbum ? (
          <div>
            {existingAlbum && (
              <p className="mb-4 border border-accent/50 bg-accent/5 px-4 py-3 text-sm">
                {t("willAddToExisting", { title: np.albumTitle })}
                {skippedTitles.length > 0 && (
                  <>
                    <br />
                    {t("willSkip", { titles: skippedTitles.join(", ") })}
                  </>
                )}
              </p>
            )}
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-muted">
              {t("tracks")} ({np.tracks.length})
            </p>
            <ol className="space-y-2">
              {np.tracks.map((tr, i) => (
                <li key={i} className="border border-rule p-3">
                  <details>
                    <summary className="cursor-pointer font-serif">
                      {tr.trackNo ?? i + 1}. {tr.title}
                      {!tr.body.trim() && (
                        <span className="ml-2 text-xs text-muted">
                          ({t("trackNoLyrics")})
                        </span>
                      )}
                    </summary>
                    {tr.body.trim() && (
                      <div className="mt-3">
                        <LyricsBody body={tr.body} types={sectionTypes} />
                      </div>
                    )}
                  </details>
                  <DuplicateHints kind="song" matches={trackHints[i] ?? []} />
                </li>
              ))}
            </ol>
          </div>
        ) : isAlbum ? null : submission.song ? (
          <DiffView
            before={submission.song.body}
            after={p.body?.trim() || submission.song.body}
            beforeLabel={tReview("diffBefore")}
            afterLabel={tReview("diffAfter")}
          />
        ) : (
          <p className="text-sm text-muted">{t("originalDeleted")}</p>
        )}
      </div>

      {submission.status === "PENDING" && (
        <div className="mt-8">
          <ReviewButtons
            submissionId={submission.id}
            hasNewLanguage={isNewLanguage}
            proposedLanguageName={isNewLanguage ? (p.newLanguage ?? "") : undefined}
            languages={isNewLanguage ? allLanguages : undefined}
            proposedAlbumTitle={albumChanged ? proposedAlbumTitle : undefined}
            artistAlbums={artistAlbums}
          />
        </div>
      )}
    </div>
  );
}
