"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { upsertCategory, deleteCategory, type CrudResult } from "@/lib/actions/crud";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type Cat = { id: string; name: string; nameLatin: string; songCount: number };

const inputCls =
  "border-[1.5px] border-rule bg-white/70 px-3 py-1.5 text-sm focus:border-accent focus:outline-none";

export function CategoryManager({ categories }: { categories: Cat[] }) {
  const router = useRouter();
  const t = useTranslations("admin.forms");
  const tCat = useTranslations("admin.categories");
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<Cat | null>(null);

  function save(formData: FormData) {
    start(async () => {
      const res: CrudResult = await upsertCategory(formData);
      if (res.error) setError(res.error);
      else {
        setError("");
        router.refresh();
      }
    });
  }

  return (
    <div className="max-w-2xl">
      {error && (
        <p className="mb-4 border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {error}
        </p>
      )}

      {/* create */}
      <form action={save} className="mb-6 flex flex-wrap items-end gap-2 border-b border-rule pb-6">
        <div>
          <label className="mb-1 block text-xs text-muted">{t("nameGeez")}</label>
          <input name="name" placeholder={tCat("namePlaceholder")} className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">{t("nameLatin")}</label>
          <input name="nameLatin" placeholder="Praise" className={inputCls} />
        </div>
        <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-50">
          {tCat("addNew")}
        </button>
      </form>

      {/* edit rows */}
      {categories.map((c) => (
        <form
          key={c.id}
          action={save}
          className="row-hover relative -mx-3 flex flex-wrap items-center gap-2 border-b border-rule px-3 py-2.5"
        >
          <input type="hidden" name="id" value={c.id} />
          <input name="name" defaultValue={c.name} className={inputCls} aria-label={t("nameGeez")} />
          <input name="nameLatin" defaultValue={c.nameLatin} className={inputCls} aria-label="Latin" />
          <span className="text-xs text-muted">{tCat("songCount", { n: c.songCount })}</span>
          <span className="ml-auto flex gap-2">
            <button type="submit" disabled={pending} className="btn text-sm disabled:opacity-50">
              {t("save")}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => setDeleting(c)}
              className="btn text-sm disabled:opacity-50"
            >
              {t("delete")}
            </button>
          </span>
        </form>
      ))}

      <ConfirmDialog
        open={deleting !== null}
        title={tCat("deleteTitle")}
        message={
          deleting
            ? tCat("deleteMessage", { name: deleting.name, count: deleting.songCount })
            : ""
        }
        confirmLabel={t("deleteConfirm")}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          const target = deleting!;
          setDeleting(null);
          start(async () => {
            const res = await deleteCategory(target.id);
            if (res.error) setError(res.error);
            else router.refresh();
          });
        }}
      />
    </div>
  );
}
