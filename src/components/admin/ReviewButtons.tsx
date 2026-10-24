"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { approveSubmission, rejectSubmission } from "@/lib/actions/review";
import { LanguageDecisionPanel } from "./LanguageDecisionPanel";
import { slugify } from "@/lib/review";

type Language = {
  id: string;
  code: string;
  name: string;
  nameLatin: string;
};

export function ReviewButtons({
  submissionId,
  hasNewLanguage = false,
  proposedLanguageName,
  languages,
  proposedAlbumTitle,
  artistAlbums,
}: {
  submissionId: string;
  hasNewLanguage?: boolean;
  proposedLanguageName?: string;
  languages?: Language[];
  proposedAlbumTitle?: string;
  artistAlbums?: { id: string; title: string }[];
}) {
  const router = useRouter();
  const t = useTranslations("admin.review");
  const [pending, start] = useTransition();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [showReject, setShowReject] = useState(false);
  const matched =
    proposedAlbumTitle && artistAlbums
      ? artistAlbums.find(
          (a) => slugify(a.title) === slugify(proposedAlbumTitle),
        )
      : undefined;
  const [applyAlbum, setApplyAlbum] = useState(false);
  const [albumAction, setAlbumAction] = useState<"match" | "create">(
    matched ? "match" : "create",
  );
  const formRef = useRef<HTMLFormElement>(null);

  function runApprove() {
    start(async () => {
      let formData: FormData | undefined;
      if ((hasNewLanguage || proposedAlbumTitle) && formRef.current) {
        formData = new FormData(formRef.current);
      }
      const res = await approveSubmission(submissionId, formData);
      if (res.error) setError(res.error);
      else router.push("/admin/submissions");
    });
  }

  function runReject() {
    start(async () => {
      const res = await rejectSubmission(submissionId, note);
      if (res.error) setError(res.error);
      else router.push("/admin/submissions");
    });
  }

  return (
    <form ref={formRef} className="border-t border-rule pt-6" onSubmit={(e) => e.preventDefault()}>
      {/* LanguageDecisionPanel rendered INSIDE the form so its inputs are captured by FormData */}
      {hasNewLanguage && proposedLanguageName !== undefined && languages !== undefined && (
        <LanguageDecisionPanel
          proposedName={proposedLanguageName}
          languages={languages}
        />
      )}
      {proposedAlbumTitle && artistAlbums && (
        <div className="mb-6 border border-rule px-5 py-4 text-sm">
          <label className="flex items-center gap-2 font-medium">
            <input
              type="checkbox"
              name="applyAlbum"
              checked={applyAlbum}
              onChange={(e) => setApplyAlbum(e.target.checked)}
              className="accent-[#96271a]"
            />
            {t("applyAlbum")}
          </label>
          {applyAlbum && (
            <div className="mt-3 space-y-3">
              <label className="flex items-center gap-1.5">
                <input
                  type="radio"
                  name="albumAction"
                  value="match"
                  checked={albumAction === "match"}
                  onChange={() => setAlbumAction("match")}
                  className="accent-[#96271a]"
                />
                {t("albumMatch")}
              </label>
              {albumAction === "match" && (
                <select
                  name="albumId"
                  defaultValue={matched?.id ?? ""}
                  className="w-full border-[1.5px] border-rule bg-white/70 px-3 py-1.5 text-sm focus:border-accent focus:outline-none"
                >
                  <option value="" disabled>
                    {t("albumSelect")}
                  </option>
                  {artistAlbums.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title}
                    </option>
                  ))}
                </select>
              )}
              <label className="flex items-center gap-1.5">
                <input
                  type="radio"
                  name="albumAction"
                  value="create"
                  checked={albumAction === "create"}
                  onChange={() => setAlbumAction("create")}
                  className="accent-[#96271a]"
                />
                {t("albumCreate", { title: proposedAlbumTitle })}
              </label>
            </div>
          )}
        </div>
      )}
      {error && (
        <p className="mb-4 border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={runApprove}
          className="btn btn-primary px-6 py-2.5 disabled:opacity-50"
        >
          {t("approve")}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => setShowReject((v) => !v)}
          className="btn px-6 py-2.5 disabled:opacity-50"
        >
          {t("reject")}
        </button>
      </div>
      {showReject && (
        <div className="mt-4 flex max-w-lg gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t("notePlaceholder")}
            className="flex-1 border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
          <button
            type="button"
            disabled={pending}
            onClick={runReject}
            className="btn disabled:opacity-50"
          >
            {t("confirmReject")}
          </button>
        </div>
      )}
    </form>
  );
}
