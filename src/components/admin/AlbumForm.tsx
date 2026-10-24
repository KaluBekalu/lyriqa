"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { upsertAlbum, deleteAlbum, mergeAlbums } from "@/lib/actions/albums";
import type { CrudResult } from "@/lib/actions/crud";
import { ConfirmDialog } from "@/components/ConfirmDialog";

const inputCls =
  "w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none";
const labelCls = "mb-1 block text-sm font-medium";

export function AlbumForm({
  album,
  artists,
  mergeTargets = [],
}: {
  album: {
    id?: string;
    slug?: string;
    title?: string;
    titleLatin?: string | null;
    year?: number | null;
    coverUrl?: string | null;
    artistId?: string;
  };
  artists: { id: string; name: string; nameLatin: string }[];
  mergeTargets?: { id: string; title: string }[];
}) {
  const router = useRouter();
  const t = useTranslations("admin.albums");
  const tf = useTranslations("admin.forms");
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [mergeId, setMergeId] = useState("");
  const [confirmingMerge, setConfirmingMerge] = useState(false);

  function submit(formData: FormData) {
    start(async () => {
      const res: CrudResult = await upsertAlbum(formData);
      if (res.error) setError(res.error);
      else router.push("/admin/albums");
    });
  }

  return (
    <div className="flex max-w-xl flex-col gap-8">
      <form action={submit} className="flex flex-col gap-5">
        {album.id && <input type="hidden" name="id" value={album.id} />}
        {error && (
          <p className="border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
            {error}
          </p>
        )}
        {album.slug && (
          <div>
            <label className={labelCls}>{t("slug")}</label>
            <input value={album.slug} readOnly className={`${inputCls} text-muted`} />
          </div>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls}>{t("fieldTitle")}</label>
            <input name="title" defaultValue={album.title} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>{t("fieldTitleLatin")}</label>
            <input name="titleLatin" defaultValue={album.titleLatin ?? ""} className={inputCls} />
          </div>
        </div>
        <div>
          <label className={labelCls}>{t("fieldArtist")}</label>
          <select name="artistId" defaultValue={album.artistId ?? ""} className={inputCls}>
            <option value="">{t("selectArtist")}</option>
            {artists.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.nameLatin})
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls}>{t("fieldYear")}</label>
            <input
              name="year"
              type="number"
              step={1}
              defaultValue={album.year ?? ""}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>{t("fieldCover")}</label>
            <input name="coverUrl" defaultValue={album.coverUrl ?? ""} className={inputCls} />
          </div>
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={pending}
            className="btn btn-primary px-6 py-2.5 disabled:opacity-50"
          >
            {pending ? tf("saving") : tf("save")}
          </button>
          {album.id && (
            <button
              type="button"
              disabled={pending}
              onClick={() => setConfirmingDelete(true)}
              className="btn"
            >
              {tf("delete")}
            </button>
          )}
        </div>
      </form>

      {album.id && (
        <section className="border-t border-rule pt-6">
          <h2 className="font-serif text-xl font-bold">{t("merge")}</h2>
          <p className="mt-1 text-sm text-muted">{t("mergeHint")}</p>
          {mergeTargets.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{t("noMergeTargets")}</p>
          ) : (
            <div className="mt-3 flex gap-3">
              <select
                value={mergeId}
                onChange={(e) => setMergeId(e.target.value)}
                className={inputCls}
              >
                <option value="">{t("mergeSelect")}</option>
                {mergeTargets.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={pending || !mergeId}
                onClick={() => setConfirmingMerge(true)}
                className="btn disabled:opacity-50"
              >
                {t("mergeButton")}
              </button>
            </div>
          )}
        </section>
      )}

      <ConfirmDialog
        open={confirmingDelete}
        title={t("deleteTitle")}
        message={t("deleteMessage")}
        confirmLabel={tf("deleteConfirm")}
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={() => {
          setConfirmingDelete(false);
          start(async () => {
            const res = await deleteAlbum(album.id!);
            if (res.error) setError(res.error);
            else router.push("/admin/albums");
          });
        }}
      />
      <ConfirmDialog
        open={confirmingMerge}
        title={t("mergeConfirmTitle")}
        message={t("mergeConfirmMessage")}
        confirmLabel={t("mergeConfirm")}
        onCancel={() => setConfirmingMerge(false)}
        onConfirm={() => {
          setConfirmingMerge(false);
          start(async () => {
            const res = await mergeAlbums(album.id!, mergeId);
            if (res.error) setError(res.error);
            else router.push(`/admin/albums/${mergeId}`);
          });
        }}
      />
    </div>
  );
}
