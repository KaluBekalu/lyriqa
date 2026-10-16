# Category Groups Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Multi-dimensional song categorization — admin-definable category groups (ገጽታ/Theme, ቅኝት/Scale, ምት/Rhythm, ዘውግ/Genre) with per-group single-choice enforcement, and song membership managed from a new category detail page.

**Architecture:** New `CategoryGroup` Prisma model parenting the existing `Category`; `SongCategory` join unchanged. Song assignment moves from SongForm checkboxes to a new `/admin/categories/[id]` detail page (search-to-add, remove, single-choice "move" semantics). Public `/categories` becomes grouped sections.

**Tech Stack:** Next.js 16 (App Router, server actions), Prisma 7 + Postgres, Tailwind 4, Playwright e2e.

**Spec:** `docs/superpowers/specs/2026-10-16-category-groups-design.md`

## Global Constraints

- Umbrella naming stays "Categories"/ምድብ — no renames of model, routes, or labels. Groups are "ቡድን" in admin UI copy.
- Groups render ordered by `nameLatin` everywhere (no sortOrder field).
- A category's group is set at creation only — never editable afterward.
- Single-choice add = move: delete the song's other join row in that group + create the new one in ONE `prisma.$transaction`.
- `addSongToCategory` is idempotent (existing membership → `{ ok: true }` no-op).
- All server actions follow the existing pattern: `requireAdmin()`, return `CrudResult`, `revalidatePath("/", "layout")`.
- Amharic copy verbatim as written in this plan (ቅኝት spelling — not ኪኝት).
- Dev DB migration must preserve all existing categories (backfilled into the Theme group) and all `SongCategory` rows.

**Verification environment:** dev server on port 3077 for e2e (`npm run dev -- -p 3077` in background), Playwright via `npx playwright test`. Typecheck via `npx tsc --noEmit`. This project's established test layer is Playwright e2e (no unit-test harness for server actions exists); DB-layer tasks verify via `tsx` scripts against the dev DB, and the feature-level e2e test lands in Task 8.

---

### Task 1: Schema + migration with Theme backfill

**Files:**
- Modify: `prisma/schema.prisma` (add `CategoryGroup`, add `groupId` to `Category` at lines 84-90)
- Create: `prisma/migrations/<timestamp>_category_groups/migration.sql` (via `--create-only`, then hand-edited)

**Interfaces:**
- Produces: `prisma.categoryGroup` client delegate; `Category.groupId: string` (required), `Category.group` relation. Seed theme group has `slug: "theme"`.

- [ ] **Step 1: Add the model to the schema**

In `prisma/schema.prisma`, replace the current `Category` model (lines 84-90) with:

```prisma
model CategoryGroup {
  id           String     @id @default(cuid())
  slug         String     @unique
  name         String // ግዕዝ, e.g. ቅኝት
  nameLatin    String // e.g. Scale
  singleChoice Boolean    @default(false)
  categories   Category[]
}

model Category {
  id        String         @id @default(cuid())
  slug      String         @unique
  name      String
  nameLatin String
  group     CategoryGroup  @relation(fields: [groupId], references: [id])
  groupId   String
  songs     SongCategory[]
}
```

- [ ] **Step 2: Generate migration skeleton without applying**

Run: `npx prisma migrate dev --create-only --name category_groups`
Expected: creates `prisma/migrations/<timestamp>_category_groups/migration.sql`. (Prisma may warn the required column cannot be added to a non-empty table — that is exactly why we hand-edit next.)

- [ ] **Step 3: Replace the migration SQL with a backfilling version**

Overwrite the generated `migration.sql` with:

