"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { submitAlbumCorrection, type SubmitState } from "@/lib/actions/submit";
import { track } from "@/lib/analytics";
import { EVENTS } from "@lyriqa/core";
import { UnsavedChangesGuard } from "./UnsavedChangesGuard";

const inputCls =
  "w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none";
const labelCls = "mb-1 block text-sm font-medium";

function Err({ errors, k }: { errors?: Record<string, string>; k: string }) {
  if (!errors?.[k]) return null;
  return <p className="mt-1 text-xs text-accent">{errors[k]}</p>;
}

export function AlbumCorrectionForm({
  album,
}: {
  album: { slug: string; title: string; titleLatin: string; year: number | null };
}) {
  const t = useTranslations("contribute");
  const [dirty, setDirty] = useState(false);
  const [state, formAction, pending] = useActionState<SubmitState, FormData>(
    async (prev, fd) => {
      const res = await submitAlbumCorrection(prev, fd);
      if (res.status === "ok") track(EVENTS.contributionSubmitted, { kind: "album_correction" });
      return res;
    },
    { status: "idle" }
  );

  if (state.status === "ok") {
    return (
      <div className="border border-rule bg-paper-deep/50 p-8 text-center">
        <p className="font-serif text-2xl">{t("successTitle")}</p>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">{t("successBody")}</p>
      </div>
    );
  }

  const errors = state.status === "error" ? state.errors : undefined;

  return (
    <form
      action={formAction}
      onChange={() => setDirty(true)}
      className="flex max-w-xl flex-col gap-5"
    >
      <UnsavedChangesGuard active={dirty && !pending} />
      <input type="hidden" name="albumSlug" value={album.slug} />
      <div className="hidden" aria-hidden>
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <p className="border-l-2 border-green pl-3 text-sm text-muted">
        {t("albumCorrectionHint")}
      </p>
      {errors?.form && (
        <p className="border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {errors.form}
        </p>
      )}

      <div>
        <label className={labelCls} htmlFor="title">
          {t("albumTitleLabel")}
        </label>
        <input id="title" name="title" placeholder={album.title} className={inputCls} />
        <Err errors={errors} k="title" />
      </div>
      <div>
        <label className={labelCls} htmlFor="titleLatin">
          {t("albumTitleLatinLabel")}
        </label>
        <input
          id="titleLatin"
          name="titleLatin"
          placeholder={album.titleLatin}
          className={inputCls}
        />
        <Err errors={errors} k="titleLatin" />
      </div>
      <div>
        <label className={labelCls} htmlFor="year">
          {t("albumYearLabel")}
        </label>
        <input
          id="year"
          name="year"
          inputMode="numeric"
          placeholder={album.year != null ? String(album.year) : ""}
          className={inputCls}
        />
        <Err errors={errors} k="year" />
      </div>
      <div>
        <label className={labelCls} htmlFor="note">
          {t("albumNoteLabel")}
        </label>
        <textarea id="note" name="note" rows={4} className={inputCls} />
        <Err errors={errors} k="note" />
      </div>

      <fieldset className="border-t border-rule pt-4">
        <legend className="text-sm text-muted">
          {t("contributorInfo")}{" "}
          <span className="text-xs">({t("contributorInfoHint")})</span>
        </legend>
        <div className="mt-3 grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="contributorName">
              {t("nameLabel")}
            </label>
            <input
              id="contributorName"
              name="contributorName"
              autoComplete="name"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls} htmlFor="contributorEmail">
              {t("emailLabel")}
            </label>
            <input
              id="contributorEmail"
              name="contributorEmail"
              type="email"
              autoComplete="email"
              className={inputCls}
            />
            <Err errors={errors} k="contributorEmail" />
          </div>
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary self-start px-6 py-2.5 disabled:opacity-50"
      >
        {pending ? t("submitting") : t("submitEdit")}
      </button>
    </form>
  );
}
