"use client";

import { useTranslations } from "next-intl";
import type { SectionTypeInfo } from "@/lib/lyrics";
import { YOUTUBE_RE } from "@/lib/validate";
import { planTrackPlacement, type TrackRef } from "@/lib/tracks";
import { LyricsEditor } from "./LyricsEditor";
import { TrackConflictNotice, parseTrackNo } from "./TrackConflict";

export type LanguageOption = { value: string; label: string; ethiopic: boolean };

export type SongValues = {
  title: string;
  titleLatin: string;
  language: string;
  newLanguage: string;
  trackNo: string;
  body: string;
  youtubeUrl: string;
};

export const emptySong = (language = ""): SongValues => ({
  title: "",
  titleLatin: "",
  language,
  newLanguage: "",
  trackNo: "",
  body: "",
  youtubeUrl: "",
});

export const NEW_LANGUAGE = "__new__";

export const inputCls =
  "w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none";
export const labelCls = "mb-1 block text-sm font-medium";

export function FieldError({ msg }: { msg?: string }) {
  return msg ? <p className="mt-1 text-xs text-accent">{msg}</p> : null;
}

/** Ge'ez-script languages get a Ge'ez title plus a Latin one; others a single title. */
export function usesEthiopic(languages: LanguageOption[], value: string): boolean | null {
  if (value === NEW_LANGUAGE) return null;
  return languages.find((l) => l.value === value)?.ethiopic ?? true;
}

/**
 * The fields every song form shares: language first (it decides the title
 * fields), titles, optional track number with a conflict notice, the
 * sectioned lyrics editor and a YouTube link. Controlled; posts plain fields
 * (`title`, `titleLatin`, `<languageField>`, `newLanguage`, `trackNo`, `body`,
 * `youtubeUrl`) so it drops into a server-action form.
 */
export function SongFields({
  values,
  onChange,
  languages,
  types,
  errors,
  languageField = "language",
  allowNewLanguage = false,
  lockLanguage = false,
  track,
  editorKey,
  lyricsRequired = true,
}: {
  values: SongValues;
  onChange: (patch: Partial<SongValues>) => void;
  languages: LanguageOption[];
  types: SectionTypeInfo[];
  errors?: Record<string, string | undefined>;
  languageField?: string;
  allowNewLanguage?: boolean;
  lockLanguage?: boolean;
  /** Show the track number, checked against the album's current tracks. */
  track?: { tracks: TrackRef[]; songId: string | null };
  /** Changing it remounts the lyrics editor with `values.body` (next track). */
  editorKey?: string | number;
  lyricsRequired?: boolean;
}) {
  const t = useTranslations("songFields");
  const ethiopic = usesEthiopic(languages, values.language);
  const trackNo = parseTrackNo(values.trackNo);
  const plan = track ? planTrackPlacement(track.tracks, track.songId, trackNo) : null;
  const ytBad = values.youtubeUrl.trim() !== "" && !YOUTUBE_RE.test(values.youtubeUrl.trim());

  return (
    <div className="flex flex-col gap-5">
      <div>
        <label className={labelCls} htmlFor="sf-language">
          {t("language")} <span className="text-accent">*</span>
        </label>
        {lockLanguage && <input type="hidden" name={languageField} value={values.language} />}
        <select
          id="sf-language"
          name={lockLanguage ? undefined : languageField}
          value={values.language}
          disabled={lockLanguage}
          onChange={(e) => onChange({ language: e.target.value })}
          className={`${inputCls} ${lockLanguage ? "opacity-60" : ""}`}
        >
          {!values.language && <option value="">—</option>}
          {languages.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
          {allowNewLanguage && <option value={NEW_LANGUAGE}>{t("newLanguageOption")}</option>}
        </select>
        <FieldError msg={errors?.language} />
      </div>

      {values.language === NEW_LANGUAGE && (
        <div>
          <label className={labelCls} htmlFor="sf-newLanguage">
            {t("newLanguage")} <span className="text-accent">*</span>
          </label>
          <input
            id="sf-newLanguage"
            name="newLanguage"
            maxLength={40}
            value={values.newLanguage}
            onChange={(e) => onChange({ newLanguage: e.target.value })}
            className={inputCls}
            placeholder={t("newLanguagePlaceholder")}
          />
          <FieldError msg={errors?.newLanguage} />
        </div>
      )}

      <div className={`grid gap-5 ${track ? "sm:grid-cols-[5.5rem_1fr]" : ""}`}>
        {track && (
          <div>
            <label className={labelCls} htmlFor="sf-trackNo">
              {t("trackNo")}
            </label>
            <input
              id="sf-trackNo"
              name="trackNo"
              inputMode="numeric"
              maxLength={3}
              value={values.trackNo}
              onChange={(e) => onChange({ trackNo: e.target.value.replace(/\D/g, "") })}
              className={inputCls}
            />
          </div>
        )}
        <div className={`grid gap-5 ${ethiopic !== false ? "sm:grid-cols-2" : ""}`}>
          <div>
            <label className={labelCls} htmlFor="sf-title">
              {ethiopic ? t("titleGeez") : t("title")} <span className="text-accent">*</span>
            </label>
            <input
              id="sf-title"
              name="title"
              value={values.title}
              onChange={(e) => onChange({ title: e.target.value })}
              className={`${inputCls} ${ethiopic ? "font-serif" : ""}`}
            />
            <FieldError msg={errors?.title} />
          </div>
          {ethiopic !== false ? (
            <div>
              <label className={labelCls} htmlFor="sf-titleLatin">
                {t("titleLatin")}
              </label>
              <input
                id="sf-titleLatin"
                name="titleLatin"
                value={values.titleLatin}
                onChange={(e) => onChange({ titleLatin: e.target.value })}
                className={inputCls}
                placeholder={t("titleLatinPlaceholder")}
              />
            </div>
          ) : (
            <input type="hidden" name="titleLatin" value="" />
          )}
        </div>
      </div>
      <TrackConflictNotice plan={plan} n={trackNo} />

      <div>
        <label className={labelCls}>
          {t("lyrics")} {lyricsRequired && <span className="text-accent">*</span>}
        </label>
        <LyricsEditor
          key={editorKey}
          name="body"
          initialBody={values.body}
          error={errors?.body}
          types={types}
          onChange={(body) => {
            if (body !== values.body) onChange({ body });
          }}
        />
      </div>

      <div>
        <label className={labelCls} htmlFor="sf-youtube">
          {t("youtube")}
        </label>
        <input
          id="sf-youtube"
          name="youtubeUrl"
          inputMode="url"
          value={values.youtubeUrl}
          onChange={(e) => onChange({ youtubeUrl: e.target.value })}
          className={inputCls}
          placeholder="https://www.youtube.com/watch?v=…"
        />
        <FieldError msg={errors?.youtubeUrl ?? (ytBad ? t("invalidYoutube") : undefined)} />
      </div>
    </div>
  );
}