```sql
-- CreateTable
CREATE TABLE "CategoryGroup" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameLatin" TEXT NOT NULL,
    "singleChoice" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "CategoryGroup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CategoryGroup_slug_key" ON "CategoryGroup"("slug");

-- Seed the Theme group and backfill every existing category into it
INSERT INTO "CategoryGroup" ("id", "slug", "name", "nameLatin", "singleChoice")
VALUES ('seed-group-theme', 'theme', 'ገጽታ', 'Theme', false);

ALTER TABLE "Category" ADD COLUMN "groupId" TEXT;
UPDATE "Category" SET "groupId" = 'seed-group-theme';
ALTER TABLE "Category" ALTER COLUMN "groupId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_groupId_fkey"
  FOREIGN KEY ("groupId") REFERENCES "CategoryGroup"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
```

- [ ] **Step 4: Apply and regenerate the client**

Run: `npx prisma migrate dev`
Expected: migration applies cleanly, `prisma generate` runs (client output is `src/generated/prisma`).

- [ ] **Step 5: Verify the backfill preserved data**

Run:
```bash
npx tsx -e "
import 'dotenv/config';
import { PrismaClient } from './src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
const p = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const [groups, orphans, joins] = await Promise.all([
  p.categoryGroup.findMany(),
  p.category.count({ where: { group: { isNot: { slug: 'theme' } } } }),
  p.songCategory.count(),
]);
console.log({ groups: groups.map(g => g.slug), orphans, joins });
await p.\$disconnect();
"
```
Expected: `groups: [ 'theme' ]`, `orphans: 0`, `joins` > 0 (unchanged from before — note the count beforehand if unsure).

- [ ] **Step 6: Typecheck and commit**

Run: `npx tsc --noEmit`
Expected: PASS (nothing references the new fields yet).

```bash
git add prisma/schema.prisma prisma/migrations
git commit -m "feat: CategoryGroup model with Theme backfill migration"
```

---

### Task 2: Seed groups (ቅኝት / ምት / ዘውግ) and seed-script update

**Files:**
- Modify: `prisma/seed-data.ts` (add `CATEGORY_GROUPS` export at the end of the file)
- Modify: `prisma/seed.ts:12-19` (upsert groups before categories; categories created with the theme group)

**Interfaces:**
- Consumes: `prisma.categoryGroup` delegate from Task 1.
- Produces: dev DB containing the four groups (`theme`, `scale`, `rhythm`, `genre`); `CATEGORY_GROUPS` export.

- [ ] **Step 1: Add group seed data**

At the end of `prisma/seed-data.ts`, add:

```ts
export const CATEGORY_GROUPS = [
  { slug: "theme", name: "ገጽታ", nameLatin: "Theme", singleChoice: false },
  { slug: "scale", name: "ቅኝት", nameLatin: "Scale", singleChoice: true },
  { slug: "rhythm", name: "ምት", nameLatin: "Rhythm", singleChoice: true },
  { slug: "genre", name: "ዘውግ", nameLatin: "Genre", singleChoice: false },
];
```

- [ ] **Step 2: Upsert groups in the seed script**

In `prisma/seed.ts`, change the import on line 6 to:

```ts
import { ARTISTS, CATEGORIES, CATEGORY_GROUPS } from "./seed-data";
```

and replace the categories loop (lines 13-19) with:

```ts
  const groupIds: Record<string, string> = {};
  for (const g of CATEGORY_GROUPS) {
    const group = await prisma.categoryGroup.upsert({
      where: { slug: g.slug },
      update: { name: g.name, nameLatin: g.nameLatin, singleChoice: g.singleChoice },
      create: g,
    });
    groupIds[g.slug] = group.id;
  }

  for (const c of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, nameLatin: c.nameLatin },
      create: { ...c, groupId: groupIds.theme },
    });
  }
```

- [ ] **Step 3: Run the seed and verify**

Run: `npx tsx prisma/seed.ts`
Expected: exits 0, prints counts.

Run:
```bash
npx tsx -e "
import 'dotenv/config';
import { PrismaClient } from './src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
const p = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
console.log(await p.categoryGroup.findMany({ select: { slug: true, singleChoice: true } }));
await p.\$disconnect();
"
```
Expected: four groups; `scale` and `rhythm` have `singleChoice: true`.

