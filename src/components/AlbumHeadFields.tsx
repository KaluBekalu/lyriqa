"use client";

import { useTranslations } from "next-intl";
import type { PickerArtist } from "@/lib/artistMatch";
import { ArtistPicker, type ArtistChoice } from "./ArtistPicker";
import { FieldError, NEW_LANGUAGE, inputCls, labelCls, usesEthiopic, type LanguageOption } from "./SongFields";

export type AlbumHead = {
  artist: ArtistChoice | null;
  language: string;
  newLanguage: string;
  title: string;
  titleLatin: string;
  year: string;
};

export const emptyAlbumHead = (language = ""): AlbumHead => ({
  artist: null,
  language,
  newLanguage: "",
  title: "",
  titleLatin: "",
  year: "",
});

/** Client-side check before moving to step 2; keys match the server's. */
export function albumHeadErrors(h: AlbumHead, msg: { title: string; artist: string; language: string; year: string }) {
  const e: Record<string, string> = {};
  if (!h.title.trim()) e.albumTitle = msg.title;
  if (!h.artist) e.artistName = msg.artist;
  if (!h.language || (h.language === NEW_LANGUAGE && !h.newLanguage.trim())) e.language = msg.language;
  if (h.year.trim() && !/^(19|20)\d{2}$/.test(h.year.trim())) e.year = msg.year;
  return e;
}

/**
 * Step 1 of making an album, shared by the public contribute flow and the
 * admin: who, which language (decides the title fields and becomes every
 * track's language), the title and the year. Posts `albumTitle`,
 * `albumTitleLatin`, `year`, `<languageField>`, `newLanguage` and the picker's
 * artist fields.
 */
export function AlbumHeadFields({
  value,
  onChange,
  artists,
  languages,
  errors,
  allowNew = false,
  languageField = "language",
}: {
  value: AlbumHead;
  onChange: (patch: Partial<AlbumHead>) => void;
  artists: PickerArtist[];
  languages: LanguageOption[];
  errors?: Record<string, string | undefined>;
  allowNew?: boolean;
  languageField?: string;
}) {
  const t = useTranslations("songFields");
  const ethiopic = usesEthiopic(languages, value.language);
  return (
    <div className="flex flex-col gap-5">
      <div>
        <label className={labelCls} htmlFor="artist">
          {t("artist")} <span className="text-accent">*</span>
        </label>
        <ArtistPicker
          artists={artists}
          value={value.artist}
          onChange={(artist) => onChange({ artist })}
          allowNew={allowNew}
          error={errors?.artistName}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="ah-language">
            {t("albumLanguage")} <span className="text-accent">*</span>
          </label>
          <select
            id="ah-language"
            name={languageField}
            value={value.language}
            onChange={(e) => onChange({ language: e.target.value })}
            className={inputCls}
          >
            {!value.language && <option value="">—</option>}
            {languages.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
            {allowNew && <option value={NEW_LANGUAGE}>{t("newLanguageOption")}</option>}
          </select>
          <FieldError msg={errors?.language} />
        </div>
        <div>
          <label className={labelCls} htmlFor="ah-year">
            {t("year")}
          </label>
          <input
            id="ah-year"
            name="year"
            inputMode="numeric"
            maxLength={4}
            value={value.year}
            onChange={(e) => onChange({ year: e.target.value.replace(/\D/g, "") })}
            className={inputCls}
          />
          <FieldError msg={errors?.year} />
        </div>
      </div>

      {value.language === NEW_LANGUAGE && (
        <div>
          <label className={labelCls} htmlFor="ah-newLanguage">
            {t("newLanguage")} <span className="text-accent">*</span>
          </label>
          <input
            id="ah-newLanguage"
            name="newLanguage"
            maxLength={40}
            value={value.newLanguage}
            onChange={(e) => onChange({ newLanguage: e.target.value })}
            className={inputCls}
            placeholder={t("newLanguagePlaceholder")}
          />
        </div>
      )}

      <div className={`grid gap-5 ${ethiopic !== false ? "sm:grid-cols-2" : ""}`}>
        <div>
          <label className={labelCls} htmlFor="ah-title">
            {ethiopic ? t("albumTitleGeez") : t("albumTitle")} <span className="text-accent">*</span>
          </label>
          <input
            id="ah-title"
            name="albumTitle"
            value={value.title}
            onChange={(e) => onChange({ title: e.target.value })}
            className={`${inputCls} ${ethiopic ? "font-serif" : ""}`}
          />
          <FieldError msg={errors?.albumTitle} />
        </div>
        {ethiopic !== false ? (
          <div>
            <label className={labelCls} htmlFor="ah-titleLatin">
              {t("titleLatin")}
            </label>
            <input
              id="ah-titleLatin"
              name="albumTitleLatin"
              value={value.titleLatin}
              onChange={(e) => onChange({ titleLatin: e.target.value })}
              className={inputCls}
              placeholder={t("titleLatinPlaceholder")}
            />
          </div>
        ) : (
          <input type="hidden" name="albumTitleLatin" value="" />
        )}
      </div>
    </div>
  );
}
