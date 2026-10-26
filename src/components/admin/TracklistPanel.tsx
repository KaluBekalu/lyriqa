"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { setTrackNo, removeSongFromAlbum, addSongToAlbum } from "@/lib/actions/albums";
import type { CrudResult } from "@/lib/actions/crud";
import { planTrackPlacement, type TrackPlan } from "@/lib/tracks";
import { TrackConflictDialog } from "@/components/TrackConflict";

const inputCls =
  "border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none";

type TrackSong = { id: string; title: string; trackNo: number | null };

export function TracklistPanel({
  albumId,
  languageId,
  songs,
  candidates,
}: {
  albumId: string;
  languageId?: string | null;
  songs: TrackSong[];
  candidates: { id: string; title: string }[];
}) {
  const router = useRouter();
  const t = useTranslations("admin.albums");
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [addSongId, setAddSongId] = useState("");
  const [addTrackNo, setAddTrackNo] = useState("");
  // a renumbering that moves other tracks, waiting for confirmation
  const [pendingMove, setPendingMove] = useState<{
    plan: TrackPlan;
    n: number;
    commit: () => void;
    revert: () => void;
  } | null>(null);

  /** Run `commit` now, or ask first when `n` would move other tracks. */
  function guarded(songId: string | null, n: number | null, commit: () => void, revert = () => {}) {
    const plan = planTrackPlacement(songs, songId, n);
    if (n != null && plan.kind !== "free") setPendingMove({ plan, n, commit, revert });
    else commit();
  }

  function run(fn: () => Promise<CrudResult>, onOk?: () => void) {
    start(async () => {
      const res = await fn();
      if (res.error) setError(res.error);
      else {
        setError("");
        onOk?.();
        router.refresh();
      }
    });
  }

  return (
    <section className="max-w-xl">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-serif text-xl font-bold">{t("tracklist")}</h2>
        <Link
          href={`/admin/songs/new?album=${albumId}${languageId ? `&lang=${languageId}` : ""}`}
          className="btn btn-primary text-sm"
        >
          {t("addNewSong")}
        </Link>
      </div>
      <p className="mt-2 text-xs text-muted">{t("trackNoHint")}</p>
      {error && (
        <p className="mt-3 border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {error}
        </p>
      )}
      {songs.length === 0 ? (
        <p className="mt-3 text-sm text-muted">{t("noSongs")}</p>
      ) : (
        <ul className="mt-3">
          {songs.map((s) => (
            <li key={s.id} className="flex items-center gap-3 border-b border-rule py-2">
              <input
                type="number"
                min={1}
                step={1}
                aria-label={t("trackNo")}
                defaultValue={s.trackNo ?? ""}
                disabled={pending}
                onBlur={(e) => {
                  const input = e.currentTarget;
                  const v = input.value.trim();
                  if (v === String(s.trackNo ?? "")) return;
                  const n = v === "" ? null : Number(v);
                  guarded(
                    s.id,
                    n,
                    () => run(() => setTrackNo(s.id, n)),
                    () => {
                      input.value = String(s.trackNo ?? "");
                    }
                  );
                }}
                className={`${inputCls} w-20`}
              />
              <span className="min-w-0 flex-1 font-serif">{s.title}</span>
              <button
                type="button"
                disabled={pending}
                onClick={() => run(() => removeSongFromAlbum(s.id))}
                className="btn"
              >
                {t("remove")}
              </button>
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-6 text-sm font-medium">{t("addExistingSong")}</h3>
      {candidates.length === 0 ? (
        <p className="mt-2 text-sm text-muted">{t("noOtherSongs")}</p>
      ) : (
        <div className="mt-2 flex gap-3">
          <select
            value={addSongId}
            onChange={(e) => setAddSongId(e.target.value)}
            className={`${inputCls} min-w-0 flex-1`}
          >
            <option value="">{t("selectSong")}</option>
            {candidates.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            step={1}
            aria-label={t("trackNo")}
            placeholder={t("trackNo")}
            value={addTrackNo}
            onChange={(e) => setAddTrackNo(e.target.value)}
            className={`${inputCls} w-24`}
          />
          <button
            type="button"
            disabled={pending || !addSongId || !addTrackNo}
            onClick={() =>
              guarded(addSongId, Number(addTrackNo), () =>
                run(
                  () => addSongToAlbum(addSongId, albumId, Number(addTrackNo)),
                  () => {
                    setAddSongId("");
                    setAddTrackNo("");
                  }
                )
              )
            }
            className="btn btn-primary disabled:opacity-50"
          >
            {t("add")}
          </button>
        </div>
      )}
      <TrackConflictDialog
        plan={pendingMove?.plan ?? null}
        n={pendingMove?.n ?? null}
        open={pendingMove !== null}
        onCancel={() => {
          pendingMove?.revert();
          setPendingMove(null);
        }}
        onConfirm={() => {
          const move = pendingMove!;
          setPendingMove(null);
          move.commit();
        }}
      />
    </section>
  );
}