- [ ] **Step 4: Commit**

```bash
git add prisma/seed-data.ts prisma/seed.ts
git commit -m "feat: seed category groups (theme, scale, rhythm, genre)"
```

---

### Task 3: Server actions for groups and membership

**Files:**
- Modify: `src/lib/actions/crud.ts` (edit `upsertSong` lines 36+48-54, `upsertCategory` lines 100-116; append four new actions)

**Interfaces:**
- Consumes: Prisma client from Task 1.
- Produces (exact signatures later tasks call):
  - `upsertCategoryGroup(formData: FormData): Promise<CrudResult>` — fields `id?`, `name`, `nameLatin`, `singleChoice` (checkbox `"on"`)
  - `deleteCategoryGroup(id: string): Promise<CrudResult>` — errors when group has categories
  - `upsertCategory(formData: FormData): Promise<CrudResult>` — now requires `groupId` field on create only
  - `addSongToCategory(songId: string, categoryId: string): Promise<CrudResult>`
  - `removeSongFromCategory(songId: string, categoryId: string): Promise<CrudResult>`

- [ ] **Step 1: Stop `upsertSong` from touching categories**

In `src/lib/actions/crud.ts`, delete line 36 (`const categoryIds = ...`) and the transaction block at lines 48-54 (`await prisma.$transaction([...]);`). The `let songId = id;` bookkeeping is then only used by the create branch — simplify the end of `upsertSong` to:

```ts
  if (id) {
    await prisma.song.update({ where: { id }, data });
  } else {
    let slug = slugify(titleLatin ?? title);
    while (await prisma.song.findUnique({ where: { slug } })) slug = `${slug}-2`;
    await prisma.song.create({ data: { ...data, slug } });
  }

  revalidatePath("/", "layout");
  return { ok: true };
```

- [ ] **Step 2: Require `groupId` when creating a category**

Replace the create branch of `upsertCategory` (currently lines 107-113) with:

```ts
  if (id) {
    await prisma.category.update({ where: { id }, data: { name, nameLatin } });
  } else {
    const groupId = String(formData.get("groupId") ?? "");
    if (!groupId) return { error: "ቡድን ያስፈልጋል።" };
    let slug = slugify(nameLatin);
    while (await prisma.category.findUnique({ where: { slug } })) slug = `${slug}-2`;
    await prisma.category.create({ data: { slug, name, nameLatin, groupId } });
  }
```

(The update branch deliberately never writes `groupId` — a category cannot move between groups.)

- [ ] **Step 3: Append the four new actions**

At the end of `src/lib/actions/crud.ts`:

```ts
export async function upsertCategoryGroup(formData: FormData): Promise<CrudResult> {
  await requireAdmin();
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
    await prisma.categoryGroup.create({ data: { slug, name, nameLatin, singleChoice } });
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteCategoryGroup(id: string): Promise<CrudResult> {
  await requireAdmin();
  const count = await prisma.category.count({ where: { groupId: id } });
  if (count > 0) {
    return { error: `ቡድኑ ${count} ምድቦች አሉት — መጀመሪያ ምድቦቹን ይሰርዙ።` };
  }
  await prisma.categoryGroup.delete({ where: { id } });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function addSongToCategory(
  songId: string,
  categoryId: string
): Promise<CrudResult> {
  await requireAdmin();
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    include: { group: true },
  });
  if (!category) return { error: "ምድቡ አልተገኘም።" };

  const existing = await prisma.songCategory.findUnique({
    where: { songId_categoryId: { songId, categoryId } },
  });
  if (existing) return { ok: true }; // idempotent

  if (category.group.singleChoice) {
    // move: a song holds one category per single-choice group — atomically
    await prisma.$transaction([
      prisma.songCategory.deleteMany({
        where: { songId, category: { groupId: category.groupId } },
      }),
      prisma.songCategory.create({ data: { songId, categoryId } }),
    ]);
  } else {
    await prisma.songCategory.create({ data: { songId, categoryId } });
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function removeSongFromCategory(
  songId: string,
  categoryId: string
): Promise<CrudResult> {
  await requireAdmin();
  await prisma.songCategory.deleteMany({ where: { songId, categoryId } });
  revalidatePath("/", "layout");
  return { ok: true };
}
```

