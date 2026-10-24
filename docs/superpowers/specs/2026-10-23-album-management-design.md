# Album Management & Contribution — Design

Date: 2026-10-23
Status: Draft (pending approval)

## Intent

Albums in Lyriqa are second-class: they are created only as a side effect of
approving a song submission whose free-text album title doesn't match an
existing slug. There is no way — even for the admin — to rename an album, fix
its metadata, create one deliberately, merge duplicates, or manage its
tracklist. Publicly, there is no way to contribute a whole album or suggest an
album correction, and the free-text album field on song submissions silently
spawns misspelled duplicate albums.

The owner (sole admin) hit all three walls: couldn't fix a misspelled album
name, couldn't contribute a whole album, couldn't move a misplaced song to the
right album.

## Goals

1. **Admin Albums section** (`/admin/albums`) with full CRUD: create, edit
   (title, titleLatin, year, coverUrl, artist), delete, manage tracklist
   (set/clear track numbers, move songs in/out), and merge duplicate albums.
2. **Public album correction**: a "suggest a correction" path on the public
   album page, moderated like song corrections.
3. **Public album contribution**: contribute an album (metadata + multiple
   songs in one submission), reviewed and approved by the admin.
4. **Make song-correction album changes applicable**: the admin review screen
   already *shows* a proposed album change on a CORRECTION but never applies
   it. Approval should let the admin apply it to an existing album (or create
   one) explicitly.

## Non-goals

- User accounts / contributor reputation. Moderation stays admin-only.
- Cover image uploads. `coverUrl` remains a URL text field.
- Drag-and-drop reordering. Track numbers are plain numeric inputs.
- Auto-merging or fuzzy duplicate detection. Merge is an explicit admin action.

## Anti-goals

- Approving an album submission must never create duplicate artists/albums
  when a matching slug exists — reuse the same slug-match-or-create logic the
  NEW_SONG path uses (`src/lib/actions/review.ts`).
- No partial writes: approving a NEW_ALBUM submission creates the album and
  all its songs in one transaction, like NEW_SONG approval.
- Public forms must not allow direct writes; everything public lands in
  `Submission` and waits for review.

## Current state (verified)

- `Album` model: `slug` (unique), `title`, `titleLatin?`, `year?`,
  `coverUrl?`, `artistId`, `songs[]` (`prisma/schema.prisma:42`).
- `Submission.kind` is `NEW_SONG | CORRECTION`; payload is JSON; optional
  `songId` relation. No album relation.
- Admin panel has CRUD for songs, artists, categories, languages — no albums
  page. Admin song edit has an album dropdown (so per-song moves already work
  from the song side via `src/lib/actions/crud.ts`).
- `deleteArtist` bulk-deletes the artist's albums (`crud.ts:116`).
- Public contribute form (`src/components/ContributeForm.tsx`) covers
  NEW_SONG and CORRECTION with free-text `albumTitle`.
- On NEW_SONG approval, album is matched by slug or created
  (`review.ts:158-173`). On CORRECTION approval, `albumTitle`/`artistName`
  are display-only and never applied (`src/lib/review.ts:16-24`).
- Submission spam control: honeypot `website` field + in-memory IP rate limit
  (5/hour) in `src/lib/actions/submit.ts`.
- i18n via next-intl: all new UI strings go through translations like the
  existing contribute/admin screens.

## Design

### 0. Album identity: artist-scoped matching (fixes a latent bug)

`Album.slug` is globally unique, and the existing NEW_SONG approval matches an
album by slug alone — so two different artists with an album of the same name
collide, and a song can silently attach to the *other artist's* album. All
album match-or-create logic (NEW_SONG, NEW_ALBUM, correction apply) must match
on **slug + artistId**. When the slug is taken by a different artist's album,
create a new album with a suffixed slug via the existing `uniqueSlug`. Fix the
existing NEW_SONG path to this rule as part of this work.

