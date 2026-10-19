"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { approveSubmission, rejectSubmission } from "@/lib/actions/review";
import { LanguageDecisionPanel } from "./LanguageDecisionPanel";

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
}: {
  submissionId: string;
  hasNewLanguage?: boolean;
  proposedLanguageName?: string;
  languages?: Language[];
}) {
  const router = useRouter();
  const t = useTranslations("admin.review");
  const [pending, start] = useTransition();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [showReject, setShowReject] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  function runApprove() {
    start(async () => {
      let formData: FormData | undefined;
      if (hasNewLanguage && formRef.current) {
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
