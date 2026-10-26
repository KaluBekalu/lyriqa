"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { upsertAlbum, deleteAlbum, mergeAlbums } from "@/lib/actions/albums";
import type { CrudResult } from "@/lib/actions/crud";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { AlbumHeadFields, type AlbumHead } from "@/components/AlbumHeadFields";
import type { LanguageOption } from "@/components/SongFields";
import type { PickerArtist } from "@/lib/artistMatch";

const inputCls =
  "w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none";
const labelCls = "mb-1 block text-sm font-medium";

export function AlbumForm({
  album,
  artists,
  languages,
  languageId,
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
  artists: PickerArtist[];
  languages: LanguageOption[];
  /** The album's language (from its songs); decides the title fields. */
  languageId?: string | null;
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
  const initialArtist = artists.find((a) => a.id === album.artistId);
  const [head, setHead] = useState<AlbumHead>({
    artist: initialArtist ? { kind: "existing", artist: initialArtist } : null,
    language: languageId ?? languages[0]?.value ?? "",
    newLanguage: "",
    title: album.title ?? "",
    titleLatin: album.titleLatin ?? "",
    year: album.year != null ? String(album.year) : "",
  });

  function submit(formData: FormData) {
    start(async () => {
      const res: CrudResult = await upsertAlbum(formData);
      if (res.error) setError(res.error);
      // a new album goes straight on to step 2: its songs
      else if (!album.id && res.id) router.push(`/admin/albums/${res.id}?lang=${head.language}`);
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
        <AlbumHeadFields
          value={head}
          onChange={(p) => setHead((h) => ({ ...h, ...p }))}
          artists={artists}
          languages={languages}
          languageField="languageId"
        />
        <div>
          <label className={labelCls}>{t("fieldCover")}</label>
          <input name="coverUrl" defaultValue={album.coverUrl ?? ""} className={inputCls} />
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={pending}
            className="btn btn-primary px-6 py-2.5 disabled:opacity-50"
          >
            {pending ? tf("saving") : album.id ? tf("save") : t("createAndAddSongs")}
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