- [ ] **Step 4: Typecheck — expect ONE known failure**

Run: `npx tsc --noEmit`
Expected: errors only in `src/app/admin/songs/[id]/page.tsx` / `SongForm.tsx` land in Task 4's scope? No — their current code still compiles (they pass `categoryIds` which still exists on the form type). Expected: PASS. If `upsertSong` simplification left an unused variable, fix it.

- [ ] **Step 5: Commit**

```bash
git add src/lib/actions/crud.ts
git commit -m "feat: category group + membership server actions; upsertSong no longer writes categories"
```

---

### Task 4: Remove category assignment from the song form

**Files:**
- Modify: `src/components/admin/SongForm.tsx` (drop `categoryIds` from `SongFormData` line 23, `categories` prop lines 30+35, checkbox block lines 134-152)
- Modify: `src/app/admin/songs/[id]/page.tsx` (drop the category fetch and props)

**Interfaces:**
- Consumes: nothing new.
- Produces: `SongForm({ song, artists, albums })` — no `categories` prop.

- [ ] **Step 1: Strip SongForm**

In `src/components/admin/SongForm.tsx`:
- Delete `categoryIds?: string[];` from `SongFormData`.
- Change the signature to:

```ts
export function SongForm({
  song,
  artists,
  albums,
}: {
  song: SongFormData;
  artists: { id: string; name: string }[];
  albums: { id: string; title: string; artistId: string }[];
}) {
```

- Delete the entire `{categories.length > 0 && ( ... )}` block (the "ምድቦች · Themes" checkboxes).

- [ ] **Step 2: Update the song edit page**

In `src/app/admin/songs/[id]/page.tsx`:
- In the `Promise.all`, remove the `prisma.category.findMany({...})` entry and the `categories` binding: `const [artists, albums] = await Promise.all([...]);`
- Remove `categories={categories}` from both `<SongForm ... />` call sites.
- In the edit branch, remove the categories include and spread:

```ts
  const song = await prisma.song.findUnique({ where: { id } });
  if (!song) notFound();
```

and `<SongForm song={song} artists={artists} albums={albums} />`.

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit`
Expected: PASS.

Run: `npm run build`
Expected: builds cleanly.

- [ ] **Step 4: Commit**

```bash
git add src/components/admin/SongForm.tsx src/app/admin/songs/[id]/page.tsx
git commit -m "feat: song form no longer assigns categories (moves to category pages)"
```

---

### Task 5: Group-centric admin categories page

**Files:**
- Create: `src/components/admin/CategoryGroupManager.tsx`
- Delete: `src/components/admin/CategoryManager.tsx`
- Modify: `src/app/admin/categories/page.tsx` (full rewrite of the body)

**Interfaces:**
- Consumes: `upsertCategoryGroup`, `deleteCategoryGroup`, `upsertCategory` from Task 3.
- Produces: `CategoryGroupManager({ groups })` where `groups: { id, name, nameLatin, singleChoice, categories: { id, name, nameLatin, songCount }[] }[]`. Category rows link to `/admin/categories/[id]` (page created in Task 6).

- [ ] **Step 1: Write the manager component**

Create `src/components/admin/CategoryGroupManager.tsx`:

```tsx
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
```

- [ ] **Step 2: Rewrite the admin page**

Replace the contents of `src/app/admin/categories/page.tsx` with:

```tsx
export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { CategoryGroupManager } from "@/components/admin/CategoryGroupManager";

export const metadata = { title: "Admin · ምድቦች" };

