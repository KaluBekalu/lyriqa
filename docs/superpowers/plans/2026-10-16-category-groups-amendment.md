# Category Groups Amendment Implementation Plan (card drill-down)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the flat admin categories page with a card-based drill-down (group cards with stats → group page managing categories → song page), plus createdAt/createdBy tracking.

**Architecture:** Second migration adds timestamps + optional creator relations. Admin routes become three levels: `/admin/categories` (cards), `/admin/categories/[groupId]` (group detail), `/admin/categories/[groupId]/[categoryId]` (relocated song page — the old `[id]` route is removed because Next.js forbids two dynamic segment names at one level).

**Tech Stack:** Next.js 16 App Router, Prisma 7/Postgres, Tailwind 4, Playwright.

**Spec:** `docs/superpowers/specs/2026-10-16-category-groups-design.md` — see "Amendment" section.

## Global Constraints

- Creator stamped on create only; update branches never write `createdById`.
- `createdById` nullable; UI shows creator name or "ዘር" when null.
- Group song count = DISTINCT songs across the group's categories (a song in two categories counts once).
- Dates render as YYYY-MM-DD via `new Intl.DateTimeFormat("en-CA").format(...)`; server pages pass pre-formatted strings to client components.
- All prior global constraints hold (single-choice move semantics, requireAdmin/CrudResult/revalidatePath pattern, group fixed at category creation, Amharic copy verbatim — ቅኝት).
- The old `/admin/categories/[id]` directory MUST be deleted in the same task that creates `[groupId]` (route conflict otherwise).

**Verification:** `npx next typegen && npx tsc --noEmit` after route changes; `npm run build`; e2e per Task A4 (dev server on 3077).

---

### Task A1: Creator/timestamp schema + stamping

**Files:**
- Modify: `prisma/schema.prisma` (CategoryGroup, Category, AdminUser models)
- Create: `prisma/migrations/<timestamp>_creator_tracking/migration.sql` (auto-generated; no hand edits needed — columns are nullable or defaulted)
- Modify: `src/lib/actions/crud.ts` (`upsertCategoryGroup`, `upsertCategory` create branches)

**Interfaces:**
- Produces: `CategoryGroup.createdAt/createdBy/createdById`, `Category.createdAt/createdBy/createdById`, `AdminUser.createdCategoryGroups/createdCategories`.

- [ ] **Step 1: Schema**

Replace the `CategoryGroup` and `Category` models with:

```prisma
model CategoryGroup {
  id           String     @id @default(cuid())
  slug         String     @unique
  name         String // ግዕዝ, e.g. ቅኝት
  nameLatin    String // e.g. Scale
  singleChoice Boolean    @default(false)
  createdAt    DateTime   @default(now())
  createdBy    AdminUser? @relation("CategoryGroupCreator", fields: [createdById], references: [id])
  createdById  String?
  categories   Category[]
}

model Category {
  id          String         @id @default(cuid())
  slug        String         @unique
  name        String
  nameLatin   String
  group       CategoryGroup  @relation(fields: [groupId], references: [id])
  groupId     String
  createdAt   DateTime       @default(now())
  createdBy   AdminUser?     @relation("CategoryCreator", fields: [createdById], references: [id])
  createdById String?
  songs       SongCategory[]
}
```

And extend `AdminUser` with the back-relations:

```prisma
model AdminUser {
  id                    String          @id @default(cuid())
  email                 String          @unique
  passwordHash          String
  name                  String
  createdCategoryGroups CategoryGroup[] @relation("CategoryGroupCreator")
  createdCategories     Category[]      @relation("CategoryCreator")
}
```

- [ ] **Step 2: Migrate**

Run: `npx prisma migrate dev --name creator_tracking`
Expected: applies cleanly (new columns are nullable/defaulted; no data loss), client regenerates.

- [ ] **Step 3: Stamp creator in crud.ts**

In `upsertCategoryGroup`, change the first line of the body to capture the admin, and stamp on create:

```ts
export async function upsertCategoryGroup(formData: FormData): Promise<CrudResult> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const nameLatin = String(formData.get("nameLatin") ?? "").trim();
  const singleChoice = formData.get("singleChoice") === "on";
  if (!name || !nameLatin) return { error: "ስም (ግዕዝ) እና Latin ስም ያስፈልጋሉ።" };

  if (id) {
    await prisma.categoryGroup.update({
      where: { id },
      data: { name, nameLatin, singleChoice },
    });
  } else {
    let slug = slugify(nameLatin);
    while (await prisma.categoryGroup.findUnique({ where: { slug } })) slug = `${slug}-2`;
    await prisma.categoryGroup.create({
      data: { slug, name, nameLatin, singleChoice, createdById: admin.id },
    });
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
```

