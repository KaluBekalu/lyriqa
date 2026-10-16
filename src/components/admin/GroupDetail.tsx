"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
        <Link href="/admin/categories" className="hover:text-accent">ምድቦች</Link>
        {" › "}ቡድን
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
          aria-label="የቡድን ስም (ግዕዝ)"
        />
        <input
          name="nameLatin"
          defaultValue={group.nameLatin}
          className={inputCls}
          aria-label="Name (Latin)"
        />
        <label className="flex items-center gap-1.5 text-xs">
          <input
            type="checkbox"
            name="singleChoice"
            defaultChecked={group.singleChoice}
            className="accent-[#96271a]"
          />
          ነጠላ ምርጫ
        </label>
        <button type="submit" disabled={pending} className="btn ml-auto text-sm disabled:opacity-50">
          አስቀምጥ
        </button>
      </form>

      {/* category rows */}
      <h2 className="mt-8 font-serif text-lg font-bold">
        ምድቦች <span className="text-sm font-normal text-muted">({categories.length})</span>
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
              <input name="name" defaultValue={c.name} className={inputCls} aria-label="ስም (ግዕዝ)" />
              <input
                name="nameLatin"
                defaultValue={c.nameLatin}
                className={inputCls}
                aria-label="Name (Latin)"
              />
              <span className="ml-auto flex gap-2">
                <button type="submit" disabled={pending} className="btn text-sm disabled:opacity-50">
                  አስቀምጥ
                </button>
                <button type="button" onClick={() => setEditingId(null)} className="btn text-sm">
                  ተመለስ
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
              <span className="text-xs text-muted">{c.songCount} መዝሙር</span>
              <span className="text-xs text-muted">{c.createdAt}</span>
              <span className="text-xs text-muted">{c.creatorName ?? "ዘር"}</span>
              <span className="flex gap-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setEditingId(c.id)}
                  className="btn text-sm disabled:opacity-50"
                >
                  አርትዕ
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setDeleting(c)}
                  className="btn text-sm disabled:opacity-50"
                >
                  ሰርዝ
                </button>
              </span>
            </div>
          )
        )}
        {categories.length === 0 && (
          <p className="py-6 text-sm text-muted">በዚህ ቡድን ገና ምድብ የለም።</p>
        )}
      </div>

      {/* add category */}
      <form
        action={(fd) => run(() => upsertCategory(fd))}
        className="mt-6 flex flex-wrap items-end gap-2"
      >
        <input type="hidden" name="groupId" value={group.id} />
        <input name="name" placeholder="ስም (ግዕዝ)" className={inputCls} aria-label="ስም (ግዕዝ)" />
        <input
          name="nameLatin"
          placeholder="Name (Latin)"
          className={inputCls}
          aria-label="Name (Latin)"
        />
        <button type="submit" disabled={pending} className="btn btn-primary text-sm disabled:opacity-50">
          + ምድብ ጨምር
        </button>
      </form>

      <ConfirmDialog
        open={deleting !== null}
        title="ምድቡ ይሰረዝ?"
        message={
          deleting
            ? `«${deleting.name}» ይወገዳል። በምድቡ ያሉት ${deleting.songCount} መዝሙሮች አይነኩም — ከምድቡ ብቻ ይላቀቃሉ።`
            : ""
        }
        confirmLabel="አዎ፣ ሰርዝ"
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
