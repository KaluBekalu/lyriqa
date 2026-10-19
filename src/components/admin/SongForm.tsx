"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { upsertSong, deleteSong, type CrudResult } from "@/lib/actions/crud";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type LanguageOption = { id: string; code: string; name: string; nameLatin: string };

const inputCls =
  "w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none";
const labelCls = "mb-1 block text-sm font-medium";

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
}: {
  song: SongFormData;
  artists: { id: string; name: string }[];
  albums: { id: string; title: string; artistId: string }[];
  languages: LanguageOption[];
}) {
  const router = useRouter();
  const t = useTranslations("admin.forms");
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [artistId, setArtistId] = useState(song.artistId ?? artists[0]?.id ?? "");
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function submit(formData: FormData) {
    start(async () => {
      const res: CrudResult = await upsertSong(formData);
      if (res.error) setError(res.error);
      else router.push("/admin/songs");
    });
  }

  return (
    <form action={submit} className="flex max-w-xl flex-col gap-5">
      {song.id && <input type="hidden" name="id" value={song.id} />}
      {error && (
        <p className="border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {error}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls}>{t("title")}</label>
          <input name="title" defaultValue={song.title} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>{t("titleLatin")}</label>
          <input
            name="titleLatin"
            defaultValue={song.titleLatin ?? ""}
            className={inputCls}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className={labelCls}>{t("artist")}</label>
          <select
            name="artistId"
            value={artistId}
            onChange={(e) => setArtistId(e.target.value)}
            className={inputCls}
          >
            {artists.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>{t("album")}</label>
          <select name="albumId" defaultValue={song.albumId ?? ""} className={inputCls}>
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
        <div>
          <label className={labelCls}>{t("trackNo")}</label>
          <input
            name="trackNo"
            type="number"
            defaultValue={song.trackNo ?? ""}
            className={inputCls}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls}>{t("language")}</label>
          <select name="languageId" defaultValue={song.languageId ?? ""} className={inputCls}>
            <option value="">—</option>
            {languages.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} · {l.nameLatin}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>YouTube</label>
          <input
            name="youtubeUrl"
            defaultValue={song.youtubeUrl ?? ""}
            className={inputCls}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="lyricsVisible"
          defaultChecked={song.lyricsVisible ?? true}
          className="accent-[#96271a]"
        />
        {t("lyricsVisible")}
      </label>

      <div>
        <label className={labelCls}>{t("lyrics")}</label>
        <textarea
          name="body"
          rows={16}
          defaultValue={song.body}
          className={`${inputCls} font-serif leading-7`}
        />
        <p className="mt-1 text-xs text-muted">
          {t("lyricsGrammarHint")}
        </p>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary px-6 py-2.5 disabled:opacity-50"
        >
          {pending ? t("saving") : t("save")}
        </button>
        {song.id && (
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmingDelete(true)}
            className="btn"
          >
            {t("delete")}
          </button>
        )}
      </div>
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
  );
}