export default async function AdminCategoriesPage() {
  const groups = await prisma.categoryGroup.findMany({
    orderBy: { nameLatin: "asc" },
    include: {
      categories: {
        orderBy: { nameLatin: "asc" },
        include: { _count: { select: { songs: true } } },
      },
    },
  });

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold">ምድቦች</h1>
      <p className="mt-1 text-sm text-muted">
        ምድቦች በቡድን (ገጽታ፣ ቅኝት፣ ምት፣ ዘውግ…) ይደራጃሉ። መዝሙር መጨመር/ማስወገድ በየምድቡ ገጽ ነው።
      </p>
      <div className="mt-8">
        <CategoryGroupManager
          groups={groups.map((g) => ({
            id: g.id,
            name: g.name,
            nameLatin: g.nameLatin,
            singleChoice: g.singleChoice,
            categories: g.categories.map((c) => ({
              id: c.id,
              name: c.name,
              nameLatin: c.nameLatin,
              songCount: c._count.songs,
            })),
          }))}
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Delete the old manager**

```bash
git rm src/components/admin/CategoryManager.tsx
```

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit` — Expected: PASS (nothing else imports `CategoryManager`; `grep -rn "CategoryManager\b" src` must return only `CategoryGroupManager` hits).
Run: `npm run build` — Expected: clean build.

- [ ] **Step 5: Commit**

```bash
git add src/components/admin/CategoryGroupManager.tsx src/app/admin/categories/page.tsx
git commit -m "feat: group-centric admin categories page"
```

---

### Task 6: Category detail page with song add/remove

**Files:**
- Create: `src/app/admin/categories/[id]/page.tsx`
- Create: `src/components/admin/CategoryDetail.tsx`

**Interfaces:**
- Consumes: `upsertCategory`, `deleteCategory`, `addSongToCategory`, `removeSongFromCategory` from Task 3; `ConfirmDialog`, `BackButton`.
- Produces: route `/admin/categories/[id]` with `?q=` search. `CategoryDetail` props defined in Step 2.

- [ ] **Step 1: Server page — fetch category, members, search results**

Create `src/app/admin/categories/[id]/page.tsx`:

```tsx
export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { BackButton } from "@/components/BackButton";
import { CategoryDetail } from "@/components/admin/CategoryDetail";

export const metadata = { title: "Admin · ምድብ" };

export default async function AdminCategoryDetailPage({
  params,
  searchParams,
}: PageProps<"/admin/categories/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  const category = await prisma.category.findUnique({
    where: { id },
    include: {
      group: true,
      songs: {
        include: {
          song: { include: { artist: { select: { name: true } } } },
        },
      },
    },
  });
  if (!category) notFound();

  // Search candidates: match title/searchText, not already in this category.
  // For single-choice groups, also load each hit's current category within
  // the group so the UI can show the "will move" hint.
  const results = q
    ? await prisma.song.findMany({
        where: {
          OR: [
            { title: { contains: q } },
            { searchText: { contains: q.toLowerCase() } },
          ],
          categories: { none: { categoryId: id } },
        },
        take: 20,
        orderBy: { title: "asc" },
        include: {
          artist: { select: { name: true } },
          categories: {
            where: { category: { groupId: category.groupId } },
            include: { category: { select: { name: true } } },
          },
        },
      })
    : [];

  return (
    <div>
      <div className="mb-5">
        <BackButton fallback="/admin/categories" />
      </div>
      <CategoryDetail
        category={{
          id: category.id,
          name: category.name,
          nameLatin: category.nameLatin,
          groupName: category.group.name,
          singleChoice: category.group.singleChoice,
        }}
        members={category.songs.map((sc) => ({
          id: sc.song.id,
          title: sc.song.title,
          artistName: sc.song.artist.name,
        }))}
        query={q}
        results={results.map((s) => ({
          id: s.id,
          title: s.title,
          artistName: s.artist.name,
          currentInGroup: s.categories[0]?.category.name ?? null,
        }))}
      />
    </div>
  );
}
```

- [ ] **Step 2: Client component — edit, delete, members, search-to-add**

Create `src/components/admin/CategoryDetail.tsx`:

```tsx
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
    groupName: string;
    singleChoice: boolean;
  };
  members: Member[];
  query: string;
  results: Result[];
}) {
  const router = useRouter();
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
        {category.groupName} · {category.nameLatin}
        {category.singleChoice && " · ነጠላ ምርጫ"}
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
          aria-label="ስም (ግዕዝ)"
        />
        <input
          name="nameLatin"
          defaultValue={category.nameLatin}
          className={inputCls}
          aria-label="Name (Latin)"
        />
        <span className="ml-auto flex gap-2">
          <button type="submit" disabled={pending} className="btn text-sm disabled:opacity-50">
            አስቀምጥ
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmingDelete(true)}
            className="btn text-sm disabled:opacity-50"
          >
            ሰርዝ
          </button>
        </span>
      </form>

      {/* members */}
      <h2 className="mt-8 font-serif text-lg font-bold">
        መዝሙሮች <span className="text-sm font-normal text-muted">({members.length})</span>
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
              አስወግድ
            </button>
          </div>
        ))}
        {members.length === 0 && (
          <p className="py-6 text-sm text-muted">በዚህ ምድብ ገና መዝሙር የለም።</p>
        )}
      </div>

      {/* search to add */}
      <h2 className="mt-10 font-serif text-lg font-bold">መዝሙር ጨምር</h2>
      <form className="mt-2 max-w-sm">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="በርዕስ ፈልግ…"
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
              <span className="text-xs text-accent">ከ«{r.currentInGroup}» ይዛወራል</span>
            )}
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => addSongToCategory(r.id, category.id))}
              className="btn ml-auto text-sm disabled:opacity-50"
            >
              ጨምር
            </button>
          </div>
        ))}
        {query && results.length === 0 && (
          <p className="py-6 text-sm text-muted">ምንም አልተገኘም።</p>
        )}
      </div>

      <ConfirmDialog
        open={confirmingDelete}
        title="ምድቡ ይሰረዝ?"
        message={`«${category.name}» ይወገዳል። በምድቡ ያሉት ${members.length} መዝሙሮች አይነኩም — ከምድቡ ብቻ ይላቀቃሉ።`}
        confirmLabel="አዎ፣ ሰርዝ"
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={() => {
          setConfirmingDelete(false);
          start(async () => {
            const res = await deleteCategory(category.id);
            if (res.error) setError(res.error);
            else router.push("/admin/categories");
          });
        }}
      />
    </div>
  );
}
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — Expected: PASS. (If `PageProps<"/admin/categories/[id]">` is not yet in the generated route types, run `npm run build` once to regenerate them, then re-run tsc.)
Run: `npm run build` — Expected: clean build including the new route.

