"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";
import {
  upsertCategoryGroup,
  upsertCategory,
  deleteCategory,
  type CrudResult,
} from "@/lib/actions/crud";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type Cat = {
  id: string;
  name: string;
  nameLatin: string;
  songCount: number;
  createdAt: string;
  creatorName: string | null;
};

const inputCls =
  "border-[1.5px] border-rule bg-white/70 px-3 py-1.5 text-sm focus:border-accent focus:outline-none";

export function GroupDetail({
  group,
  categories,
}: {
  group: { id: string; name: string; nameLatin: string; singleChoice: boolean };
  categories: Cat[];
}) {
  const router = useRouter();
  const t = useTranslations("admin.groups");
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null); // category being renamed
  const [deleting, setDeleting] = useState<Cat | null>(null);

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
      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        <Link href="/admin/categories" className="hover:text-accent">{t("heading")}</Link>
        {" › "}{t("breadcrumbGroup")}
      </p>

      {error && (
        <p className="my-4 border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {error}
        </p>
      )}

      {/* group header: rename + toggle */}
      <form
        action={(fd) => run(() => upsertCategoryGroup(fd))}
        className="mt-2 flex flex-wrap items-center gap-2 border-b-[1.5px] border-ink pb-5"
      >
        <input type="hidden" name="id" value={group.id} />
        <input
          name="name"
          defaultValue={group.name}
          className={`${inputCls} font-serif text-xl font-bold`}
          aria-label={t("nameGeezAria")}
        />
        <input
          name="nameLatin"
          defaultValue={group.nameLatin}
          className={inputCls}
          aria-label={t("nameLatinAria")}
        />
        <label className="flex items-center gap-1.5 text-xs">
          <input
            type="checkbox"
            name="singleChoice"
            defaultChecked={group.singleChoice}
            className="accent-[#96271a]"
          />
          {t("singleChoiceLabel")}
        </label>
        <button type="submit" disabled={pending} className="btn ml-auto text-sm disabled:opacity-50">
          {t("saveBtn")}
        </button>
      </form>

      {/* category rows */}
      <h2 className="mt-8 font-serif text-lg font-bold">
        {t("categoriesHeading")} <span className="text-sm font-normal text-muted">({categories.length})</span>
      </h2>
      <div className="mt-2">
        {categories.map((c) =>
          editingId === c.id ? (
            <form
              key={c.id}
              action={(fd) => run(() => upsertCategory(fd), () => setEditingId(null))}
              className="-mx-3 flex flex-wrap items-center gap-2 border-b border-rule px-3 py-2.5"
            >
              <input type="hidden" name="id" value={c.id} />
              <input name="name" defaultValue={c.name} className={inputCls} aria-label={t("categoryNameGeezAria")} />
              <input
                name="nameLatin"
                defaultValue={c.nameLatin}
                className={inputCls}
                aria-label={t("nameLatinAria")}
              />
              <span className="ml-auto flex gap-2">
                <button type="submit" disabled={pending} className="btn text-sm disabled:opacity-50">
                  {t("saveBtn")}
                </button>
                <button type="button" onClick={() => setEditingId(null)} className="btn text-sm">
                  {t("cancelBtn")}
                </button>
              </span>
            </form>
          ) : (
            <div
              key={c.id}
              className="row-hover -mx-3 flex flex-wrap items-center gap-3 border-b border-rule px-3 py-2.5"
            >
              <Link
                href={`/admin/categories/${group.id}/${c.id}`}
                className="flex min-w-0 flex-1 items-baseline gap-3 hover:text-accent"
              >
                <span className="font-medium">{c.name}</span>
                <span className="text-sm text-muted">{c.nameLatin}</span>
              </Link>
              <span className="text-xs text-muted">{t("memberSongCount", { n: c.songCount })}</span>
              <span className="text-xs text-muted">{c.createdAt}</span>
              <span className="text-xs text-muted">{c.creatorName ?? t("creatorFallback")}</span>
              <span className="flex gap-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setEditingId(c.id)}
                  className="btn text-sm disabled:opacity-50"
                >
                  {t("editBtn")}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setDeleting(c)}
                  className="btn text-sm disabled:opacity-50"
                >
                  {t("deleteBtn")}
                </button>
              </span>
            </div>
          )
        )}
        {categories.length === 0 && (
          <p className="py-6 text-sm text-muted">{t("emptyCategories")}</p>
        )}
      </div>

      {/* add category */}
      <form
        action={(fd) => run(() => upsertCategory(fd))}
        className="mt-6 flex flex-wrap items-end gap-2"
      >
        <input type="hidden" name="groupId" value={group.id} />
        <input name="name" placeholder={t("categoryNameGeezPlaceholder")} className={inputCls} aria-label={t("categoryNameGeezAria")} />
        <input
          name="nameLatin"
          placeholder={t("nameLatinPlaceholder")}
          className={inputCls}
          aria-label={t("nameLatinAria")}
        />
        <button type="submit" disabled={pending} className="btn btn-primary text-sm disabled:opacity-50">
          {t("addCategoryBtn")}
        </button>
      </form>

      <ConfirmDialog
        open={deleting !== null}
        title={t("deleteCategoryTitle")}
        message={
          deleting
            ? t("deleteCategoryMessage", { name: deleting.name, count: deleting.songCount })
            : ""
        }
        confirmLabel={t("deleteCategoryConfirm")}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          const target = deleting!;
          setDeleting(null);
          run(() => deleteCategory(target.id));
        }}
      />
    </div>
  );
}
