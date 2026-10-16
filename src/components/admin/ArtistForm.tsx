"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { upsertArtist, deleteArtist, type CrudResult } from "@/lib/actions/crud";
import { ConfirmDialog } from "@/components/ConfirmDialog";

const inputCls =
  "w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none";
const labelCls = "mb-1 block text-sm font-medium";

export function ArtistForm({
  artist,
}: {
  artist: {
    id?: string;
    name?: string;
    nameLatin?: string;
    type?: string;
    bio?: string | null;
  };
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function submit(formData: FormData) {
    start(async () => {
      const res: CrudResult = await upsertArtist(formData);
      if (res.error) setError(res.error);
      else router.push("/admin/artists");
    });
  }

  return (
    <form action={submit} className="flex max-w-xl flex-col gap-5">
      {artist.id && <input type="hidden" name="id" value={artist.id} />}
      {error && (
        <p className="border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {error}
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls}>ስም (ግዕዝ) *</label>
          <input name="name" defaultValue={artist.name} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Name (Latin) *</label>
          <input name="nameLatin" defaultValue={artist.nameLatin} className={inputCls} />
        </div>
      </div>
      <div>
        <label className={labelCls}>ዓይነት</label>
        <select name="type" defaultValue={artist.type ?? "SINGER"} className={inputCls}>
          <option value="SINGER">ዘማሪ · Singer</option>
          <option value="CHOIR">መዘምራን · Choir</option>
        </select>
      </div>
      <div>
        <label className={labelCls}>አጭር መግለጫ</label>
        <textarea name="bio" rows={3} defaultValue={artist.bio ?? ""} className={inputCls} />
      </div>
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary px-6 py-2.5 disabled:opacity-50"
        >
          {pending ? "በማስቀመጥ ላይ…" : "አስቀምጥ"}
        </button>
        {artist.id && (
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
        title="ዘማሪው ይሰረዝ?"
        message="ዘማሪው ከመዝገቡ ይወገዳል (መዝሙር ካለው መሰረዝ አይፈቀድም)።"
        confirmLabel="አዎ፣ ሰርዝ"
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={() => {
          setConfirmingDelete(false);
          start(async () => {
            const res = await deleteArtist(artist.id!);
            if (res.error) setError(res.error);
            else router.push("/admin/artists");
          });
        }}
      />
    </form>
  );
}
