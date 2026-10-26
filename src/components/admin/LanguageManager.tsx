"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  upsertLanguage,
  deleteLanguage,
  type CrudResult,
} from "@/lib/actions/crud";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type LangRow = {
  id: string;
  code: string;
  name: string;
  nameLatin: string;
  approved: boolean;
  builtin: boolean;
  ethiopic: boolean;
  songCount: number;
};

const inputCls =
  "border-[1.5px] border-rule bg-white/70 px-3 py-1.5 text-sm focus:border-accent focus:outline-none";

export function LanguageManager({ languages }: { languages: LangRow[] }) {
  const router = useRouter();
  const t = useTranslations("admin.languages");
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<LangRow | null>(null);

  function run(action: () => Promise<CrudResult>, after?: () => void) {
    start(async () => {
      const res = await action();
      if (res.error) setError(res.error);
      else {
        setError("");
        after?.();
        router.refresh();
      }
    });
  }

  return (
    <div className="max-w-3xl">
      {error && (
        <p className="my-4 border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {error}
        </p>
      )}

      {/* Language rows */}
      <div className="mt-2">
        {languages.map((lang) =>
          editingId === lang.id ? (
            <form
              key={lang.id}
              action={(fd) =>
                run(() => upsertLanguage(fd), () => setEditingId(null))
              }
              className="-mx-3 flex flex-wrap items-center gap-2 border-b border-rule px-3 py-2.5"
            >
              <input type="hidden" name="id" value={lang.id} />
              <input
                name="name"
                defaultValue={lang.name}
                className={`${inputCls} font-serif`}
                aria-label={t("nativeNameLabel")}
              />
              <input
                name="nameLatin"
                defaultValue={lang.nameLatin}
                className={inputCls}
                aria-label={t("latinNameLabel")}
              />
              {lang.builtin ? (
                <input type="hidden" name="approved" value="on" />
              ) : (
                <label className="flex items-center gap-1.5 text-xs">
                  <input
                    type="checkbox"
                    name="approved"
                    defaultChecked={lang.approved}
                    className="accent-[#96271a]"
                  />
                  {t("approvedLabel")}
                </label>
              )}
              <label className="flex items-center gap-1.5 text-xs" title={t("ethiopicHint")}>
                <input
                  type="checkbox"
                  name="ethiopic"
                  defaultChecked={lang.ethiopic}
                  className="accent-[#96271a]"
                />
                {t("ethiopicLabel")}
              </label>
              <span className="ml-auto flex gap-2">
                <button
                  type="submit"
                  disabled={pending}
                  className="btn text-sm disabled:opacity-50"
                >
                  {t("saveBtn")}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="btn text-sm"
                >
                  {t("cancelBtn")}
                </button>
              </span>
            </form>
          ) : (
            <div
              key={lang.id}
              className="row-hover -mx-3 flex flex-wrap items-center gap-3 border-b border-rule px-3 py-2.5"
            >
              <span className="font-medium">{lang.name}</span>
              <span className="text-sm text-muted">{lang.nameLatin}</span>
              <code className="rounded bg-ink/10 px-1.5 py-0.5 text-xs font-mono">
                {lang.code}
              </code>
              {lang.approved ? (
                <span className="rounded bg-green-100 px-1.5 py-0.5 text-[0.65rem] text-green-800">
                  {t("approvedBadge")}
                </span>
              ) : (
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[0.65rem] text-amber-800">
                  {t("pendingBadge")}
                </span>
              )}
              {lang.builtin && (
                <span className="rounded border border-ink/30 px-1.5 py-0.5 text-[0.65rem] text-muted">
                  {t("builtinBadge")}
                </span>
              )}
              {!lang.ethiopic && (
                <span className="rounded border border-ink/30 px-1.5 py-0.5 text-[0.65rem] text-muted">
                  {t("latinScriptBadge")}
                </span>
              )}
              <span className="text-xs text-muted">
                {t("songCount", { n: lang.songCount })}
              </span>
              <span className="ml-auto flex gap-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setEditingId(lang.id)}
                  className="btn text-sm disabled:opacity-50"
                >
                  {t("editBtn")}
                </button>
                <button
                  type="button"
                  disabled={pending || lang.builtin}
                  onClick={() => setDeleting(lang)}
                  className="btn text-sm disabled:opacity-50"
                  title={lang.builtin ? t("builtinDelete") : undefined}
                >
                  {t("deleteBtn")}
                </button>
              </span>
            </div>
          )
        )}
        {languages.length === 0 && (
          <p className="py-6 text-sm text-muted">{t("emptyLanguages")}</p>
        )}
      </div>

      {/* Add language */}
      <form
        action={(fd) => run(() => upsertLanguage(fd))}
        className="mt-6 flex flex-wrap items-end gap-2"
      >
        <input
          name="name"
          placeholder={t("nativeNameLabel")}
          className={inputCls}
          aria-label={t("nativeNameLabel")}
        />
        <input
          name="nameLatin"
          placeholder={t("latinNameLabel")}
          className={inputCls}
          aria-label={t("latinNameLabel")}
        />
        <label className="flex items-center gap-1.5 text-xs">
          <input
            type="checkbox"
            name="approved"
            defaultChecked
            className="accent-[#96271a]"
          />
          {t("approvedLabel")}
        </label>
        <label className="flex items-center gap-1.5 text-xs" title={t("ethiopicHint")}>
          <input type="checkbox" name="ethiopic" defaultChecked className="accent-[#96271a]" />
          {t("ethiopicLabel")}
        </label>
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary text-sm disabled:opacity-50"
        >
          {t("addLanguageBtn")}
        </button>
      </form>

      <ConfirmDialog
        open={deleting !== null}
        title={t("deleteTitle")}
        message={
          deleting
            ? t("deleteMessage", {
                name: deleting.name,
                count: deleting.songCount,
              })
            : ""
        }
        confirmLabel={t("deleteConfirm")}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          const target = deleting!;
          setDeleting(null);
          run(() => deleteLanguage(target.id));
        }}
      />
    </div>
  );
}
