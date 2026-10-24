"use client";

import { useActionState, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { submitAlbumContribution, type SubmitState } from "@/lib/actions/submit";
import { EMAIL_RE } from "@/lib/validate";
import { UnsavedChangesGuard } from "./UnsavedChangesGuard";

const MAX_TRACKS = 30;

const inputCls =
  "w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none";
const labelCls = "mb-1 block text-sm font-medium";

function Err({ errors, k }: { errors?: Record<string, string>; k: string }) {
  if (!errors?.[k]) return null;
  return <p className="mt-1 text-xs text-accent">{errors[k]}</p>;
}

type Row = {
  id: number;
  title: string;
  trackNo: string;
  body: string;
  youtubeUrl: string;
};

export function AlbumContributeForm({
  languages,
}: {
  languages: { code: string; name: string }[];
}) {
  const t = useTranslations("contribute");
  const [dirty, setDirty] = useState(false);
  const nextId = useRef(2);
  const [rows, setRows] = useState<Row[]>([
    { id: 1, title: "", trackNo: "1", body: "", youtubeUrl: "" },
  ]);
  const defaultLanguage = languages[0]?.code ?? "am";
  // controlled so values survive React 19's post-action form reset on error
  const [head, setHead] = useState({
    albumTitle: "",
    artistName: "",
    year: "",
    newLanguage: "",
    contributorName: "",
    contributorEmail: "",
    rightsAffirmed: false,
  });
  const setH = (patch: Partial<typeof head>) => setHead((h) => ({ ...h, ...patch }));
  const [selectedLanguage, setSelectedLanguage] = useState(defaultLanguage);
  const [emailHint, setEmailHint] = useState<string | undefined>();
  const [state, formAction, pending] = useActionState<SubmitState, FormData>(
    submitAlbumContribution,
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

  const update = (id: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const addRow = () => {
    setDirty(true);
    setRows((rs) => {
      if (rs.length >= MAX_TRACKS) return rs;
      const nums = rs.map((r) => Number(r.trackNo)).filter((n) => Number.isFinite(n) && n > 0);
      const next = (nums.length ? Math.max(...nums) : rs.length) + 1;
      return [
        ...rs,
        { id: nextId.current++, title: "", trackNo: String(next), body: "", youtubeUrl: "" },
      ];
    });
  };

  const removeRow = (id: number) => {
    setDirty(true);
    setRows((rs) => (rs.length > 1 ? rs.filter((r) => r.id !== id) : rs));
  };

  return (
    <form
      action={formAction}
      onChange={() => setDirty(true)}
      className="flex max-w-xl flex-col gap-5"
    >
      <UnsavedChangesGuard active={dirty && !pending} />
      {/* honeypot — hidden from humans */}
      <div className="hidden" aria-hidden>
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <p className="border-l-2 border-green pl-3 text-sm text-muted">{t("albumFormHint")}</p>
      {errors?.form && (
        <p className="border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {errors.form}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="albumTitle">
            {t("albumTitleFieldLabel")} <span className="text-accent">*</span>
          </label>
          <input
            id="albumTitle"
            name="albumTitle"
            value={head.albumTitle}
            onChange={(e) => setH({ albumTitle: e.target.value })}
            className={inputCls}
          />
          <Err errors={errors} k="albumTitle" />
        </div>
        <div>
          <label className={labelCls} htmlFor="artistName">
            {t("artistFieldLabel")} <span className="text-accent">*</span>
          </label>
          <input
            id="artistName"
            name="artistName"
            value={head.artistName}
            onChange={(e) => setH({ artistName: e.target.value })}
            className={inputCls}
          />
          <Err errors={errors} k="artistName" />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="year">
            {t("albumYearLabel")}
          </label>
          <input
            id="year"
            name="year"
            inputMode="numeric"
            maxLength={4}
            value={head.year}
            onChange={(e) => setH({ year: e.target.value })}
            className={inputCls}
          />
          <Err errors={errors} k="year" />
        </div>
        <div>
          <label className={labelCls} htmlFor="language">
            {t("languageLabel")} <span className="text-accent">*</span>
          </label>
          <select
            id="language"
            name="language"
            value={selectedLanguage}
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
            value={head.newLanguage}
            onChange={(e) => setH({ newLanguage: e.target.value })}
            className={inputCls}
            placeholder={t("newLanguagePlaceholder")}
          />
          <Err errors={errors} k="newLanguage" />
        </div>
      )}

      <div className="border-t border-rule pt-4">
        <h2 className="font-serif text-xl font-bold">{t("tracksHeading")}</h2>
        <Err errors={errors} k="tracksCount" />
        <Err errors={errors} k="tracksDuplicate" />
        <div className="mt-3 flex flex-col gap-4">
          {rows.map((r, i) => (
            <fieldset key={r.id} className="border border-rule bg-paper-deep/30 p-4">
              <legend className="px-1 text-sm font-medium">
                {t("trackLabel", { n: i + 1 })}
              </legend>
              <div className="grid gap-4 sm:grid-cols-[5rem_1fr]">
                <div>
                  <label className={labelCls} htmlFor={`trackNo-${r.id}`}>
                    {t("trackNoLabel")}
                  </label>
                  <input
                    id={`trackNo-${r.id}`}
                    name={`tracks[${i}][trackNo]`}
                    inputMode="numeric"
                    maxLength={4}
                    value={r.trackNo}
                    onChange={(e) => update(r.id, { trackNo: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls} htmlFor={`title-${r.id}`}>
                    {t("trackTitleLabel")} <span className="text-accent">*</span>
                  </label>
                  <input
                    id={`title-${r.id}`}
                    name={`tracks[${i}][title]`}
                    value={r.title}
                    onChange={(e) => update(r.id, { title: e.target.value })}
                    className={inputCls}
                  />
                  <Err errors={errors} k={`tracks.${i}.title`} />
                </div>
              </div>
              <div className="mt-4">
                <label className={labelCls} htmlFor={`body-${r.id}`}>
                  {t("trackLyricsLabel")}
                </label>
                <textarea
                  id={`body-${r.id}`}
                  name={`tracks[${i}][body]`}
                  rows={5}
                  value={r.body}
                  onChange={(e) => update(r.id, { body: e.target.value })}
                  className={inputCls}
                />
                <Err errors={errors} k={`tracks.${i}.body`} />
              </div>
              <div className="mt-4">
                <label className={labelCls} htmlFor={`yt-${r.id}`}>
                  {t("trackYoutubeLabel")}
                </label>
                <input
                  id={`yt-${r.id}`}
                  name={`tracks[${i}][youtubeUrl]`}
                  inputMode="url"
                  value={r.youtubeUrl}
                  onChange={(e) => update(r.id, { youtubeUrl: e.target.value })}
                  className={inputCls}
                  placeholder={t("youtubePlaceholder")}
                />
                <Err errors={errors} k={`tracks.${i}.youtubeUrl`} />
              </div>
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeRow(r.id)}
                  className="mt-3 text-xs text-accent underline"
                >
                  {t("removeTrack")}
                </button>
              )}
            </fieldset>
          ))}
        </div>
        {rows.length < MAX_TRACKS && (
          <button type="button" onClick={addRow} className="btn mt-3 px-4 py-2 text-sm">
            {t("addTrack")}
          </button>
        )}
      </div>

      <div className="border-t border-rule pt-4">
        <p className="mb-3 text-sm text-muted">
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
              value={head.contributorName}
              onChange={(e) => setH({ contributorName: e.target.value })}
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
              value={head.contributorEmail}
              onChange={(e) => setH({ contributorEmail: e.target.value })}
              className={inputCls}
              onBlur={(e) => {
                const v = e.target.value.trim();
                setEmailHint(v && !EMAIL_RE.test(v) ? t("errors.invalidEmail") : undefined);
              }}
            />
            {emailHint && <p className="mt-1 text-xs text-accent">{emailHint}</p>}
            <Err errors={errors} k="contributorEmail" />
          </div>
        </div>
      </div>

      <label className="flex items-start gap-2 text-sm leading-6">
        <input
          type="checkbox"
          name="rightsAffirmed"
          checked={head.rightsAffirmed}
          onChange={(e) => setH({ rightsAffirmed: e.target.checked })}
          className="mt-1.5 accent-[#96271a]" />
        <span>{t("rightsCheckbox")}</span>
      </label>
      <Err errors={errors} k="rightsAffirmed" />

      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary self-start px-6 py-2.5 disabled:opacity-50"
      >
        {pending ? t("submitting") : t("submitAlbum")}
      </button>
    </form>
  );
}