- [ ] **Step 4: Commit**

```bash
git add "src/app/admin/categories/[id]/page.tsx" src/components/admin/CategoryDetail.tsx
git commit -m "feat: category detail page with song add/remove and single-choice move"
```

---

### Task 7: Grouped public pages

**Files:**
- Modify: `src/app/categories/page.tsx` (grouped sections)
- Modify: `src/app/categories/[slug]/page.tsx:10-31` (include group; kicker shows group name)

**Interfaces:**
- Consumes: `CategoryGroup` relations from Task 1.
- Produces: no new interfaces — rendered pages only.

- [ ] **Step 1: Group the public index**

Replace the contents of `src/app/categories/page.tsx` with:

```tsx
export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";

export const metadata = { title: "ምድቦች" };

export default async function CategoriesPage() {
  const groups = await prisma.categoryGroup.findMany({
    orderBy: { nameLatin: "asc" },
    include: {
      categories: {
        orderBy: { songs: { _count: "desc" } },
        include: { _count: { select: { songs: true } } },
      },
    },
  });
  const visible = groups.filter((g) => g.categories.length > 0);

  return (
    <div className="py-10">
      <h1 className="font-serif text-3xl font-bold">ምድቦች</h1>
      <p className="mt-1 text-sm text-muted">መዝሙሮችን በገጽታ፣ በቅኝት፣ በምት እና በዘውግ ያስሱ</p>
      {visible.map((g) => (
        <section key={g.id} className="mt-10">
          <h2 className="font-serif text-xl font-bold">{g.name}</h2>
          <p className="text-xs uppercase tracking-[0.15em] text-muted">{g.nameLatin}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {g.categories.map((c) => (
              <Link
                key={c.slug}
                href={`/categories/${c.slug}`}
                className="group border-[1.5px] border-ink bg-paper p-5 transition-transform hover:-translate-y-0.5"
                style={{ boxShadow: "3px 3px 0 var(--ink)" }}
              >
                <p className="font-serif text-2xl font-bold group-hover:text-accent">
                  {c.name}
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.15em] text-muted">
                  {c.nameLatin}
                </p>
                <p className="mt-3 text-sm text-muted">{c._count.songs} መዝሙሮች</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Show the group on the category page**

In `src/app/categories/[slug]/page.tsx`, add `group: { select: { name: true } },` to the `include` block (alongside `songs`), and change the kicker line from:

```tsx
        ምድብ · {category.nameLatin}
