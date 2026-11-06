"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { submitAlbumContribution, type SubmitState } from "@/lib/actions/submit";
import { track } from "@/lib/analytics";
import { EVENTS } from "@lyriqa/core";
import { EMAIL_RE } from "@/lib/validate";
import type { SectionTypeInfo } from "@/lib/lyrics";
import type { PickerArtist } from "@/lib/artistMatch";
import { nextFreeTrackNo, placeInList, planTrackPlacement } from "@/lib/tracks";
import { TrackConflictDialog, parseTrackNo } from "./TrackConflict";
import { AlbumHeadFields, albumHeadErrors, emptyAlbumHead, type AlbumHead } from "./AlbumHeadFields";
import { ArtistBriefPanel, useArtistBrief } from "./ArtistBriefPanel";
import { FieldError, SongFields, emptySong, inputCls, labelCls, type LanguageOption, type SongValues } from "./SongFields";
import { UnsavedChangesGuard } from "./UnsavedChangesGuard";

const MAX_TRACKS = 30;
const DRAFT_KEY = "lyriqa:album-draft";

type DraftTrack = SongValues & { id: string; trackNo: string };
type Draft = { step: 1 | 2; head: AlbumHead; tracks: DraftTrack[] };

let seq = 0;
const newId = () => `t${Date.now().toString(36)}${seq++}`;
const asRef = (t: DraftTrack) => ({ id: t.id, title: t.title, trackNo: t.trackNo ? Number(t.trackNo) : null });

/**
 * Contribute an album in two steps: the album itself, then its songs one by
 * one with the same fields as a single song. The draft lives in the browser
 * (and survives a refresh) until it goes to review as one submission.
 */
