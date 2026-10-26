"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { coverColors } from "@/lib/cover";
import { getArtistBrief, type ArtistBrief } from "@/lib/actions/artists";
import type { ArtistChoice } from "./ArtistPicker";

/** Loads the brief for the chosen existing artist; null while none / new / loading. */
export function useArtistBrief(choice: ArtistChoice | null): ArtistBrief | null {
  const id = choice?.kind === "existing" ? choice.artist.id : null;
  const [brief, setBrief] = useState<ArtistBrief | null>(null);
  useEffect(() => {
    let live = true;
    if (!id) {
      setBrief(null);
      return;
    }
    getArtistBrief(id).then((b) => {
      if (live) setBrief(b);
    });
    return () => {
      live = false;
    };
  }, [id]);
  return brief && brief.id === id ? brief : null;
}

/**
 * Side panel confirming who was picked: tile, names, type, counts and the
 * albums with their track counts. `highlightAlbumId` expands one album's
 * tracklist (the one a track is being added to).
 */
export function ArtistBriefPanel({
  choice,
  brief,
  highlightAlbumId,
}: {
  choice: ArtistChoice | null;
  brief: ArtistBrief | null;
  highlightAlbumId?: string | null;
}) {
  const t = useTranslations("picker");
  if (!choice) {
    return <p className="border border-dashed border-rule p-4 text-sm text-muted">{t("panelEmpty")}</p>;
  }
  if (choice.kind === "new") {
    const { bg, fg } = coverColors(choice.name);
    return (
      <div className="border-[1.5px] border-ink bg-paper p-4 shadow-[3px_3px_0_var(--ink)]">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex h-12 w-12 shrink-0 items-center justify-center border-[1.5px] border-ink font-serif text-xl font-bold"
            style={{ background: bg, color: fg }}
          >
            {choice.name.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">
              {choice.type === "CHOIR" ? t("choir") : t("singer")}
            </p>
            <p className="truncate font-serif text-lg font-semibold">{choice.name}</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">{t("panelNew")}</p>
      </div>
    );
  }
  const a = choice.artist;
  const { bg, fg } = coverColors(a.slug);
  return (
    <div className="border-[1.5px] border-ink bg-paper p-4 shadow-[3px_3px_0_var(--ink)]">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex h-12 w-12 shrink-0 items-center justify-center border-[1.5px] border-ink font-serif text-xl font-bold"
          style={{ background: bg, color: fg }}
        >
          {a.name.slice(0, 1)}
        </span>
        <div className="min-w-0">
          <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">
            {a.type === "CHOIR" ? t("choir") : t("singer")}
          </p>
          <p className="truncate font-serif text-lg font-semibold">{a.name}</p>
          {a.nameLatin !== a.name && <p className="truncate text-xs text-muted">{a.nameLatin}</p>}
        </div>
      </div>
      {!brief ? (
        <p className="mt-3 text-sm text-muted">{t("loading")}</p>
      ) : (
        <>
          <p className="mt-3 text-sm">
            {t("counts", { songs: brief.songCount, albums: brief.albums.length })}
          </p>
          {brief.albums.length > 0 && (
            <ul className="mt-3 border-t border-rule text-sm">
              {brief.albums.slice(0, 8).map((al) => (
                <li key={al.id} className="border-b border-rule py-1.5">
                  <div className="flex items-baseline gap-2">
                    <span className={`min-w-0 flex-1 truncate font-serif ${al.id === highlightAlbumId ? "font-semibold text-accent" : ""}`}>
                      {al.title}
                    </span>
                    <span className="shrink-0 text-xs text-muted">
                      {[al.year, t("trackCount", { count: al.tracks.length })].filter(Boolean).join(" · ")}
                    </span>
                  </div>
                  {al.id === highlightAlbumId && al.tracks.length > 0 && (
                    <ol className="mt-1 text-xs text-muted">
                      {al.tracks.map((tr) => (
                        <li key={tr.id} className="flex gap-2">
                          <span className="w-5 text-right tabular-nums">{tr.trackNo ?? "·"}</span>
                          <span className="truncate">{tr.title}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              ))}
              {brief.albums.length > 8 && (
                <li className="py-1.5 text-xs text-muted">{t("moreAlbums", { count: brief.albums.length - 8 })}</li>
              )}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
