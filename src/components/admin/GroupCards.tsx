"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";
import {
  upsertCategoryGroup,
  deleteCategoryGroup,
  type CrudResult,
} from "@/lib/actions/crud";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type Group = {
  id: string;
  name: string;
  nameLatin: string;
  singleChoice: boolean;
  categoryCount: number;
  songCount: number;
  createdAt: string;
  creatorName: string | null;
};

const inputCls =
  "w-full border-[1.5px] border-rule bg-white/70 px-3 py-1.5 text-sm focus:border-accent focus:outline-none";

export function GroupCards({ groups }: { groups: Group[] }) {
  const router = useRouter();
  const t = useTranslations("admin.groups");
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Group | null>(null);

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

  const groupForm = (g?: Group) => (
    <form
      key={g?.id ?? "create"}
      action={(fd) =>
        run(() => upsertCategoryGroup(fd), () => (g ? setEditingId(null) : setCreating(false)))
      }
      className="flex flex-col gap-2"
    >
      {g && <input type="hidden" name="id" value={g.id} />}
      <input
        name="name"
        defaultValue={g?.name}
        placeholder={t("nameGeezPlaceholder")}
        className={`${inputCls} font-serif font-bold`}
        aria-label={t("nameGeezAria")}
      />
      <input
        name="nameLatin"
        defaultValue={g?.nameLatin}
        placeholder={t("nameLatinPlaceholder")}
        className={inputCls}
        aria-label={t("nameLatinAria")}
      />
      <label className="flex items-center gap-1.5 text-xs">
        <input
          type="checkbox"
          name="singleChoice"
          defaultChecked={g?.singleChoice}
          className="accent-[#96271a]"
        />
        {t("singleChoice")}
      </label>
      <div className="mt-1 flex gap-2">
        <button type="submit" disabled={pending} className="btn btn-primary text-sm disabled:opacity-50">
          {t("saveBtn")}
        </button>
        <button
          type="button"
          onClick={() => (g ? setEditingId(null) : setCreating(false))}
          className="btn text-sm"
        >
          {t("cancelBtn")}
        </button>
      </div>
    </form>
  );

  const cardCls = "border-[1.5px] border-ink bg-paper p-5";
  const cardShadow = { boxShadow: "3px 3px 0 var(--ink)" };

  return (
    <div>
      {error && (
        <p className="mb-4 border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => (
          <div key={g.id} className={cardCls} style={cardShadow}>
            {editingId === g.id ? (
              groupForm(g)
            ) : (
              <>
                <Link href={`/admin/categories/${g.id}`} className="group block">
                  <p className="font-serif text-2xl font-bold group-hover:text-accent">
                    {g.name}
                    {g.singleChoice && (
                      <span className="ml-2 align-middle border border-ink/40 px-1.5 py-0.5 text-[0.6rem] text-muted">
                        {t("singleChoiceShort")}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.15em] text-muted">
                    {g.nameLatin}
                  </p>
                </Link>
                <p className="mt-3 text-sm text-muted">
                  {t("catCount", { count: g.categoryCount, songs: g.songCount })}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {t("createdAt", { date: g.createdAt, creator: g.creatorName ?? t("creatorFallback") })}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => {
                      setError("");
                      setEditingId(g.id);
                    }}
                    className="btn text-sm disabled:opacity-50"
                  >
                    {t("editBtn")}
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => setDeleting(g)}
                    className="btn text-sm disabled:opacity-50"
                  >
                    {t("deleteBtn")}
                  </button>
                </div>
              </>
            )}
          </div>
        ))}

        {/* create card */}
        <div className={cardCls} style={cardShadow}>
          {creating ? (
            groupForm()
          ) : (
            <button
              type="button"
              onClick={() => {
                setError("");
                setCreating(true);
              }}
              className="flex h-full min-h-28 w-full items-center justify-center font-serif text-lg hover:text-accent"
            >
              {t("addGroup")}
            </button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleting !== null}
        title={t("deleteTitle")}
        message={
          deleting
            ? t("deleteMessage", { name: deleting.name, count: deleting.categoryCount })
            : ""
        }
        confirmLabel={t("deleteConfirm")}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          const target = deleting!;
          setDeleting(null);
          run(() => deleteCategoryGroup(target.id));
        }}
      />
    </div>
  );
}
