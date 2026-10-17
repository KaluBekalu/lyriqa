"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { upsertSong, deleteSong, type CrudResult } from "@/lib/actions/crud";
import { ConfirmDialog } from "@/components/ConfirmDialog";

const inputCls =
  "w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none";
const labelCls = "mb-1 block text-sm font-medium";

export type SongFormData = {
  id?: string;
  title?: string;
  titleLatin?: string | null;
  body?: string;
  language?: string;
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
}: {
  song: SongFormData;
  artists: { id: string; name: string }[];
  albums: { id: string; title: string; artistId: string }[];
}) {
  const router = useRouter();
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
          <label className={labelCls}>ርዕስ *</label>
          <input name="title" defaultValue={song.title} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>ርዕስ (Latin)</label>
          <input
            name="titleLatin"
            defaultValue={song.titleLatin ?? ""}
            className={inputCls}
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className={labelCls}>ዘማሪ *</label>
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
          <label className={labelCls}>አልበም</label>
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
          <label className={labelCls}>ትራክ #</label>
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
          <label className={labelCls}>ቋንቋ</label>
          <select name="language" defaultValue={song.language ?? "AM"} className={inputCls}>
            <option value="AM">አማርኛ</option>
            <option value="TI">ትግርኛ</option>
            <option value="OM">Afaan Oromoo</option>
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
        ግጥሙ ለሕዝብ ይታይ (መብት የተጣራ)
      </label>

      <div>
        <label className={labelCls}>ግጥም *</label>
        <textarea
          name="body"
          rows={16}
          defaultValue={song.body}
          className={`${inputCls} font-serif leading-7`}
        />
        <p className="mt-1 text-xs text-muted">
          ክፍሎች፦ [አዝማች], [bridge], [verse 2], [chorus x2], [: ልዩ ስም]
        </p>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary px-6 py-2.5 disabled:opacity-50"
        >
          {pending ? "በማስቀመጥ ላይ…" : "አስቀምጥ"}
        </button>
        {song.id && (
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmingDelete(true)}
            className="btn"
          >
            ሰርዝ
          </button>
        )}
      </div>
      <ConfirmDialog
        open={confirmingDelete}
        title="መዝሙሩ ይሰረዝ?"
        message="ይህ መዝሙር ከመዝገቡ ሙሉ በሙሉ ይወገዳል። ይህን መመለስ አይቻልም።"
        confirmLabel="አዎ፣ ሰርዝ"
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
