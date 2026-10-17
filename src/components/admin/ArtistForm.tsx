"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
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
  const t = useTranslations("admin.forms");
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
          <label className={labelCls}>{t("nameGeez")}</label>
          <input name="name" defaultValue={artist.name} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>{t("nameLatin")}</label>
          <input name="nameLatin" defaultValue={artist.nameLatin} className={inputCls} />
        </div>
      </div>
      <div>
        <label className={labelCls}>{t("type")}</label>
        <select name="type" defaultValue={artist.type ?? "SINGER"} className={inputCls}>
          <option value="SINGER">{t("typeSinger")}</option>
          <option value="CHOIR">{t("typeChoir")}</option>
        </select>
      </div>
      <div>
        <label className={labelCls}>{t("bio")}</label>
        <textarea name="bio" rows={3} defaultValue={artist.bio ?? ""} className={inputCls} />
      </div>
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary px-6 py-2.5 disabled:opacity-50"
        >
          {pending ? t("saving") : t("save")}
        </button>
        {artist.id && (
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
        title={t("deleteArtistTitle")}
        message={t("deleteArtistMessage")}
        confirmLabel={t("deleteConfirm")}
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
