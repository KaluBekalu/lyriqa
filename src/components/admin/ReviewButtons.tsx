"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { approveSubmission, rejectSubmission } from "@/lib/actions/review";

export function ReviewButtons({ submissionId }: { submissionId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [showReject, setShowReject] = useState(false);

  function run(fn: () => Promise<{ error?: string; ok?: boolean }>) {
    start(async () => {
      const res = await fn();
      if (res.error) setError(res.error);
      else router.push("/admin/submissions");
    });
  }

  return (
    <div className="border-t border-rule pt-6">
      {error && (
        <p className="mb-4 border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => approveSubmission(submissionId))}
          className="border border-accent bg-accent px-6 py-2.5 text-sm text-paper hover:bg-accent-soft disabled:opacity-50"
        >
          ✓ አጽድቅ እና አትም
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => setShowReject((v) => !v)}
          className="border border-rule px-6 py-2.5 text-sm hover:border-accent hover:text-accent disabled:opacity-50"
        >
          ✕ ከልክል
        </button>
      </div>
      {showReject && (
        <div className="mt-4 flex max-w-lg gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="ምክንያት (አማራጭ)…"
            className="flex-1 border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => rejectSubmission(submissionId, note))}
            className="border border-rule px-4 py-2 text-sm hover:border-accent hover:text-accent disabled:opacity-50"
          >
            አረጋግጥ
          </button>
        </div>
      )}
    </div>
  );
}
