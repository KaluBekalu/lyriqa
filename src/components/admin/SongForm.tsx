"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { upsertSong, deleteSong, type CrudResult } from "@/lib/actions/crud";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ArtistPicker, type ArtistChoice } from "@/components/ArtistPicker";
import { ArtistBriefPanel, useArtistBrief } from "@/components/ArtistBriefPanel";
import { SongFields, inputCls, labelCls, type LanguageOption, type SongValues } from "@/components/SongFields";
import type { PickerArtist } from "@/lib/artistMatch";
import type { SectionTypeInfo } from "@/lib/lyrics";
import { planTrackPlacement } from "@/lib/tracks";
import { TrackConflictDialog, parseTrackNo } from "@/components/TrackConflict";

export type SongFormData = {
  id?: string;
  title?: string;
  titleLatin?: string | null;
  body?: string;
  languageId?: string | null;
  youtubeUrl?: string | null;
  artistId?: string;
  albumId?: string | null;
  trackNo?: number | null;
  lyricsVisible?: boolean;
};

export function SongForm({
  song,
  artists,
  albums,
  languages,
  types,
  addingToAlbum = false,
}: {
  song: SongFormData;
  artists: PickerArtist[];
  albums: { id: string; title: string; artistId: string }[];
  languages: LanguageOption[];
  types: SectionTypeInfo[];
  /** Reached from an album's "add song": offer "save & add the next one". */
  addingToAlbum?: boolean;
}) {
  const router = useRouter();
  const t = useTranslations("admin.forms");
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const initialArtist = artists.find((a) => a.id === song.artistId);
  const [artist, setArtist] = useState<ArtistChoice | null>(
    initialArtist ? { kind: "existing", artist: initialArtist } : null
  );
  const brief = useArtistBrief(artist);
  const artistId = artist?.kind === "existing" ? artist.artist.id : "";
  const [albumId, setAlbumId] = useState(song.albumId ?? "");
  const [values, setValues] = useState<SongValues>({
    title: song.title ?? "",
    titleLatin: song.titleLatin ?? "",
    language: song.languageId ?? languages[0]?.value ?? "",
    newLanguage: "",
    trackNo: song.trackNo != null ? String(song.trackNo) : "",
    body: song.body ?? "",
    youtubeUrl: song.youtubeUrl ?? "",
  });
  const albumTracks = brief?.albums.find((a) => a.id === albumId)?.tracks ?? [];
  const trackNo = parseTrackNo(values.trackNo);
  const plan = albumId ? planTrackPlacement(albumTracks, song.id ?? null, trackNo) : null;
  // a save that would renumber other tracks waits here for confirmation
  const [held, setHeld] = useState<FormData | null>(null);

  function submit(formData: FormData) {
    if (plan && plan.kind !== "free") setHeld(formData);
    else save(formData);
  }

  function save(formData: FormData) {
    const next = formData.get("intent") === "next";
    start(async () => {
      const res: CrudResult = await upsertSong(formData);
      if (res.error) setError(res.error);
      else if (next && albumId) router.push(`/admin/songs/new?album=${albumId}&lang=${values.language}`);
      else router.push(addingToAlbum && albumId ? `/admin/albums/${albumId}` : "/admin/songs");
    });
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,36rem)_17rem]">
      <form action={submit} className="flex min-w-0 flex-col gap-5">
        {song.id && <input type="hidden" name="id" value={song.id} />}
        {error && (
          <p className="border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">{error}</p>
        )}

        <div>
          <label className={labelCls} htmlFor="artist">
            {t("artist")}
          </label>
          <ArtistPicker
            artists={artists}
            value={artist}
            onChange={(c) => {
              setArtist(c);
              setAlbumId("");
            }}
          />
        </div>

        <div>
          <label className={labelCls} htmlFor="albumId">
            {t("album")}
          </label>
          <select
            id="albumId"
            name="albumId"
            value={albumId}
            onChange={(e) => setAlbumId(e.target.value)}
            className={inputCls}
          >
            <option value="">—</option>
            {albums
              .filter((al) => al.artistId === artistId)
              .map((al) => (
                <option key={al.id} value={al.id}>
                  {al.title}
                </option>
              ))}
          </select>
        </div>

        <SongFields
          values={values}
          onChange={(p) => setValues((v) => ({ ...v, ...p }))}
          languages={languages}
          types={types}
          languageField="languageId"
          track={albumId ? { tracks: albumTracks, songId: song.id ?? null } : undefined}
        />
        {!albumId && <input type="hidden" name="trackNo" value="" />}

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="lyricsVisible"
            defaultChecked={song.lyricsVisible ?? true}
            className="accent-[#96271a]"
          />
          {t("lyricsVisible")}
        </label>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            name="intent"
            value="save"
            disabled={pending}
            className="btn btn-primary px-6 py-2.5 disabled:opacity-50"
          >
            {pending ? t("saving") : t("save")}
          </button>
          {addingToAlbum && albumId && (
            <button type="submit" name="intent" value="next" disabled={pending} className="btn px-6 py-2.5 disabled:opacity-50">
              {t("saveAndNext")}
            </button>
          )}
          {song.id && (
            <button type="button" disabled={pending} onClick={() => setConfirmingDelete(true)} className="btn">
              {t("delete")}
            </button>
          )}
        </div>
        <TrackConflictDialog
          plan={plan}
          n={trackNo}
          open={held !== null}
          onCancel={() => setHeld(null)}
          onConfirm={() => {
            const fd = held!;
            setHeld(null);
            save(fd);
          }}
        />
        <ConfirmDialog
          open={confirmingDelete}
          title={t("deleteSongTitle")}
          message={t("deleteSongMessage")}
          confirmLabel={t("deleteConfirm")}
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={() => {
            setConfirmingDelete(false);
            start(async () => {
              await deleteSong(song.id!);
              router.push("/admin/songs");
            });
          }}
        />
      </form>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <ArtistBriefPanel choice={artist} brief={brief} highlightAlbumId={albumId || null} />
      </aside>
    </div>
  );
}
