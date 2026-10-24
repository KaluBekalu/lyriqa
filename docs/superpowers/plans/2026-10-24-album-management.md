# Album Management & Contribution Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Albums become first-class: admin CRUD + merge + tracklist management, public album corrections and whole-album contributions through the existing moderation queue, and song-correction album changes become applicable.

**Architecture:** Two new `SubmissionKind` values (`NEW_ALBUM`, `ALBUM_CORRECTION`) flow through the existing Submission JSON-payload + admin-review pattern. Pure payload validation/build logic lives in `src/lib/validate.ts` / `src/lib/review.ts` with vitest tests (the codebase tests pure functions only); Prisma writes live in server actions guarded by `requireAdmin()`. All album match-or-create becomes artist-scoped (slug + artistId), fixing the existing cross-artist collision bug in NEW_SONG approval.

**Tech Stack:** Next.js App Router (server actions), Prisma/Postgres, next-intl, Tailwind, vitest.

**Spec:** `docs/superpowers/specs/2026-10-23-album-management-design.md`

## Global Constraints

- Public forms never write to Album/Song/Artist directly — only `prisma.submission.create`.
- Approvals that create several rows run in one `prisma.$transaction`.
- Album matching is always `findFirst({ where: { slug, artistId } })`; on slug taken by another artist, `uniqueSlug` a new slug.
- Renaming an album never changes its slug.
- Every user-visible string goes through next-intl: add keys to BOTH `messages/en.json` and `messages/am.json` (Amharic copy may be plain, admin-grade translations).
- Follow existing admin CRUD idioms: `CrudResult`, `requireAdmin()`, `revalidatePath("/", "layout")`, P2002 catch (see `src/lib/actions/crud.ts`).
- No new dependencies.

## Review Focus

Each line's pinned test is added to the owning task.

1. NEW_ALBUM approval where another artist owns the matching slug → new album with suffixed slug, never attach to the other artist (Task 2 test via `findOrCreateAlbum`; Task 8 relies on it).
2. Duplicate track titles within one NEW_ALBUM submission → validation error, not silent dedupe (Task 3 test).
3. ALBUM_CORRECTION whose album was deleted (directly or via `deleteArtist`) → review page shows "album no longer exists", approve returns error, no crash (Task 6).
4. Merging an album into itself or into another artist's album → rejected with error, nothing moved (Task 4).
5. NEW_ALBUM track with empty lyrics → song created with `body: ""` renders the no-lyrics treatment, JSON-LD emits no empty lyrics field, sitemap excludes it (Task 10; sitemap only if `src/app/sitemap.ts` exists on this branch — see Task 10 note).

---

### Task 1: Schema migration — new submission kinds + album relation

**Files:**
- Modify: `prisma/schema.prisma` (SubmissionKind enum, Submission model)
- Create: `prisma/migrations/20261024000000_album_submissions/migration.sql`

**Interfaces:**
- Produces: `SubmissionKind.NEW_ALBUM`, `SubmissionKind.ALBUM_CORRECTION`; `Submission.albumId: string | null`, `Submission.album: Album | null`; `Album.submissions: Submission[]`.

- [ ] **Step 1: Edit `prisma/schema.prisma`**

Add `NEW_ALBUM` and `ALBUM_CORRECTION` to `enum SubmissionKind`. On `Submission`, add `album Album? @relation(fields: [albumId], references: [id], onDelete: SetNull)` and `albumId String?`. On `Album`, add `submissions Submission[]`.

- [ ] **Step 2: Hand-write the migration** (the repo hand-writes migrations when no dev DB is attached — see `prisma/migrations/20261019000000_dynamic_languages`)

```sql
ALTER TYPE "SubmissionKind" ADD VALUE 'NEW_ALBUM';
ALTER TYPE "SubmissionKind" ADD VALUE 'ALBUM_CORRECTION';
ALTER TABLE "Submission" ADD COLUMN "albumId" TEXT;
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_albumId_fkey"
  FOREIGN KEY ("albumId") REFERENCES "Album"("id") ON DELETE SET NULL ON UPDATE CASCADE;
```

