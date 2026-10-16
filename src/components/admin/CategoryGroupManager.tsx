"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  upsertCategoryGroup,
  deleteCategoryGroup,
  upsertCategory,
  type CrudResult,
} from "@/lib/actions/crud";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type Group = {
  id: string;
  name: string;
  nameLatin: string;
  singleChoice: boolean;
  categories: { id: string; name: string; nameLatin: string; songCount: number }[];
};

const inputCls =
  "border-[1.5px] border-rule bg-white/70 px-3 py-1.5 text-sm focus:border-accent focus:outline-none";

export function CategoryGroupManager({ groups }: { groups: Group[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [deletingGroup, setDeletingGroup] = useState<Group | null>(null);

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
      {error && (
        <p className="mb-4 border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {error}
        </p>
      )}

      {/* create group */}
      <form
        action={(fd) => run(() => upsertCategoryGroup(fd))}
        className="mb-10 flex flex-wrap items-end gap-2 border-b border-rule pb-6"
      >
        <div>
          <label className="mb-1 block text-xs text-muted">የቡድን ስም (ግዕዝ)</label>
          <input name="name" placeholder="ለምሳሌ፦ ቅኝት" className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Name (Latin)</label>
          <input name="nameLatin" placeholder="Scale" className={inputCls} />
        </div>
        <label className="flex items-center gap-1.5 pb-2 text-xs">
          <input type="checkbox" name="singleChoice" className="accent-[#96271a]" />
          ነጠላ ምርጫ (በመዝሙር አንድ ብቻ)
        </label>
        <button type="submit" disabled={pending} className="btn btn-primary disabled:opacity-50">
          + ቡድን ጨምር
        </button>
      </form>

      {groups.map((g) => (
        <section key={g.id} className="mb-10" aria-label={g.nameLatin}>
          {/* group header: inline edit + delete */}
          <form
            action={(fd) => run(() => upsertCategoryGroup(fd))}
            className="flex flex-wrap items-center gap-2 border-b-[1.5px] border-ink pb-2"
          >
            <input type="hidden" name="id" value={g.id} />
            <input
              name="name"
              defaultValue={g.name}
              className={`${inputCls} font-serif font-bold`}
              aria-label="የቡድን ስም"
            />
            <input name="nameLatin" defaultValue={g.nameLatin} className={inputCls} aria-label="Latin" />
            <label className="flex items-center gap-1.5 text-xs">
              <input
                type="checkbox"
                name="singleChoice"
                defaultChecked={g.singleChoice}
                className="accent-[#96271a]"
              />
              ነጠላ ምርጫ
            </label>
            <span className="ml-auto flex gap-2">
              <button type="submit" disabled={pending} className="btn text-sm disabled:opacity-50">
                አስቀምጥ
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => setDeletingGroup(g)}
                className="btn text-sm disabled:opacity-50"
              >
                ሰርዝ
              </button>
            </span>
          </form>

          {/* category rows → detail page */}
          {g.categories.map((c) => (
            <Link
              key={c.id}
              href={`/admin/categories/${c.id}`}
              className="row-hover -mx-3 flex items-center gap-3 border-b border-rule px-3 py-2.5"
            >
              <span className="font-medium">{c.name}</span>
              <span className="text-sm text-muted">{c.nameLatin}</span>
              <span className="ml-auto text-xs text-muted">{c.songCount} መዝሙር</span>
            </Link>
          ))}

          {/* add category inside this group */}
          <form
            action={(fd) => run(() => upsertCategory(fd))}
            className="mt-2 flex flex-wrap items-end gap-2"
          >
            <input type="hidden" name="groupId" value={g.id} />
            <input name="name" placeholder="ስም (ግዕዝ)" className={inputCls} aria-label="ስም (ግዕዝ)" />
            <input
              name="nameLatin"
              placeholder="Name (Latin)"
              className={inputCls}
              aria-label="Name (Latin)"
            />
            <button type="submit" disabled={pending} className="btn text-sm disabled:opacity-50">
              + ምድብ ጨምር
            </button>
          </form>
        </section>
      ))}

      <ConfirmDialog
        open={deletingGroup !== null}
        title="ቡድኑ ይሰረዝ?"
        message={deletingGroup ? `«${deletingGroup.name}» ይወገዳል። ምድቦች ያሉት ቡድን መሰረዝ አይቻልም።` : ""}
        confirmLabel="አዎ፣ ሰርዝ"
        onCancel={() => setDeletingGroup(null)}
        onConfirm={() => {
          const target = deletingGroup!;
          setDeletingGroup(null);
          run(() => deleteCategoryGroup(target.id));
        }}
      />
    </div>
  );
}
