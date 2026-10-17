"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";
import {
  upsertCategory,
  deleteCategory,
  addSongToCategory,
  removeSongFromCategory,
  type CrudResult,
} from "@/lib/actions/crud";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type Member = { id: string; title: string; artistName: string };
type Result = {
  id: string;
  title: string;
  artistName: string;
  currentInGroup: string | null; // name of the song's category in this group, if any
};

const inputCls =
  "border-[1.5px] border-rule bg-white/70 px-3 py-1.5 text-sm focus:border-accent focus:outline-none";

export function CategoryDetail({
  category,
  members,
  query,
  results,
}: {
  category: {
    id: string;
    name: string;
    nameLatin: string;
    groupId: string;
    groupName: string;
    singleChoice: boolean;
  };
  members: Member[];
  query: string;
  results: Result[];
}) {
  const router = useRouter();
  const t = useTranslations("admin.groups");
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function run(action: () => Promise<CrudResult>) {
    start(async () => {
      const res = await action();
      if (res.error) setError(res.error);
      else {
        setError("");
        router.refresh();
      }
    });
  }

  return (
    <div className="max-w-2xl">
      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        <Link href="/admin/categories" className="hover:text-accent">{t("heading")}</Link>
        {" › "}
        <Link href={`/admin/categories/${category.groupId}`} className="hover:text-accent">
          {category.groupName}
        </Link>
        {" › "}
        {category.nameLatin}
        {category.singleChoice && ` · ${t("singleChoiceShort")}`}
      </p>

      {error && (
        <p className="my-4 border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {error}
        </p>
      )}

      {/* rename / delete */}
      <form
        action={(fd) => run(() => upsertCategory(fd))}
        className="mt-2 flex flex-wrap items-center gap-2 border-b border-rule pb-5"
      >
        <input type="hidden" name="id" value={category.id} />
        <input
          name="name"
          defaultValue={category.name}
          className={`${inputCls} font-serif text-xl font-bold`}
          aria-label={t("categoryNameGeezAria")}
        />
        <input
          name="nameLatin"
          defaultValue={category.nameLatin}
          className={inputCls}
          aria-label={t("nameLatinAria")}
        />
        <span className="ml-auto flex gap-2">
          <button type="submit" disabled={pending} className="btn text-sm disabled:opacity-50">
            {t("saveBtn")}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmingDelete(true)}
            className="btn text-sm disabled:opacity-50"
          >
            {t("deleteBtn")}
          </button>
        </span>
      </form>

      {/* members */}
      <h2 className="mt-8 font-serif text-lg font-bold">
        {t("songsHeading")} <span className="text-sm font-normal text-muted">({members.length})</span>
      </h2>
      <div className="mt-2">
        {members.map((m) => (
          <div
            key={m.id}
            className="row-hover -mx-3 flex items-center gap-3 border-b border-rule px-3 py-2.5"
          >
            <span className="font-serif">{m.title}</span>
            <span className="text-xs text-muted">{m.artistName}</span>
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => removeSongFromCategory(m.id, category.id))}
              className="btn ml-auto text-sm disabled:opacity-50"
            >
              {t("removeBtn")}
            </button>
          </div>
        ))}
        {members.length === 0 && (
          <p className="py-6 text-sm text-muted">{t("emptySongs")}</p>
        )}
      </div>

      {/* search to add */}
      <h2 className="mt-10 font-serif text-lg font-bold">{t("addSongHeading")}</h2>
      <form className="mt-2 max-w-sm">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder={t("searchPlaceholder")}
          className={`${inputCls} w-full`}
        />
      </form>
      <div className="mt-2">
        {results.map((r) => (
          <div
            key={r.id}
            className="row-hover -mx-3 flex items-center gap-3 border-b border-rule px-3 py-2.5"
          >
            <span className="font-serif">{r.title}</span>
            <span className="text-xs text-muted">{r.artistName}</span>
            {category.singleChoice && r.currentInGroup && (
              <span className="text-xs text-accent">{t("willMoveFrom", { name: r.currentInGroup })}</span>
            )}
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => addSongToCategory(r.id, category.id))}
              className="btn ml-auto text-sm disabled:opacity-50"
            >
              {t("addBtn")}
            </button>
          </div>
        ))}
        {query && results.length === 0 && (
          <p className="py-6 text-sm text-muted">{t("noResults")}</p>
        )}
      </div>

      <ConfirmDialog
        open={confirmingDelete}
        title={t("deleteCategoryTitle")}
        message={t("deleteCategoryMessage", { name: category.name, count: members.length })}
        confirmLabel={t("deleteCategoryConfirm")}
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={() => {
          setConfirmingDelete(false);
          start(async () => {
            const res = await deleteCategory(category.id);
            if (res.error) setError(res.error);
            else router.push(`/admin/categories/${category.groupId}`);
          });
        }}
      />
    </div>
  );
}