- [ ] **Step 3: Verify**

Run: `npx prisma validate && npx prisma generate && npm run typecheck`
Expected: all pass.

- [ ] **Step 4: Commit** — `feat: album submission kinds + Submission.albumId`

### Task 2: Artist-scoped album matching (fixes cross-artist collision bug)

**Files:**
- Modify: `src/lib/actions/review.ts` (NEW_SONG approval album block, ~L158-173)
- Create: `src/lib/albums.ts`
- Test: `src/lib/albums.test.ts`

**Interfaces:**
- Produces: `findOrCreateAlbum(tx: Db, args: { title: string; artistId: string; year?: number | null }): Promise<{ id: string; created: boolean }>` in `src/lib/albums.ts` — matches `findFirst({ where: { slug: slugify(title), artistId } })`; if none, creates with `uniqueSlug` over `album.findUnique({ where: { slug } })` (global uniqueness, suffix when another artist holds the base slug). `Db` = `Prisma.TransactionClient | typeof prisma` (same alias as `review.ts` actions).
- Consumes: `slugify`, `uniqueSlug` from `src/lib/review.ts`.

- [ ] **Step 1: Write failing tests** in `src/lib/albums.test.ts` for a pure helper `albumMatchPlan(existing: { slug: string; artistId: string } | null, wantSlug: string, artistId: string): "use-existing" | "create-new"` — cases: same artist match → use-existing; no match → create-new. Also test that `findOrCreateAlbum` is exported (type-level smoke via import). Keep DB-touching logic thin; the decision logic is the tested part.
- [ ] **Step 2: Run** `npm test -- albums` — expect FAIL (module not found).
- [ ] **Step 3: Implement `src/lib/albums.ts`** with `albumMatchPlan` (pure) and `findOrCreateAlbum` (uses the plan; `"use-existing"` only when the matched row's artistId equals the target).
- [ ] **Step 4: Run** `npm test -- albums` — expect PASS.
- [ ] **Step 5: Replace the album block in NEW_SONG approval** (`review.ts` actions) with `findOrCreateAlbum(tx, { title: p.albumTitle.trim(), artistId: artist.id })`.
- [ ] **Step 6: Verify** `npm run typecheck && npm test` — all pass.
- [ ] **Step 7: Commit** — `fix: artist-scoped album matching (shared slug no longer attaches songs across artists)`

### Task 3: Payload types, validators, pure builders

**Files:**
- Modify: `src/lib/validate.ts`, `src/lib/review.ts`
- Test: `src/lib/validate.test.ts`, `src/lib/review.test.ts` (extend existing)

**Interfaces (produced, used by Tasks 6–9):**

```ts
// validate.ts
export type AlbumTrackFields = { title: string; trackNo?: string; body?: string; youtubeUrl?: string };
export type AlbumSubmissionFields = {
  albumTitle: string; artistName: string; year?: string;
  language: string; newLanguage?: string;
  tracks: AlbumTrackFields[];
  contributorName?: string; contributorEmail?: string;
  rightsAffirmed?: boolean; website?: string;
};
export function validateAlbumSubmission(f: AlbumSubmissionFields, approvedCodes: string[]): ValidationResult;
export type AlbumCorrectionFields = {
  title?: string; titleLatin?: string; year?: string; note?: string;
  contributorName?: string; contributorEmail?: string; website?: string;
};
export function validateAlbumCorrection(f: AlbumCorrectionFields): ValidationResult;

// review.ts
export type NewAlbumPayload = {
  albumTitle: string; artistName: string; year?: number | null;
  language: string; newLanguage?: string | null;
  tracks: { title: string; trackNo: number | null; body: string; youtubeUrl: string | null }[];
};
export type AlbumCorrectionPayload = { title?: string | null; titleLatin?: string | null; year?: number | null; note?: string | null };
export function buildNewAlbumData(p: NewAlbumPayload): {
  albumSlug: string; artistSlug: string;
  tracks: { songSlug: string; trackNo: number | null; searchText: string; song: { title: string; body: string; youtubeUrl: string | null; trackNo: number | null } }[];
};
export function mergeAlbumCorrection(existing: { title: string; titleLatin: string | null; year: number | null }, p: AlbumCorrectionPayload): { title: string; titleLatin: string | null; year: number | null };
```

- [ ] **Step 1: Write failing tests.** `validateAlbumSubmission`: honeypot trips → `errors.honeypot`; missing albumTitle/artistName/rightsAffirmed → per-field errors; 0 tracks or >30 tracks → `errors.tracksCount`; duplicate track titles (case/whitespace-insensitive, compared after `.trim()`) → `errors.tracksDuplicate`; track with body: lyrics <2 non-empty lines → per-track error keyed `tracks.<i>.body`; track with empty body → ok; invalid youtubeUrl/email reuse existing regexes; language `__new__` + empty newLanguage → error. `validateAlbumCorrection`: honeypot; all fields empty → `errors.nothingProposed`; year non-numeric or outside 1900–2100 → `errors.invalidYear`. `mergeAlbumCorrection`: non-empty proposed fields override, empty keep existing. `buildNewAlbumData`: slugs via `slugify`, per-track searchText via `buildSearchText(title, artistName, stripSectionHeaders(body))`, empty body → searchText from title+artist only.
- [ ] **Step 2: Run** `npm test` — new tests FAIL.
- [ ] **Step 3: Implement** in `validate.ts` / `review.ts`.
- [ ] **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Commit** — `feat: album submission payloads, validators, builders`

### Task 4: Admin album CRUD + tracklist + merge actions

**Files:**
- Create: `src/lib/actions/albums.ts` (`"use server"`)

**Interfaces (produced, used by Task 5):**

```ts
export async function upsertAlbum(formData: FormData): Promise<CrudResult>;
// fields: id?, title (required), titleLatin?, year?, coverUrl?, artistId (required)
// create: slug = uniqueSlug(slugify(titleLatin || title)); update: slug untouched
export async function deleteAlbum(id: string): Promise<CrudResult>;
// transaction: song.updateMany({ where: { albumId: id }, data: { albumId: null, trackNo: null } }) then album.delete; Submission.albumId nulls via FK
export async function mergeAlbums(sourceId: string, targetId: string): Promise<CrudResult>;
// errors: source === target; source/target missing; artistId mismatch ("mergeArtistMismatch").
// transaction: move songs (keep trackNo), repoint PENDING ALBUM_CORRECTION submissions to target, delete source
export async function setTrackNo(songId: string, trackNo: number | null): Promise<CrudResult>;
export async function removeSongFromAlbum(songId: string): Promise<CrudResult>; // albumId = null, trackNo = null
export async function addSongToAlbum(songId: string, albumId: string, trackNo: number | null): Promise<CrudResult>;
// error when song.artistId !== album.artistId ("addSongArtistMismatch")
```

- [ ] **Step 1: Implement** following `crud.ts` idioms (requireAdmin, getTranslations("admin.albums") for errors, revalidatePath).
- [ ] **Step 2: Verify** `npm run typecheck` — pass. (No unit tests: prisma-bound actions, per codebase pattern.)
- [ ] **Step 3: Commit** — `feat: admin album CRUD, tracklist, and merge actions`

### Task 5: Admin Albums pages + nav

**Files:**
- Create: `src/app/admin/albums/page.tsx`, `src/app/admin/albums/[id]/page.tsx`
- Create: `src/components/admin/AlbumForm.tsx`, `src/components/admin/TracklistPanel.tsx`
- Modify: `src/components/admin/AdminNav.tsx` (add `{ href: "/admin/albums", exact: false, key: "albums" }` after songs)
- Modify: `messages/en.json`, `messages/am.json` (`admin.nav.albums`, `admin.albums.*`)

**Interfaces:**
- Consumes: all Task 4 actions.
- List page mirrors `src/app/admin/artists/page.tsx`: albums ordered by title, showing artist name, year, `_count.songs`; "New album" → `/admin/albums/new`; a `?q=` GET search form filtering by `title`/`titleLatin` `contains` (insensitive) — server-side, no client component needed.
- Edit page mirrors `src/app/admin/artists/[id]/page.tsx`: `id === "new"` → empty `AlbumForm` (artist dropdown from `prisma.artist.findMany`); else AlbumForm prefilled (slug shown read-only) + `TracklistPanel` + merge select (same-artist albums only, excluding self) + delete button with `ConfirmDialog` stating songs are detached, not deleted.
- `TracklistPanel` (client): rows of album songs ordered by trackNo — numeric trackNo input (commits via `setTrackNo` on blur), remove button (`removeSongFromAlbum`); "add song" `<select>` of the artist's songs not on this album + trackNo input → `addSongToAlbum`.

- [ ] **Step 1: Implement pages + components + nav + i18n keys.**
- [ ] **Step 2: Verify** `npm run typecheck && npm run build` — pass (build needs `DATABASE_URL`/`AUTH_SECRET` env; reuse CI's dummy values if no `.env`).
- [ ] **Step 3: Manual smoke** via `npm run dev` if a dev DB is configured; otherwise rely on typecheck/build.
- [ ] **Step 4: Commit** — `feat: admin albums section (CRUD, tracklist, merge)`

### Task 6: Public album correction (ALBUM_CORRECTION)

**Files:**
- Modify: `src/lib/actions/submit.ts` (new action `submitAlbumCorrection`), `src/app/albums/[slug]/page.tsx` (link), `src/app/contribute/page.tsx` (handle `?album=<slug>`)
- Create: `src/components/AlbumCorrectionForm.tsx`
- Modify: `src/app/admin/submissions/[id]/page.tsx` (render kind), `src/lib/actions/review.ts` (approve branch), `src/app/admin/submissions/page.tsx` (kind label)
- Modify: `messages/en.json`, `messages/am.json`

**Interfaces:**
- Produces: `submitAlbumCorrection(prev: SubmitState, formData: FormData): Promise<SubmitState>` — reads `albumSlug` hidden field, resolves album (error `errors.albumNotFound` if missing), honeypot + shared `rateLimited(ip)`, validates via `validateAlbumCorrection`, creates `Submission { kind: "ALBUM_CORRECTION", albumId, payload: AlbumCorrectionPayload & { note } }`.
- Consumes: `validateAlbumCorrection` (Task 3).
- Album page: "Suggest a correction" link to `/contribute?album=<slug>` near the title block.
- Contribute page: when `searchParams.album` resolves, render `AlbumCorrectionForm` (prefilled current title/titleLatin/year read-only-adjacent as placeholders) instead of ContributeForm.
- Review page: for `ALBUM_CORRECTION`, header shows album title (or `t("albumDeleted")` when `submission.album` null); current → proposed rows for title/titleLatin/year; free-text note shown verbatim.
- Approve branch in `approveSubmission`: album missing → `{ error }`; else `album.update` with `mergeAlbumCorrection(existing, payload)` + mark APPROVED in one transaction.

- [ ] **Step 1: Implement** action + form + links + review rendering + approve branch.
- [ ] **Step 2: Add approve-branch pure-merge test already covered in Task 3; add review-page orphan rendering guard (album null) — verify by typecheck + build.**
- [ ] **Step 3: Verify** `npm run typecheck && npm test && npm run build` — pass.
- [ ] **Step 4: Commit** — `feat: public album corrections with admin review`

### Task 7: Public album contribution form (NEW_ALBUM submit side)

**Files:**
- Create: `src/components/AlbumContributeForm.tsx`
- Modify: `src/app/contribute/page.tsx` (mode switch), `src/lib/actions/submit.ts` (`submitAlbumContribution`)
- Modify: `messages/en.json`, `messages/am.json`

**Interfaces:**
- Contribute page (no `song`/`album` params): tab/toggle "a song" (existing ContributeForm) / "an album" (AlbumContributeForm).
- `AlbumContributeForm` (client): album title*, artist name*, year, language select (same options incl. `__new__`, shared across tracks); track rows (client state, 1–30): title*, trackNo (auto-increment default, editable), lyrics textarea (optional; plain textarea, not LyricsEditor — keep the multi-row form light), youtubeUrl; add/remove row buttons; rights checkbox, contributor fields, honeypot, UnsavedChangesGuard. Track fields serialize as `tracks[<i>][title]` etc. in FormData.
- Produces: `submitAlbumContribution(prev: SubmitState, formData: FormData): Promise<SubmitState>` — parses indexed track fields, validates via `validateAlbumSubmission`, rate-limits (whole album = one hit), creates `Submission { kind: "NEW_ALBUM", payload: NewAlbumPayload }` (year parsed to number, trackNo to number|null).
- Per-track errors surface keyed `tracks.<i>.<field>` and render inline on the matching row.

- [ ] **Step 1: Implement form + action + mode switch + i18n.**
- [ ] **Step 2: Verify** `npm run typecheck && npm test && npm run build` — pass.
- [ ] **Step 3: Commit** — `feat: contribute a whole album (public form + submission)`

### Task 8: NEW_ALBUM review + approval

**Files:**
- Modify: `src/app/admin/submissions/[id]/page.tsx`, `src/app/admin/submissions/page.tsx` (kind label), `src/lib/actions/review.ts`
- Modify: `messages/en.json`, `messages/am.json`

**Interfaces:**
- Review page, kind NEW_ALBUM: album metadata block (title, artist, year, language — reuse the language-proposal display incl. `__new__` panel); numbered track list with per-track collapsed `LyricsBody` preview (or "no lyrics" label); banner when the artist already has an album at that slug: `t("willAddToExisting", { title })` listing which tracks will be skipped (title-slug already on the album).
- Approve branch in `approveSubmission` (one transaction): `resolveLanguageId` (existing, handles `__new__` via formData) → match-or-create artist by slug (as NEW_SONG) → `findOrCreateAlbum(tx, { title, artistId, year })`; when album pre-existed, skip tracks whose `slugify(title)` matches `slugify(existing song title)` for songs already on that album; create remaining tracks via `buildNewAlbumData` output with per-track `uniqueSlug`, languageId, artistId, albumId, `lyricsVisible: true`. Reject path: existing `rejectSubmission` works unchanged.
- `ReviewButtons` gets the same `hasNewLanguage` wiring for NEW_ALBUM (payload.language === "__new__").

- [ ] **Step 1: Write failing test** in `src/lib/review.test.ts`: `tracksToCreate(existingTitles: string[], payloadTracks)` (new pure helper in `review.ts`) skips tracks whose title-slug collides and keeps the rest with their trackNo.
- [ ] **Step 2: Run** `npm test` — FAIL.
- [ ] **Step 3: Implement** `tracksToCreate` + approve branch + review rendering.
- [ ] **Step 4: Verify** `npm run typecheck && npm test && npm run build` — PASS.
- [ ] **Step 5: Commit** — `feat: review and approve whole-album submissions`

### Task 9: Apply album change on song CORRECTION approval

**Files:**
- Modify: `src/components/admin/ReviewButtons.tsx`, `src/app/admin/submissions/[id]/page.tsx`, `src/lib/actions/review.ts`
- Modify: `messages/en.json`, `messages/am.json`

**Interfaces:**
- Review page passes to ReviewButtons: `proposedAlbumTitle?: string` and `artistAlbums?: { id: string; title: string }[]` (the song's artist's albums), only when the CORRECTION payload has a non-empty `albumTitle` differing from the current album title. Remove the `notAutoApplied` hint when the control is shown.
- ReviewButtons renders, pre-approve: checkbox "Apply album change" (`name="applyAlbum"`), radio/select `albumAction`: `match` (select `albumId` from artistAlbums, preselected where `slugify(title)` matches) | `create` (new album titled `albumTitle` under the song's artist).
- `approveSubmission` CORRECTION branch: when `formData.applyAlbum === "on"` — `match`: set song.albumId to chosen id (validate the album belongs to the song's artist); `create`: `findOrCreateAlbum` with the song's artistId; include in the existing transaction. Default (unchecked): behavior unchanged.

- [ ] **Step 1: Implement.**
- [ ] **Step 2: Verify** `npm run typecheck && npm test && npm run build` — pass.
- [ ] **Step 3: Commit** — `feat: optionally apply proposed album change when approving a song correction`

### Task 10: Empty-body rendering + sitemap guard

**Files:**
- Modify: `src/app/songs/[slug]/page.tsx` (only if empty body renders poorly), `src/app/sitemap.ts` (**only if present on this branch**)
- Test: extend `src/lib/review.test.ts`

**Interfaces:** none new.

- [ ] **Step 1: Inspect** the song page, `songJsonLd`, and search for `body === ""` behavior: lyrics block should show the existing no-lyrics treatment (see `NoLyricsBadge` usage), JSON-LD must omit an empty `lyrics` property. Fix only what misrenders.
- [ ] **Step 2: Sitemap:** if `src/app/sitemap.ts` exists, exclude songs with `body: ""` from song entries. If it does not exist (it lives on the unmerged `feat/seo-optimization` branch), add a `## Merge note` line to the PR description instead: "sitemap must exclude `body = ''` songs — apply when branches meet."
- [ ] **Step 3: Verify** `npm run typecheck && npm test && npm run build` — pass.
- [ ] **Step 4: Commit** — `fix: safe rendering and sitemap handling for lyric-less songs`

### Task 11: Possible-duplicate hints on submission review

**Files:**
- Create: `src/lib/duplicates.ts`, `src/components/admin/DuplicateHints.tsx`
- Modify: `src/app/admin/submissions/[id]/page.tsx`
- Test: `src/lib/duplicates.test.ts`
- Modify: `messages/en.json`, `messages/am.json` (`admin.duplicates.*`)

**Interfaces:**
- Produces in `src/lib/duplicates.ts`:

```ts
export type SongMatch = { id: string; slug: string; title: string; artistName: string; albumTitle: string | null; score: number };
export type AlbumMatch = { id: string; slug: string; title: string; artistName: string; songCount: number; score: number };
export async function findSimilarSongs(args: { title: string; artistName: string; body?: string; limit?: number }): Promise<SongMatch[]>;
export async function findSimilarAlbums(args: { title: string; artistName: string; limit?: number }): Promise<AlbumMatch[]>;
export function rankMatches<T extends { score: number }>(rows: T[], threshold?: number): T[]; // pure: sort desc, drop below threshold (default 0.3), cap at limit
```

- Implementation: `prisma.$queryRaw` using pg_trgm — songs: `GREATEST(similarity("Song"."title", $title), similarity("Song"."titleLatin", $title), similarity("Song"."searchText", $search))` joined to Artist, with `+0.2` weight when `similarity("Artist"."name", $artistName) > 0.4` (exact SQL is the builder's; the shape and weights above are the decision). `$search` = `buildSearchText(title, artistName, stripSectionHeaders(body ?? ""))` input normalization. Albums: similarity over `Album.title/titleLatin` with the same artist weighting.
- `DuplicateHints` (server component): titled list of matches with score as a percent, each row linking to the public page and the admin edit page; renders nothing when no matches.
- Review page wiring: NEW_SONG → `findSimilarSongs` from the payload; NEW_ALBUM → `findSimilarAlbums` for the album plus `findSimilarSongs` per track (batched with `Promise.all`, limit 3 per track, shown under each track). Hints are informational only — approval flow untouched.

- [ ] **Step 1: Write failing test** for `rankMatches` (threshold drop, desc order, stable on ties) in `src/lib/duplicates.test.ts`.
- [ ] **Step 2: Run** `npm test -- duplicates` — FAIL.
- [ ] **Step 3: Implement** `duplicates.ts` + `DuplicateHints` + review-page wiring + i18n.
- [ ] **Step 4: Run** `npm run typecheck && npm test && npm run build` — PASS.
- [ ] **Step 5: Commit** — `feat: possible-duplicate hints on submission review`

## Merge note

`src/app/sitemap.ts` does not exist on this branch (it lives on the unmerged `feat/seo-optimization` branch). Sitemap must exclude `body = ''` songs — apply when this branch meets `feat/seo-optimization`. Likewise, if that branch emits JSON-LD `lyrics`, omit the property for empty bodies.