Apply the same pattern to `upsertCategory`: `const admin = await requireAdmin();` at the top; the create call becomes

```ts
    await prisma.category.create({ data: { slug, name, nameLatin, groupId, createdById: admin.id } });
```

Update branches stay untouched (no createdById). If TypeScript complains that `admin` may be null, check `src/lib/auth.ts:58` — `requireAdmin` redirects when unauthenticated; if its return type is nullable, add `if (!admin) return { error: "Unauthorized" };` after the call.

- [ ] **Step 4: Verify + commit**

Run: `npx tsc --noEmit` — PASS.

```bash
git add prisma/schema.prisma prisma/migrations src/lib/actions/crud.ts
git commit -m "feat: createdAt/createdBy tracking for groups and categories"
```

---

### Task A2: Group page + relocated song page

**Files:**
- Create: `src/app/admin/categories/[groupId]/page.tsx`
- Create: `src/components/admin/GroupDetail.tsx`
- Create: `src/app/admin/categories/[groupId]/[categoryId]/page.tsx` (relocated from `[id]/page.tsx`)
- Modify: `src/components/admin/CategoryDetail.tsx` (breadcrumb + group-page redirect)
- Delete: `src/app/admin/categories/[id]/page.tsx` (route conflict with `[groupId]`)

**Interfaces:**
- Consumes: Task A1 fields; existing actions `upsertCategoryGroup`, `upsertCategory`, `deleteCategory`, `addSongToCategory`, `removeSongFromCategory`.
- Produces: routes `/admin/categories/[groupId]` and `/admin/categories/[groupId]/[categoryId]`; `GroupDetail({ group, categories })`; `CategoryDetail` gains `category.groupId` and breadcrumb props as shown below.

- [ ] **Step 1: Group page (server)**

Create `src/app/admin/categories/[groupId]/page.tsx`:

```tsx
export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { BackButton } from "@/components/BackButton";
import { GroupDetail } from "@/components/admin/GroupDetail";

export const metadata = { title: "Admin · ቡድን" };

const fmt = new Intl.DateTimeFormat("en-CA");

export default async function AdminGroupPage({
  params,
}: PageProps<"/admin/categories/[groupId]">) {
  const { groupId } = await params;

  const group = await prisma.categoryGroup.findUnique({
    where: { id: groupId },
    include: {
      categories: {
        orderBy: { nameLatin: "asc" },
        include: {
          _count: { select: { songs: true } },
          createdBy: { select: { name: true } },
        },
      },
    },
  });
  if (!group) notFound();

  return (
    <div>
      <div className="mb-5">
        <BackButton fallback="/admin/categories" />
      </div>
      <GroupDetail
        group={{
          id: group.id,
          name: group.name,
          nameLatin: group.nameLatin,
          singleChoice: group.singleChoice,
        }}
        categories={group.categories.map((c) => ({
          id: c.id,
          name: c.name,
          nameLatin: c.nameLatin,
          songCount: c._count.songs,
          createdAt: fmt.format(c.createdAt),
          creatorName: c.createdBy?.name ?? null,
        }))}
      />
    </div>
  );
}
```

- [ ] **Step 2: GroupDetail (client)**

Create `src/components/admin/GroupDetail.tsx`:

```tsx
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
```

- [ ] **Step 3: Relocate the song page**

Create `src/app/admin/categories/[groupId]/[categoryId]/page.tsx` with the contents of the current `src/app/admin/categories/[id]/page.tsx`, changed as follows:

- Params type: `PageProps<"/admin/categories/[groupId]/[categoryId]">`; read both: `const { groupId, categoryId } = await params;` and use `categoryId` everywhere `id` was used (the `findUnique` where, the `categories: { none: { categoryId } }` exclusion).
- After fetching, guard the hierarchy: `if (!category || category.groupId !== groupId) notFound();`
- `BackButton` fallback becomes the group page: `<BackButton fallback={\`/admin/categories/${groupId}\`} />`
- Pass `groupId` through to the client component: add `groupId: category.groupId,` to the `category={{ ... }}` object.

Then delete the old route:

```bash
git rm "src/app/admin/categories/[id]/page.tsx"
```

- [ ] **Step 4: CategoryDetail breadcrumb + redirect**

In `src/components/admin/CategoryDetail.tsx`:

- Add `groupId: string;` to the `category` prop type.
- Add `import Link from "next/link";`
- Replace the kicker `<p>` at the top with a breadcrumb version:

```tsx
      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        <Link href="/admin/categories" className="hover:text-accent">ምድቦች</Link>
        {" › "}
        <Link href={`/admin/categories/${category.groupId}`} className="hover:text-accent">
          {category.groupName}
        </Link>
        {" › "}
        {category.nameLatin}
        {category.singleChoice && " · ነጠላ ምርጫ"}
      </p>
```

- In the delete `onConfirm`, change `router.push("/admin/categories")` to `router.push(\`/admin/categories/${category.groupId}\`)`.

- [ ] **Step 5: Verify + commit**

Run: `npx next typegen && npx tsc --noEmit` — PASS.
Run: `npm run build` — clean; routes `/admin/categories/[groupId]` and `/admin/categories/[groupId]/[categoryId]` present, `[id]` gone.

```bash
git add -A "src/app/admin/categories" src/components/admin/GroupDetail.tsx src/components/admin/CategoryDetail.tsx
git commit -m "feat: group detail page; song page nested under group"
```

---

### Task A3: Card-grid index

**Files:**
- Create: `src/components/admin/GroupCards.tsx`
- Modify: `src/app/admin/categories/page.tsx` (full rewrite)
- Delete: `src/components/admin/CategoryGroupManager.tsx`

**Interfaces:**
- Consumes: `upsertCategoryGroup`, `deleteCategoryGroup`; routes from A2.
- Produces: `GroupCards({ groups })` with `groups: { id, name, nameLatin, singleChoice, categoryCount, songCount, createdAt, creatorName }[]`.

- [ ] **Step 1: Index page (server)**

Replace `src/app/admin/categories/page.tsx` with:

```tsx
export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { GroupCards } from "@/components/admin/GroupCards";

export const metadata = { title: "Admin · ምድቦች" };

const fmt = new Intl.DateTimeFormat("en-CA");

export default async function AdminCategoriesPage() {
  const groups = await prisma.categoryGroup.findMany({
    orderBy: { nameLatin: "asc" },
    include: {
      _count: { select: { categories: true } },
      createdBy: { select: { name: true } },
    },
  });

  // distinct songs per group (a song in two categories counts once)
  const songCounts = await Promise.all(
    groups.map((g) =>
      prisma.song.count({
        where: { categories: { some: { category: { groupId: g.id } } } },
      })
    )
  );

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold">ምድቦች</h1>
      <p className="mt-1 text-sm text-muted">
        ምድቦች በቡድን (ገጽታ፣ ቅኝት፣ ምት፣ ዘውግ…) ይደራጃሉ። ቡድን ይክፈቱ፤ ምድቦቹን እና መዝሙሮቹን ያስተዳድሩ።
      </p>
      <div className="mt-8">
        <GroupCards
          groups={groups.map((g, i) => ({
            id: g.id,
            name: g.name,
            nameLatin: g.nameLatin,
            singleChoice: g.singleChoice,
            categoryCount: g._count.categories,
            songCount: songCounts[i],
            createdAt: fmt.format(g.createdAt),
            creatorName: g.createdBy?.name ?? null,
          }))}
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: GroupCards (client)**

Create `src/components/admin/GroupCards.tsx`:

```tsx
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
      action={(fd) =>
        run(() => upsertCategoryGroup(fd), () => (g ? setEditingId(null) : setCreating(false)))
      }
      className="flex flex-col gap-2"
    >
      {g && <input type="hidden" name="id" value={g.id} />}
      <input
        name="name"
        defaultValue={g?.name}
        placeholder="ስም (ግዕዝ) ለምሳሌ፦ ቅኝት"
        className={`${inputCls} font-serif font-bold`}
        aria-label="የቡድን ስም (ግዕዝ)"
      />
      <input
        name="nameLatin"
        defaultValue={g?.nameLatin}
        placeholder="Name (Latin) e.g. Scale"
        className={inputCls}
        aria-label="Name (Latin)"
      />
      <label className="flex items-center gap-1.5 text-xs">
        <input
          type="checkbox"
          name="singleChoice"
          defaultChecked={g?.singleChoice}
          className="accent-[#96271a]"
        />
        ነጠላ ምርጫ (በመዝሙር አንድ ብቻ)
      </label>
      <div className="mt-1 flex gap-2">
        <button type="submit" disabled={pending} className="btn btn-primary text-sm disabled:opacity-50">
          አስቀምጥ
        </button>
        <button
          type="button"
          onClick={() => (g ? setEditingId(null) : setCreating(false))}
          className="btn text-sm"
        >
          ተመለስ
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
                        ነጠላ
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.15em] text-muted">
                    {g.nameLatin}
                  </p>
                </Link>
                <p className="mt-3 text-sm text-muted">
                  {g.categoryCount} ምድቦች · {g.songCount} መዝሙር
                </p>
                <p className="mt-1 text-xs text-muted">
                  ተፈጠረ {g.createdAt} · {g.creatorName ?? "ዘር"}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => setEditingId(g.id)}
                    className="btn text-sm disabled:opacity-50"
                  >
                    አርትዕ
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => setDeleting(g)}
                    className="btn text-sm disabled:opacity-50"
                  >
                    ሰርዝ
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
              onClick={() => setCreating(true)}
              className="flex h-full min-h-28 w-full items-center justify-center font-serif text-lg hover:text-accent"
            >
              + ቡድን ጨምር
            </button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleting !== null}
        title="ቡድኑ ይሰረዝ?"
        message={
          deleting
            ? `«${deleting.name}» ይወገዳል። ${deleting.categoryCount} ምድቦች ያሉት ቡድን መሰረዝ አይቻልም — መጀመሪያ ምድቦቹን ይሰርዙ።`
            : ""
        }
        confirmLabel="አዎ፣ ሰርዝ"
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
```

- [ ] **Step 3: Remove the old manager**

```bash
git rm src/components/admin/CategoryGroupManager.tsx
```

Confirm nothing else imports it: `grep -rn "CategoryGroupManager" src` → no hits.

- [ ] **Step 4: Verify + commit**

Run: `npx tsc --noEmit` — PASS. Run: `npm run build` — clean.

```bash
git add src/components/admin/GroupCards.tsx src/app/admin/categories/page.tsx
git commit -m "feat: card-grid admin categories index with group stats"
```

---

### Task A4: E2E rewrite for the drill-down flow

**Files:**
- Modify: `e2e/flow.spec.ts` — rewrite the "category groups: create, assign, move, remove" test's navigation; keep all behavioral assertions.

**Interfaces:**
- Consumes: routes and UI from A2/A3; seeded admin + song (eyulign / እዩልኝ).

- [ ] **Step 1: Rewrite the navigation steps**

Within the existing test, replace the old flat-page interactions with the drill-down equivalents. Required shape (adapt selectors as needed, never weaken assertions):

1. Login (unchanged).
2. `/admin/categories` → click "+ ቡድን ጨምር" (create card button) → fill "የቡድን ስም (ግዕዝ)" = GROUP, "Name (Latin)" = GROUP_LATIN, check ነጠላ ምርጫ → አስቀምጥ → expect a card with GROUP visible.
3. Click the GROUP card title link → group page (`/admin/categories/<id>`); create CAT_A and CAT_B via the "+ ምድብ ጨምር" form; expect both rows.
4. Click CAT_A row link → song page (now `/admin/categories/<groupId>/<categoryId>`); search eyulign (Enter), add; assert member count heading AND the እዩልኝ row's አስወግድ button.
5. Breadcrumb/group link back → CAT_B row → search eyulign → assert move hint `ከ«CAT_A» ይዛወራል` → add → assert member.
6. Back on the group page: CAT_A row shows "0 መዝሙር".
7. Public checks (unchanged): grouped /categories page, GROUP heading, CAT_B card, kicker, song link.
8. Cleanup in try/finally (keep current structure): remove membership on CAT_B's page, delete both categories from the group page (ሰርዝ + confirm), then from the index delete the group card (ሰርዝ + confirm), assert the card is gone.

Also verify a stats assertion once: after step 4 the GROUP card on `/admin/categories` shows "1 መዝሙር" (distinct count) — one `expect` suffices.

- [ ] **Step 2: Run the test**

Start dev server on 3077; run `E2E_STAMP=$(date +%s) npx playwright test e2e/flow.spec.ts -g "category groups"` — PASS. Fix selectors by tightening, not weakening.

- [ ] **Step 3: Full suite**

`E2E_STAMP=$(date +%s) npx playwright test e2e/flow.spec.ts` — all pass. Kill the server.

- [ ] **Step 4: Commit**

```bash
git add e2e/flow.spec.ts
git commit -m "test: e2e for card drill-down admin flow"
```

---

## Self-Review Notes

- Amendment spec coverage: schema/stamping (A1), group page + nested song page + old-route removal (A2), card index with distinct song counts (A3), e2e (A4). Public pages untouched per spec.
- Route conflict handled inside A2 (create `[groupId]`, delete `[id]` in one commit).
- `upsertCategory`'s hidden `groupId` input exists only on the add form (create path); rename forms send `id` only — group remains fixed.