export function AlbumWizard({
  languages,
  types,
  artists,
}: {
  languages: LanguageOption[];
  types: SectionTypeInfo[];
  artists: PickerArtist[];
}) {
  const t = useTranslations("contribute");
  const tw = useTranslations("albumWizard");
  const [step, setStep] = useState<1 | 2>(1);
  const [head, setHead] = useState<AlbumHead>(emptyAlbumHead(languages[0]?.value ?? "am"));
  const [tracks, setTracks] = useState<DraftTrack[]>([]);
  const [current, setCurrent] = useState<DraftTrack>({ ...emptySong(head.language), id: newId(), trackNo: "1" });
  const [editingSaved, setEditingSaved] = useState(false);
  const [headErrors, setHeadErrors] = useState<Record<string, string>>({});
  const [trackError, setTrackError] = useState<Record<string, string>>({});
  const [contrib, setContrib] = useState({ name: "", email: "", rights: false });
  const [emailHint, setEmailHint] = useState<string | undefined>();
  const [confirmingTrack, setConfirmingTrack] = useState(false);
  const restored = useRef(false);
  const brief = useArtistBrief(head.artist);

  const [state, formAction, pending] = useActionState<SubmitState, FormData>(
    async (prev, fd) => {
      const res = await submitAlbumContribution(prev, fd);
      if (res.status === "ok") track(EVENTS.contributionSubmitted, { kind: "album" });
      return res;
    },
    { status: "idle" }
  );

  // restore / persist the draft (best effort: storage can be unavailable)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw) as Draft;
        setHead(d.head);
        setTracks(d.tracks);
        setStep(d.step);
        setCurrent({ ...emptySong(d.head.language), id: newId(), trackNo: String(nextFreeTrackNo(d.tracks.map(asRef))) });
      }
    } catch {}
    restored.current = true;
  }, []);
  useEffect(() => {
    if (!restored.current) return;
    try {
      if (state.status === "ok") localStorage.removeItem(DRAFT_KEY);
      else localStorage.setItem(DRAFT_KEY, JSON.stringify({ step, head, tracks } satisfies Draft));
    } catch {}
  }, [step, head, tracks, state.status]);

  if (state.status === "ok") {
    return (
      <div className="border-[1.5px] border-ink bg-paper-deep/50 p-8 text-center shadow-[3px_3px_0_var(--ink)]">
        <p className="font-serif text-2xl">{t("successTitle")}</p>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">{t("successBody")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href="/contribute?mode=album" className="btn btn-primary">
            {tw("anotherAlbum")}
          </a>
          <a href="/contribute" className="btn">
            {tw("singleSong")}
          </a>
        </div>
      </div>
    );
  }

  const serverErrors = state.status === "error" ? state.errors : undefined;
  const dirty = Boolean(head.title || head.artist || tracks.length || current.title);
  const hasCurrent = current.title.trim() !== "";
  const submitTracks = hasCurrent && !editingSaved ? [...tracks, current] : tracks;

  function goToSongs() {
    const e = albumHeadErrors(head, {
      title: t("errors.titleRequired"),
      artist: t("errors.artistRequired"),
      language: t("errors.languageRequired"),
      year: t("errors.invalidYear"),
    });
    setHeadErrors(e);
    if (Object.keys(e).length) return;
    setCurrent((c) => ({ ...c, language: head.language, newLanguage: head.newLanguage }));
    setStep(2);
  }

  function saveCurrent(): boolean {
    const e: Record<string, string> = {};
    if (!current.title.trim()) e.title = t("errors.titleRequired");
    const lines = current.body.split("\n").filter((l) => l.trim());
    if (lines.length === 1) e.body = t("errors.bodyTooShort");
    setTrackError(e);
    if (Object.keys(e).length) return false;
    const n = Number(current.trackNo);
    const trackNo = current.trackNo && n > 0 ? n : null;
    setTracks((ts) => {
      const list = editingSaved ? ts.map((x) => (x.id === current.id ? current : x)) : [...ts, current];
      const placed = placeInList(list.map((x) => ({ ...x, ...asRef(x) })), current.id, trackNo);
      return placed
        .map(({ trackNo: tn, ...x }) => ({ ...x, trackNo: tn == null ? "" : String(tn) }) as DraftTrack)
        .sort((a, b) => (Number(a.trackNo) || 999) - (Number(b.trackNo) || 999));
    });
    return true;
  }

  const currentNo = parseTrackNo(current.trackNo);
  const currentPlan = planTrackPlacement(tracks.map(asRef), editingSaved ? current.id : null, currentNo);

  function commitCurrent() {
    if (saveCurrent()) startNext(editingSaved ? tracks : [...tracks, current]);
  }

  function startNext(list = tracks) {
    setEditingSaved(false);
    setTrackError({});
    setCurrent({
      ...emptySong(head.language),
      newLanguage: head.newLanguage,
      id: newId(),
      trackNo: String(nextFreeTrackNo(list.map(asRef))),
    });
  }

  return (
    <div>
      <ol className="mb-8 flex items-center gap-3 text-sm" aria-label={tw("stepsAria")}>
        {[tw("step1"), tw("step2")].map((label, i) => {
          const n = (i + 1) as 1 | 2;
          const on = step === n;
          return (
            <li key={label} className="flex items-center gap-3">
              {i > 0 && <span aria-hidden className="h-px w-8 bg-ink/40" />}
              <button
                type="button"
                disabled={n === 2 && step === 1}
                onClick={() => (n === 1 ? setStep(1) : goToSongs())}
                aria-current={on ? "step" : undefined}
                className={`flex items-center gap-2 ${on ? "font-medium text-ink" : "text-muted"}`}
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center border-[1.5px] border-ink font-serif ${
                    on ? "bg-ink text-paper" : "bg-paper"
                  }`}
                >
                  {n}
                </span>
                {label}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,36rem)_17rem]">
        <form action={formAction} className="flex min-w-0 flex-col gap-6">
          <UnsavedChangesGuard active={dirty && !pending} />
          <div className="hidden" aria-hidden>
            <label>
              Website
              <input type="text" name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          {serverErrors?.form && (
            <p className="border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">{serverErrors.form}</p>
          )}

          {/* step 1 stays mounted (hidden) so its fields post with the final submit */}
          <div className={step === 1 ? "flex flex-col gap-6" : "hidden"}>
            <p className="border-l-2 border-green pl-3 text-sm text-muted">{tw("step1Hint")}</p>
            <AlbumHeadFields
              value={head}
              onChange={(p) => setHead((h) => ({ ...h, ...p }))}
              artists={artists}
              languages={languages}
              errors={{ ...serverErrors, ...headErrors }}
              allowNew
            />
            <button type="button" onClick={goToSongs} className="btn btn-primary self-start px-6 py-2.5">
              {tw("next")}
            </button>
          </div>

          {step === 2 && (
            <>
              <div className="flex items-center gap-4 border-[1.5px] border-ink bg-paper-deep/40 p-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted">{tw("albumLabel")}</p>
                  <p className="truncate font-serif text-xl font-semibold">{head.title}</p>
                  <p className="truncate text-sm text-muted">
                    {[head.artist?.kind === "existing" ? head.artist.artist.name : head.artist?.name, head.year]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <button type="button" onClick={() => setStep(1)} className="text-sm text-accent hover:underline">
                  {tw("editAlbum")}
                </button>
              </div>

              <section>
                <h2 className="rule-double mb-3 font-serif text-xl font-bold">
                  {tw("tracksHeading", { count: tracks.length })}
                </h2>
                {tracks.length === 0 ? (
                  <p className="text-sm text-muted">{tw("noTracksYet")}</p>
                ) : (
                  <ol>
                    {tracks.map((tr) => (
                      <li
                        key={tr.id}
                        className={`flex items-baseline gap-3 border-b border-rule py-2 ${
                          editingSaved && current.id === tr.id ? "bg-paper-deep/60" : ""
                        }`}
                      >
                        <span className="w-6 shrink-0 text-right font-serif text-sm tabular-nums text-accent/70">
                          {tr.trackNo || "·"}
                        </span>
                        <span className="min-w-0 flex-1 truncate font-serif">{tr.title}</span>
                        {!tr.body.trim() && <span className="text-xs text-muted">{tw("noLyrics")}</span>}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSaved(true);
                            setTrackError({});
                            setCurrent(tr);
                          }}
                          className="text-sm text-accent hover:underline"
                        >
                          {tw("editTrack")}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const rest = tracks.filter((x) => x.id !== tr.id);
                            setTracks(rest);
                            if (current.id === tr.id) startNext(rest);
                          }}
                          className="text-sm text-muted hover:text-accent"
                          aria-label={tw("removeTrack", { title: tr.title })}
                        >
                          ✕
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
              </section>

              {(tracks.length < MAX_TRACKS || editingSaved) && (
                <section className="border-[1.5px] border-ink bg-paper p-4 shadow-[3px_3px_0_var(--ink)] sm:p-5">
                  <h3 className="mb-4 font-serif text-lg font-semibold">
                    {editingSaved ? tw("editingTrack", { title: current.title }) : tw("newTrack", { n: tracks.length + 1 })}
                  </h3>
                  {/* the editor's own fields post too, but the action reads only tracks[i][…] below */}
                  <fieldset className="contents">
                    <SongFields
                      values={current}
                      onChange={(p) => setCurrent((c) => ({ ...c, ...p }))}
                      languages={languages}
                      types={types}
                      errors={trackError}
                      languageField="draft-language"
                      lockLanguage
                      track={{ tracks: tracks.map(asRef), songId: editingSaved ? current.id : null }}
                      editorKey={current.id}
                      lyricsRequired={false}
                    />
                  </fieldset>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => (currentPlan.kind !== "free" ? setConfirmingTrack(true) : commitCurrent())}
                      className="btn btn-primary"
                    >
                      {editingSaved ? tw("saveChanges") : tw("saveAndNext")}
                    </button>
                    {editingSaved && (
                      <button type="button" onClick={() => startNext()} className="btn">
                        {tw("cancelEdit")}
                      </button>
                    )}
                  </div>
                </section>
              )}

              {/* the real payload, built from the saved list */}
              {submitTracks.map((tr, i) => (
                <div key={tr.id} className="hidden">
                  <input type="hidden" name={`tracks[${i}][title]`} value={tr.title} />
                  <input type="hidden" name={`tracks[${i}][titleLatin]`} value={tr.titleLatin} />
                  <input type="hidden" name={`tracks[${i}][trackNo]`} value={tr.trackNo} />
                  <input type="hidden" name={`tracks[${i}][body]`} value={tr.body} />
                  <input type="hidden" name={`tracks[${i}][youtubeUrl]`} value={tr.youtubeUrl} />
                </div>
              ))}

              <section className="flex flex-col gap-5 border-t border-rule pt-6">
                <p className="text-sm text-muted">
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
                      value={contrib.name}
                      onChange={(e) => setContrib((c) => ({ ...c, name: e.target.value }))}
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
                      value={contrib.email}
                      onChange={(e) => setContrib((c) => ({ ...c, email: e.target.value }))}
                      onBlur={(e) => {
                        const v = e.target.value.trim();
                        setEmailHint(v && !EMAIL_RE.test(v) ? t("errors.invalidEmail") : undefined);
                      }}
                      className={inputCls}
                    />
                    <FieldError msg={emailHint ?? serverErrors?.contributorEmail} />
                  </div>
                </div>
                <label className="flex items-start gap-2 text-sm leading-6">
                  <input
                    type="checkbox"
                    name="rightsAffirmed"
                    checked={contrib.rights}
                    onChange={(e) => setContrib((c) => ({ ...c, rights: e.target.checked }))}
                    className="mt-1.5 accent-[#96271a]"
                  />
                  <span>{t("rightsCheckbox")}</span>
                </label>
                <FieldError msg={serverErrors?.rightsAffirmed} />
                {serverErrors &&
                  Object.entries(serverErrors)
                    .filter(([k]) => k.startsWith("tracks"))
                    .map(([k, v]) => <FieldError key={k} msg={v} />)}
                {hasCurrent && !editingSaved && <p className="text-xs text-muted">{tw("currentIncluded")}</p>}
                <button
                  type="submit"
                  disabled={pending || submitTracks.length === 0}
                  className="btn btn-primary self-start px-6 py-2.5 disabled:opacity-50"
                >
                  {pending ? t("submitting") : tw("submit", { count: submitTracks.length })}
                </button>
              </section>
            </>
          )}
        </form>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted">{t("singerPanelHeading")}</p>
          <ArtistBriefPanel choice={head.artist} brief={brief} />
        </aside>
        <TrackConflictDialog
          plan={currentPlan}
          n={currentNo}
          open={confirmingTrack}
          onCancel={() => setConfirmingTrack(false)}
          onConfirm={() => {
            setConfirmingTrack(false);
            commitCurrent();
          }}
        />
      </div>
    </div>
  );
}