```

to:

```tsx
        {category.group.name} · {category.nameLatin}
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit` — Expected: PASS.
Run: `npm run build` — Expected: clean build.

- [ ] **Step 4: Commit**

```bash
git add src/app/categories/page.tsx "src/app/categories/[slug]/page.tsx"
git commit -m "feat: public categories page grouped by category group"
```

---

### Task 8: End-to-end test for the whole flow

**Files:**
- Modify: `e2e/flow.spec.ts` (append one test)

**Interfaces:**
- Consumes: everything built in Tasks 1-7; seeded admin `admin@lyriqa.local` / `change-me-now`; seed song "እዩልኝ" (slug `eyulign`).

- [ ] **Step 1: Append the test**

At the end of `e2e/flow.spec.ts`:

```ts
test("category groups: create, assign, move, remove", async ({ page }) => {
  const GROUP = `ቅኝት ${STAMP}`;
  const GROUP_LATIN = `Scale ${STAMP}`;
  const CAT_A = `ትዝታ ${STAMP}`;
  const CAT_B = `ባቲ ${STAMP}`;

  // login
  await page.goto("/admin/login");
  await page.getByLabel("ኢሜይል").fill("admin@lyriqa.local");
  await page.getByLabel("የይለፍ ቃል").fill("change-me-now");
  await page.getByRole("button", { name: "ግባ" }).click();
  await page.waitForURL(/\/admin$/);

  // create a single-choice group
  await page.goto("/admin/categories");
  await page.getByLabel("የቡድን ስም (ግዕዝ)").fill(GROUP);
  await page.getByLabel("Name (Latin)").first().fill(GROUP_LATIN);
  await page.getByRole("checkbox", { name: /ነጠላ ምርጫ/ }).first().check();
  await page.getByRole("button", { name: "+ ቡድን ጨምር" }).click();
  const section = page.locator("section", { hasText: GROUP });
  await expect(section).toBeVisible();

  // create two categories inside it
  for (const [name, latin] of [
    [CAT_A, `Tizita ${STAMP}`],
    [CAT_B, `Bati ${STAMP}`],
  ] as const) {
    await section.getByLabel("ስም (ግዕዝ)").fill(name);
    await section.getByLabel("Name (Latin)").last().fill(latin);
    await section.getByRole("button", { name: "+ ምድብ ጨምር" }).click();
    await expect(section.getByRole("link", { name: new RegExp(name) })).toBeVisible();
  }

  // open CAT_A, add the seed song
  await section.getByRole("link", { name: new RegExp(CAT_A) }).click();
  await page.getByPlaceholder("በርዕስ ፈልግ…").fill("eyulign");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "ጨምር" }).first().click();
  await expect(
    page.locator("div", { hasText: /^እዩልኝ/ }).getByRole("button", { name: "አስወግድ" }).first()
  ).toBeVisible();

  // move it to CAT_B — the hint shows it is leaving CAT_A
  await page.goto("/admin/categories");
  await page
    .locator("section", { hasText: GROUP })
    .getByRole("link", { name: new RegExp(CAT_B) })
    .click();
  await page.getByPlaceholder("በርዕስ ፈልግ…").fill("eyulign");
  await page.keyboard.press("Enter");
  await expect(page.getByText(`ከ«${CAT_A}» ይዛወራል`)).toBeVisible();
  await page.getByRole("button", { name: "ጨምር" }).first().click();
  await expect(page.getByRole("button", { name: "አስወግድ" }).first()).toBeVisible();

  // CAT_A is now empty (single-choice move removed it)
  await page.goto("/admin/categories");
  const catALink = page
    .locator("section", { hasText: GROUP })
    .getByRole("link", { name: new RegExp(CAT_A) });
  await expect(catALink).toContainText("0 መዝሙር");

  // public site shows the group section and the song under CAT_B
  await page.goto("/categories");
  await expect(page.getByRole("heading", { name: GROUP })).toBeVisible();
  await page.getByRole("link", { name: new RegExp(CAT_B) }).click();
  await expect(page.getByText(GROUP)).toBeVisible(); // kicker shows group name
  await expect(page.getByRole("link", { name: /እዩልኝ/ })).toBeVisible();

  // cleanup: remove membership, delete both categories, then the group
  await page.goto("/admin/categories");
  await page
    .locator("section", { hasText: GROUP })
    .getByRole("link", { name: new RegExp(CAT_B) })
    .click();
  await page.getByRole("button", { name: "አስወግድ" }).click();
  await page.getByRole("button", { name: "ሰርዝ" }).click();
  await page.getByRole("button", { name: "አዎ፣ ሰርዝ" }).click();
  await page.waitForURL(/\/admin\/categories$/);
  await page
    .locator("section", { hasText: GROUP })
    .getByRole("link", { name: new RegExp(CAT_A) })
    .click();
  await page.getByRole("button", { name: "ሰርዝ" }).click();
  await page.getByRole("button", { name: "አዎ፣ ሰርዝ" }).click();
  await page.waitForURL(/\/admin\/categories$/);
  const groupSection = page.locator("section", { hasText: GROUP });
  await groupSection.getByRole("button", { name: "ሰርዝ" }).click();
  await page.getByRole("button", { name: "አዎ፣ ሰርዝ" }).click();
  await expect(page.locator("section", { hasText: GROUP })).toHaveCount(0);
});
```

- [ ] **Step 2: Run the new test against a dev server**

Start the server (background): `npm run dev -- -p 3077`
Run: `E2E_STAMP=$(date +%s) npx playwright test e2e/flow.spec.ts -g "category groups"`
Expected: PASS. If selectors are ambiguous (strict-mode violations), tighten the locators — scope everything to `section`/row locators as above rather than loosening assertions.

- [ ] **Step 3: Run the full e2e suite**

Run: `E2E_STAMP=$(date +%s) npx playwright test e2e/flow.spec.ts`
Expected: all tests pass — especially "contribute → admin approve → published" and "hidden lyrics leak nowhere public", which exercise `upsertSong` after the Task 3/4 changes.

- [ ] **Step 4: Commit**

```bash
git add e2e/flow.spec.ts
git commit -m "test: e2e coverage for category groups flow"
```

---

## Self-Review Notes

- Spec coverage: schema+migration (T1), seed groups (T2), server actions incl. move/idempotency/guards (T3), SongForm+upsertSong cleanup (T4), group-centric admin list (T5), detail page with search-to-add + move hint + category delete (T6), grouped public pages (T7), e2e (T8). Category delete moved from the list page to the detail page — intended, since list rows became links.
- `upsertCategory` keeps `groupId` create-only per spec.
- Group ordering is `nameLatin` asc everywhere; no sortOrder.
