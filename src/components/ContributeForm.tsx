"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { submitContribution, type SubmitState } from "@/lib/actions/submit";
import { EMAIL_RE } from "@/lib/validate";
import type { SectionTypeInfo } from "@/lib/lyrics";
import type { PickerArtist } from "@/lib/artistMatch";
import { ArtistPicker, type ArtistChoice } from "./ArtistPicker";
import { ArtistBriefPanel, useArtistBrief } from "./ArtistBriefPanel";
import { SongFields, emptySong, inputCls, labelCls, FieldError, type LanguageOption, type SongValues } from "./SongFields";
import { UnsavedChangesGuard } from "./UnsavedChangesGuard";
import { track } from "@/lib/analytics";
import { EVENTS } from "@lyriqa/core";

type Prefill = {
  songSlug?: string;
  title?: string;
  titleLatin?: string;
  artist?: PickerArtist;
  albumTitle?: string;
  language?: string;
  body?: string;
  youtubeUrl?: string;
};

export function ContributeForm({
  prefill = {} as Prefill,
  types,
  languages,
  artists,
}: {
  prefill?: Prefill;
  types: SectionTypeInfo[];
  languages: LanguageOption[];
  artists: PickerArtist[];
}) {
  const t = useTranslations("contribute");
  const isCorrection = Boolean(prefill.songSlug);
  const [dirty, setDirty] = useState(false);
  const [emailHint, setEmailHint] = useState<string | undefined>();
  const [round, setRound] = useState(0); // bumps on "add another" to reset the editor
  const [artist, setArtist] = useState<ArtistChoice | null>(
    prefill.artist ? { kind: "existing", artist: prefill.artist } : null
  );
  const brief = useArtistBrief(artist);
  const [song, setSong] = useState<SongValues>({
    ...emptySong(prefill.language?.toLowerCase() ?? languages[0]?.value ?? "am"),
    title: prefill.title ?? "",
    titleLatin: prefill.titleLatin ?? "",
    body: prefill.body ?? "",
    youtubeUrl: prefill.youtubeUrl ?? "",
  });
  // controlled so values survive React 19's post-action form reset on error
  const [extra, setExtra] = useState({
    albumTitle: prefill.albumTitle ?? "",
    contributorName: "",
    contributorEmail: "",
    rightsAffirmed: false,
  });
  const [state, formAction, pending] = useActionState<SubmitState, FormData>(
    async (prev, fd) => {
      const res = await submitContribution(prev, fd);
      if (res.status === "ok") {
        setDirty(false);
        track(EVENTS.contributionSubmitted, { kind: isCorrection ? "correction" : "new" });
      }
      return res;
    },
    { status: "idle" }
  );
  const [doneRound, setDoneRound] = useState(-1);

  if (state.status === "ok" && doneRound !== round) {
    return (
      <div className="border-[1.5px] border-ink bg-paper-deep/50 p-8 text-center shadow-[3px_3px_0_var(--ink)]">
        <p className="font-serif text-2xl">{t("successTitle")}</p>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">{t("successBody")}</p>
        {!isCorrection && (
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                // keep who and which language; clear the song itself
                setSong((s) => ({ ...emptySong(s.language), newLanguage: s.newLanguage }));
                setDoneRound(round);
                setRound((r) => r + 1);
              }}
            >
              {artist ? t("addAnotherBy", { name: artist.kind === "existing" ? artist.artist.name : artist.name }) : t("addAnother")}
            </button>
            <Link href="/contribute?mode=album" className="btn">
              {t("addAlbumInstead")}
            </Link>
          </div>
        )}
      </div>
    );
  }

  const errors = state.status === "error" && doneRound !== round ? state.errors : undefined;
  const edit = (patch: Partial<SongValues>) => {
    setSong((s) => ({ ...s, ...patch }));
    setDirty(true);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,36rem)_17rem]">
      <form action={formAction} className="flex min-w-0 flex-col gap-6">
        {/* don't block navigation mid-submit — the action is already in flight */}
        <UnsavedChangesGuard active={dirty && !pending} />
        <input type="hidden" name="kind" value={isCorrection ? "CORRECTION" : "NEW_SONG"} />
        {prefill.songSlug && <input type="hidden" name="songSlug" value={prefill.songSlug} />}
        {/* honeypot — hidden from humans */}
        <div className="hidden" aria-hidden>
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {!isCorrection && (
          <p className="border-l-2 border-green pl-3 text-sm text-muted">{t("requiredHint")}</p>
        )}
        {errors?.form && (
          <p className="border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">{errors.form}</p>
        )}

        <div>
          <label className={labelCls} htmlFor="artist">
            {t("artistLabel")} {!isCorrection && <span className="text-accent">*</span>}
          </label>
          <ArtistPicker
            artists={artists}
            value={artist}
            onChange={(c) => {
              setArtist(c);
              setDirty(true);
            }}
            allowNew
            readOnly={isCorrection}
            error={errors?.artistName}
          />
        </div>

        <SongFields
          values={song}
          onChange={edit}
          languages={languages}
          types={types}
          errors={errors}
          allowNewLanguage
          editorKey={round}
        />

        <details className="border-t border-rule pt-4" open={Boolean(prefill.albumTitle)}>
          <summary className="cursor-pointer text-sm font-medium text-accent">{t("optionalDetails")}</summary>
          <div className="mt-4 flex flex-col gap-5">
            <div>
              <label className={labelCls} htmlFor="albumTitle">
                {t("albumLabel")}
              </label>
              <input
                id="albumTitle"
                name="albumTitle"
                list="artist-albums"
                value={extra.albumTitle}
                onChange={(e) => setExtra((x) => ({ ...x, albumTitle: e.target.value }))}
                className={inputCls}
              />
              {/* the picked singer's albums as suggestions */}
              <datalist id="artist-albums">
                {brief?.albums.map((al) => <option key={al.id} value={al.title} />)}
              </datalist>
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
                  value={extra.contributorName}
                  onChange={(e) => setExtra((x) => ({ ...x, contributorName: e.target.value }))}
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
                  value={extra.contributorEmail}
                  onChange={(e) => setExtra((x) => ({ ...x, contributorEmail: e.target.value }))}
                  className={inputCls}
                  onBlur={(e) => {
                    const v = e.target.value.trim();
                    setEmailHint(v && !EMAIL_RE.test(v) ? t("errors.invalidEmail") : undefined);
                  }}
                />
                <FieldError msg={emailHint ?? errors?.contributorEmail} />
              </div>
            </div>
          </div>
        </details>

        <label className="flex items-start gap-2 text-sm leading-6">
          <input
            type="checkbox"
            name="rightsAffirmed"
            checked={extra.rightsAffirmed}
            onChange={(e) => setExtra((x) => ({ ...x, rightsAffirmed: e.target.checked }))}
            className="mt-1.5 accent-[#96271a]"
          />
          <span>{t("rightsCheckbox")}</span>
        </label>
        <FieldError msg={errors?.rightsAffirmed} />

        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary self-start px-6 py-2.5 disabled:opacity-50"
        >
          {pending ? t("submitting") : isCorrection ? t("submitEdit") : t("submitNew")}
        </button>
      </form>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted">{t("singerPanelHeading")}</p>
        <ArtistBriefPanel choice={artist} brief={brief} />
      </aside>
    </div>
  );
}
