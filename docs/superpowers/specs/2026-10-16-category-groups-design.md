# Category Groups — Design

**Date:** 2026-10-16
**Project:** lyriqa
**Status:** Approved by user (pending spec review)

## Problem

Categories are currently flat: a single `Category` model assigned to songs via
checkboxes on the admin song form (labeled "ምድቦች · Themes"). Two gaps:

1. There is no way to manage a category's songs from the category side
   (open a category, add/remove songs).
2. Categorization is one-dimensional. Songs should be classifiable along
   multiple dimensions: theme (ገጽታ), scale (ቅኝት), rhythm (ምት), genre (ዘውግ) —
   and admins should be able to define new dimensions without code changes.

## Decisions (from brainstorming)

- **Admin-definable groups**, not a fixed enum: a new `CategoryGroup` model.
- **Umbrella name stays "Categories"** — no renames of model, routes, or
  Amharic labels (ምድብ).
- **Song assignment moves entirely to the category page.** The song form's
  category checkbox block is removed.
- **Per-group single-choice toggle**: e.g. ቅኝት and ምት allow one category per
  song; ገጽታ and ዘውግ allow many. Adding a song to a single-choice group's
  category *moves* it (replaces the prior assignment) rather than erroring.
- No `sortOrder` field — groups render ordered by `nameLatin`.

## Data model

```prisma
model CategoryGroup {
  id           String     @id @default(cuid())
  slug         String     @unique
  name         String     // ግዕዝ, e.g. ቅኝት
  nameLatin    String     // e.g. Scale
  singleChoice Boolean    @default(false)
  categories   Category[]
}

model Category {
  // existing fields unchanged (id, slug, name, nameLatin, songs)
  group   CategoryGroup @relation(fields: [groupId], references: [id])
  groupId String
}
```

`SongCategory` join table is unchanged.

### Migration & seed

One migration, no data loss:

1. Create `CategoryGroup`.
2. Insert seed group **ገጽታ / Theme** (`slug: theme`, `singleChoice: false`).
3. Backfill all existing categories' `groupId` to the Theme group.
4. Make `groupId` required.

Seed script also creates three empty groups (admins can rename/delete them):

| slug   | name | nameLatin | singleChoice |
| ------ | ---- | --------- | ------------ |
| scale  | ቅኝት  | Scale     | true         |
| rhythm | ምት   | Rhythm    | true         |
| genre  | ዘውግ  | Genre     | false        |

## Admin UI

### `/admin/categories` (group-centric rework)

- One section per group: header with ግዕዝ + Latin name, single-choice badge,
  inline edit, and delete control.
- Categories listed as rows under their group, each with song count, linking
  to the category detail page.
- "+ ቡድን ጨምር" form at top creates groups; each group section has its own
  inline "+ ምድብ ጨምር" row — categories are always created inside a group.

### `/admin/categories/[id]` (new — category detail page)

All song assignment happens here:

- Header: category name (inline-editable) + its group.
- **Member list**: every song in the category (title, artist) with a
  remove-membership button. Removal affects only the join row.
- **Add songs**: search box filtering songs by the existing `searchText`
  field; results show title + artist with an add button.
- **Single-choice move**: if the category's group is single-choice and a
  result song already has a category in that group, the row shows a hint
  (e.g. "ከ«ትዝታ» ይዛወራል") and adding performs the move.

### Song form

- Remove the "ምድቦች · Themes" checkbox block from `SongForm.tsx`.
- Remove the `SongCategory` delete/recreate block from `upsertSong` in
  `crud.ts` — otherwise every song save would wipe its categories.

### Server actions (`src/lib/actions/crud.ts`)

All follow the existing pattern (`requireAdmin`, `CrudResult`,
`revalidatePath("/", "layout")`):

- `upsertCategoryGroup(formData)` — name + nameLatin + singleChoice; slug
  generated via `slugify` with `-2` dedup, same as existing upserts.
- `deleteCategoryGroup(id)` — guard: errors if the group has categories
  (message includes count), mirroring `deleteArtist`.
- `upsertCategory` — gains required `groupId`, honored on create only. A
  category cannot move between groups (a move into a single-choice group
  could mass-violate the constraint); delete and recreate instead.
- `addSongToCategory(songId, categoryId)` — idempotent (existing membership
  is a no-op). For single-choice groups: delete the song's existing join row
  in that group and create the new one in a single transaction.
- `removeSongFromCategory(songId, categoryId)`.

## Public site

- **`/categories`**: flat card grid becomes grouped sections — heading per
  group (ግዕዝ name + Latin subtitle), same card style. Empty groups hidden.
- **`/categories/[slug]`**: kicker line includes the group name
  (e.g. "ቅኝት · Bati" instead of "ምድብ · Bati").
- Song pages and lists already render category chips from the join table —
  no changes.

## Error handling

- Standard `CrudResult` error strings, surfaced in the existing error banner
  style.
- Non-empty group deletion → error with category count.
- `addSongToCategory` idempotent; single-choice move is transactional so a
  failure cannot leave the song without its prior assignment.

## Testing

- Extend Playwright `e2e/flow.spec.ts`: create group → create category in it
  → add song from category detail page → verify song on public category page
  → single-choice move → remove song.
- Verify migration on dev DB: existing categories land in the Theme group,
  song counts unchanged.

## Amendment (2026-10-16, post-UAT): card-based group drill-down

UAT verdict on the first iteration: the flat admin page (inline edit forms for
every group + always-visible add rows) is unusable. Redesign:

- **Schema**: `CategoryGroup` and `Category` gain `createdAt DateTime
  @default(now())` and optional `createdBy`/`createdById` → `AdminUser`
  (named relations; nullable — seeded/pre-existing rows show "ዘር").
  `AdminUser` gains the back-relations. Creator stamped on create only.
- **`/admin/categories`**: card grid of groups — ግዕዝ + Latin name, ነጠላ-ምርጫ
  badge, category count, distinct song count, created date, creator name.
  Top form creates groups. Card: አርትዕ flips the card to an in-place edit
  form; ሰርዝ confirms then deletes (server still refuses non-empty groups);
  clicking the card title opens the group page.
- **`/admin/categories/[groupId]`** (new): group header with inline rename +
  single-choice toggle; category rows (name, Latin, song count, created,
  creator) with inline rename (አርትዕ toggle) and ሰርዝ (confirm); "+ ምድብ ጨምር"
  row; category row click → song page.
- **`/admin/categories/[groupId]/[categoryId]`**: the existing song
  management page relocated (old `/admin/categories/[id]` route removed —
  Next.js forbids two dynamic names at one level). Gains breadcrumb
  ምድቦች › group › category; delete redirects to the group page.
- **E2E**: navigation flow updated (card → group page → category page);
  behavioral assertions (single-choice move + hint, counts, public page)
  unchanged.
- Public site unchanged.

## Out of scope

- Nested groups / subcategories.
- Renaming the Category model or routes.
- Category assignment in the contributor submission flow (submissions don't
  touch categories today).
