"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { submitContribution, type SubmitState } from "@/lib/actions/submit";
import { EMAIL_RE, YOUTUBE_RE } from "@/lib/validate";
import type { SectionTypeInfo } from "@/lib/lyrics";
import { LyricsEditor } from "./LyricsEditor";
import { UnsavedChangesGuard } from "./UnsavedChangesGuard";

type Prefill = {
  songSlug?: string;
  title?: string;
  artistName?: string;
  albumTitle?: string;
  language?: string;
  body?: string;
  youtubeUrl?: string;
};

const inputCls =
  "w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none";
const labelCls = "mb-1 block text-sm font-medium";

function Err({ errors, k }: { errors?: Record<string, string>; k: string }) {
  if (!errors?.[k]) return null;
  return <p className="mt-1 text-xs text-accent">{errors[k]}</p>;
}

export function ContributeForm({
  prefill = {} as Prefill,
  types,
  languages,
}: {
  prefill?: Prefill;
  types: SectionTypeInfo[];
  languages: { code: string; name: string }[];
}) {
  const t = useTranslations("contribute");
  const isCorrection = Boolean(prefill.songSlug);
  const [dirty, setDirty] = useState(false);
  // inline (pre-submit) hints for the optional detail fields
  const [hints, setHints] = useState<{ email?: string; youtube?: string }>({});
  const defaultLanguage = prefill.language?.toLowerCase() ?? languages[0]?.code ?? "am";
  const [selectedLanguage, setSelectedLanguage] = useState(defaultLanguage);
  const [state, formAction, pending] = useActionState<SubmitState, FormData>(
    submitContribution,
    { status: "idle" }
  );

  if (state.status === "ok") {
    return (
      <div className="border border-rule bg-paper-deep/50 p-8 text-center">
        <p className="font-serif text-2xl">{t("successTitle")}</p>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">
          {t("successBody")}
        </p>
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
      {/* don't block navigation mid-submit — the action is already in flight */}
      <UnsavedChangesGuard active={dirty && !pending} />
      <input type="hidden" name="kind" value={isCorrection ? "CORRECTION" : "NEW_SONG"} />
      {prefill.songSlug && (
        <input type="hidden" name="songSlug" value={prefill.songSlug} />
      )}
      {/* honeypot — hidden from humans */}
      <div className="hidden" aria-hidden>
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {!isCorrection && (
        <p className="border-l-2 border-green pl-3 text-sm text-muted">
          {t("requiredHint")}
        </p>
      )}
      {errors?.form && (
        <p className="border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {errors.form}
        </p>
      )}

      <div>
        <label className={labelCls} htmlFor="title">
          {t("titleLabel")} <span className="text-accent">*</span>
        </label>
        <input
          id="title"
          name="title"
          defaultValue={prefill.title}
          className={inputCls}
          placeholder={t("titlePlaceholder")}
        />
        <Err errors={errors} k="title" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="artistName">
            {t("artistLabel")} {!isCorrection && <span className="text-accent">*</span>}
          </label>
          <input
            id="artistName"
            name="artistName"
            defaultValue={prefill.artistName}
            readOnly={isCorrection}
            className={`${inputCls} ${isCorrection ? "opacity-60" : ""}`}
          />
          <Err errors={errors} k="artistName" />
        </div>
      </div>

      <div>
        <label className={labelCls} htmlFor="language">
          {t("languageLabel")} <span className="text-accent">*</span>
        </label>
        <select
          id="language"
          name="language"
          defaultValue={defaultLanguage}
          className={inputCls}
          onChange={(e) => setSelectedLanguage(e.target.value)}
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.name}
            </option>
          ))}
          <option value="__new__">{t("newLanguageOption")}</option>
        </select>
        <Err errors={errors} k="language" />
      </div>

      {selectedLanguage === "__new__" && (
        <div>
          <label className={labelCls} htmlFor="newLanguage">
            {t("newLanguageLabel")} <span className="text-accent">*</span>
          </label>
          <input
            id="newLanguage"
            name="newLanguage"
            required
            maxLength={40}
            className={inputCls}
            placeholder={t("newLanguagePlaceholder")}
          />
          <Err errors={errors} k="newLanguage" />
        </div>
      )}

      <div>
        <label className={labelCls}>
          {t("lyricsLabel")} <span className="text-accent">*</span>
        </label>
        <LyricsEditor
          name="body"
          initialBody={prefill.body ?? ""}
          error={errors?.body}
          types={types}
        />
      </div>


      <details className="border-t border-rule pt-4">
        <summary className="cursor-pointer text-sm font-medium text-accent">
          {t("optionalDetails")}
        </summary>
        <div className="mt-4 flex flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="albumTitle">{t("albumLabel")}</label>
              <input
                id="albumTitle"
                name="albumTitle"
                defaultValue={prefill.albumTitle}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="youtubeUrl">{t("youtubeLabel")}</label>
              <input
                id="youtubeUrl"
                name="youtubeUrl"
                inputMode="url"
                defaultValue={prefill.youtubeUrl}
                className={inputCls}
                placeholder={t("youtubePlaceholder")}
                onBlur={(e) => {
                  const v = e.target.value.trim();
                  setHints((h) => ({
                    ...h,
                    youtube: v && !YOUTUBE_RE.test(v) ? t("errors.invalidYoutube") : undefined,
                  }));
                }}
              />
              {hints.youtube && <p className="mt-1 text-xs text-accent">{hints.youtube}</p>}
              <Err errors={errors} k="youtubeUrl" />
            </div>
          </div>
        <p className="mb-0 text-sm text-muted">
          {t("contributorInfo")} <span className="text-xs">({t("contributorInfoHint")})</span>
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="contributorName">
              {t("nameLabel")}
            </label>
            <input
              id="contributorName"
              name="contributorName"
              maxLength={60}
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
              inputMode="email"
              autoComplete="email"
              className={inputCls}
              onBlur={(e) => {
                const v = e.target.value.trim();
                setHints((h) => ({
                  ...h,
                  email: v && !EMAIL_RE.test(v) ? t("errors.invalidEmail") : undefined,
                }));
              }}
            />
            {hints.email && <p className="mt-1 text-xs text-accent">{hints.email}</p>}
            <Err errors={errors} k="contributorEmail" />
          </div>
        </div>
        </div>
      </details>

      <label className="flex items-start gap-2 text-sm leading-6">
        <input type="checkbox" name="rightsAffirmed" className="mt-1.5 accent-[#96271a]" />
        <span>{t("rightsCheckbox")}</span>
      </label>
      <Err errors={errors} k="rightsAffirmed" />

      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary self-start px-6 py-2.5 disabled:opacity-50"
      >
        {pending ? t("submitting") : isCorrection ? t("submitEdit") : t("submitNew")}
      </button>
    </form>
  );
}