### 1. Schema changes

- Extend `SubmissionKind` with `NEW_ALBUM` and `ALBUM_CORRECTION`.
- Add optional `album Album? @relation(... onDelete: SetNull)` + `albumId` to
  `Submission` (parallel to the existing `songId`), used by ALBUM_CORRECTION.
- One Prisma migration. No changes to `Album` or `Song` models.

### 2. Admin Albums section (`/admin/albums`)

Follows the look/structure of the existing admin CRUD pages (artists is the
closest analog).

- **List page**: all albums with artist, year, song count; search box; "New
  album" button.
- **Create/Edit form**: title (Ge'ez), titleLatin, year, coverUrl, artist
  (dropdown). Slug is generated on create via the existing
  `slugify`/`uniqueSlug`; **renaming does not change the slug** (URLs stay
  stable). The edit form shows the slug read-only.
- **Tracklist panel** on the edit page: the album's songs with editable
  `trackNo` inputs and a "remove from album" action (sets `albumId = null`);
  an "add song" picker that lists the artist's songs not on this album.
  Builder's call on picker UX (select vs. search).
- **Merge**: on the edit page, "Merge into…" selects a target album **of the
  same artist** (cross-artist merge is blocked; reassign the album's artist
  first if that's really intended); all songs move to the target (keeping
  their trackNo — colliding numbers are allowed, the admin can renumber in
  the tracklist panel), then the source album is deleted. Pending
  ALBUM_CORRECTION submissions pointing at the source are repointed to the
  target. Single transaction.
- **Changing an album's artist** (edit form dropdown) does not cascade to its
  songs — songs keep their own `artistId`, as the schema already allows.
- **Delete**: allowed even with songs — songs are detached (`albumId = null`),
  not deleted. Confirmation states this. (My call; mirrors how the data model
  treats album as optional on Song.) Pending ALBUM_CORRECTIONs on a deleted
  album (directly or via `deleteArtist`'s album cascade) are left pending with
  a null `albumId`; the review screen shows "album no longer exists", same as
  the existing song-correction orphan handling.
- All actions live in `src/lib/actions/crud.ts` style server actions guarded
  by `requireAdmin()`, with `revalidatePath` like existing CRUD.

### 3. Public album correction (ALBUM_CORRECTION)

- The public album page (`src/app/albums/[slug]/page.tsx`) gets a "Suggest a
  correction" link → a prefilled form (reuse the contribute page pattern:
  `/contribute?album=<slug>` or a small dedicated route — builder's call).
- Fields: proposed title, titleLatin, year, plus a free-text note
  (e.g. "song X belongs on album Y"); contributor name/email optional;
  honeypot + same rate limit.
- Stored as `Submission { kind: ALBUM_CORRECTION, albumId, payload }`.
- Admin review screen shows a current → proposed diff (like song
  corrections); approval applies non-empty proposed fields to the album.
  Artist reassignment is **not** part of the public form (admin-only
  operation).

### 4. Public album contribution (NEW_ALBUM)

- The contribute page gains a mode switch: "a song" (existing) / "an album".
- Album mode: album title, artist name, year (optional), language (shared
  default for the tracks, same language picker incl. `__new__`), plus a
  repeatable track list. Each track: title (required), track number
  (auto-incremented, editable), lyrics (**optional** — my call: tracklist-only
  contributions are valuable; see open point below), YouTube URL (optional).
  Client component with add/remove track rows; 1–30 tracks.
- Same rights affirmation (one checkbox covers every track), contributor
  fields, honeypot, rate limit (the whole album counts as one submission
  against the 5/hour IP limit; the in-memory limiter's per-instance nature is
  accepted as-is). Per-track lyrics reuse the existing body length validation.
  Tracks carry no sourceUrl/categories — those stay admin-set. Validation
  rejects duplicate track titles within one submission. One
  `Submission { kind: NEW_ALBUM, payload: { album fields, tracks: [...] } }`.
- **Review**: admin sees album metadata + all tracks with lyric previews.
  Approve/reject is **per submission as a unit** (my call: per-track
  cherry-picking adds a lot of review UI for little value; the admin can
  delete/edit individual songs afterwards with existing tools). Approval, in
  one transaction: resolve language (existing `resolveLanguageId`),
  match-or-create artist by slug, match-or-create album by slug (set year if
  creating — matched on slug + artistId per §0), create each track as a Song
  with `uniqueSlug` (deduplicated globally, as NEW_SONG does today),
  `trackNo`, `searchText`. Tracks with no lyrics are created with empty
  `body` and `lyricsVisible` left true (they render with the existing
  no-lyrics treatment); if the site renders empty bodies poorly anywhere
  (song page, search, JSON-LD), the builder fixes that rendering rather than
  blocking empty bodies. **Body-less songs are excluded from the sitemap** to
  avoid thin pages (my call, given the recent SEO work); the pages themselves
  stay live.
- If the same artist already has an album with that slug, approval **adds the
  new tracks to that existing album** (skipping tracks whose title-slug
  already exists on it; contributor track numbers are kept even if they
  collide with existing ones — admin can renumber) rather than erroring —
  this is how a contributor "completes" a partial album. The review screen
  tells the admin which case they're in.

### 5. Apply album change on song CORRECTION approval

- On the song-correction review screen, where the proposed album change is
  currently display-only, add an explicit control (shown only when the
  payload carries an `albumTitle`): "Apply album change" with a choice of
  matching an existing album (dropdown limited to the song's artist's albums,
  preselected by slug match) or creating a new album with the proposed title
  under the song's current artist. The approve action already takes
  `formData`; extend it with these fields. Default: not applied, so current
  behavior is unchanged unless the admin opts in.
- Same for the display-only proposed artistName? **Out of scope** — keep
  artist display-only for now; it's a rarer, riskier change.

### 6. Possible-duplicate hints on review (admin side)

The admin can't know everything already in the DB, so review screens surface
likely duplicates before approval, using the existing pg_trgm indexes
(fuzzy similarity on `Song.title/titleLatin/searchText`,
`Artist.name/nameLatin`, `Album.title/titleLatin`):

- **NEW_SONG review**: a "possible duplicates" panel listing existing songs
  whose title or lyrics are similar to the submission (weighted toward
  same/similar artist), each linking to the song and its admin edit page.
- **NEW_ALBUM review**: similar existing albums (title + artist), plus
  per-track similar-song hints.
- Hints are read-only: the admin decides; nothing blocks approval.
- Queries via `prisma.$queryRaw` with `similarity()` and a sensible
  threshold (builder tunes it); pure ranking/threshold logic unit-tested.

### 7. Validation & tests

- Extend `src/lib/validate.ts` with validators for the new payloads
  (album correction, new album incl. per-track checks); unit tests alongside
  the existing `validate.test.ts` / `review.test.ts` pattern.
- Pure payload→data builders for NEW_ALBUM approval go in `src/lib/review.ts`
  with unit tests; transactional actions follow the existing review action
  shape.

## Constraints

- Stack as-is: Next.js App Router, server actions, Prisma/Postgres (Neon),
  next-intl, Tailwind. No new dependencies expected.
- Both Ge'ez and Latin text fields where existing forms have them.
- Migration must run with the unpooled Neon URL (existing deploy practice).

## Left to the builder

- Exact route/UX for the album-correction form (query-param on /contribute
  vs. dedicated route).
- Add-song picker UX on the admin tracklist panel.
- Review-screen layout details for NEW_ALBUM (within the existing submission
  review page patterns).
- Where the "Contribute this album's missing songs / suggest a correction"
  links sit on the public album page.
- Admin nav gets an Albums link, and the pending-submissions count/badge
  includes the new kinds (assumed yes; layout details to the builder).
