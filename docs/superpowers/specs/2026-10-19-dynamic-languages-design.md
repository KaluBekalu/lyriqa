# Dynamic Song Languages — Design

**Date:** 2026-10-19
**Project:** lyriqa
**Status:** Approved by user in discussion
**Branch:** feature/languages (off main, post lyric-sections merge)

## Problem

Song language is a hardcoded Prisma enum (`AM | TI | OM`). Contributors cannot
submit songs in other languages, and adding one requires a code change. The
user wants contributors to pick any approved language or propose a new one —
with new languages gated on admin approval.

Scope note: this is the **song content language** (metadata), not the UI
locale system (which stays am/en via next-intl).

## Decisions (from discussion)

- `Language` becomes a DB registry (same admin-managed pattern as
  CategoryGroup/SectionType), replacing the enum.
- Contributors pick from **approved** languages or choose "ሌላ ቋንቋ… / Other"
  and type a language name; the proposal rides on the submission.
- **Approval happens inline at submission review**: the reviewer either
  approves the proposed language (creating the row) or maps the song to an
  existing language — in the same action as approving the song.
- A small `/admin/languages` page manages the registry (create, rename,
  approve/retire); builtins (am/ti/om) are undeletable.

## Data model

```prisma
model Language {
  id        String  @id @default(cuid())
  code      String  @unique // "am" | "ti" | "om" | slugified new codes
  name      String  // native name, e.g. ጉራጊኛ
  nameLatin String  // e.g. Gurage
  approved  Boolean @default(false)
  builtin   Boolean @default(false)
  songs     Song[]
}

model Song {
  // language Language @default(AM)  →
  language   Language @relation(fields: [languageId], references: [id])
  languageId String
}
```

The enum is removed. Language names are DB content: rendered as-is in both UI
locales (the static `languages` i18n namespace retires; keys removed from both
catalogs — parity preserved).

### Migration (one, no data loss; --create-only + hand-edit)

1. Create `Language` table; seed three approved builtin rows
   (am/አማርኛ/Amharic, ti/ትግርኛ/Tigrinya, om/Afaan Oromoo with name=nameLatin).
2. Add nullable `Song.languageId`; backfill from the enum column
   (`UPDATE "Song" SET "languageId" = (CASE "language" ...)`).
3. Set NOT NULL, add FK (ON DELETE RESTRICT), drop the enum column, drop the
   enum type.
4. Seed script upserts the three builtins (idempotent).

## Submission flow

- `ContributeForm` language select: approved languages (value = code) +
  `__new__` option revealing a required text input (`newLanguage`) for the
  native name.
- `validate.ts`: language must be an approved code OR `__new__` with a
  non-empty `newLanguage` (new error keys in both catalogs).
- Submission payload stores `language: <code>` or
  `language: "__new__", newLanguage: "<name>"`. No schema change to
  `Submission` (payload is JSON).

## Review flow (inline approval)

On `/admin/submissions/[id]`, when the payload proposes a new language, show a
highlighted decision block:

- proposed native name (editable), editable Latin-name input (default:
  transliteration left to the admin), and a radio/select:
  **"እንደ አዲስ ቋንቋ አጽድቅ"** (approve as new) or **map to existing** (dropdown of
  all languages).
- Approving the submission with "new" creates the Language row
  (`approved: true`, code = slugified Latin name via `uniqueSlug`) and assigns
  it; with "map", assigns the chosen `languageId`.
- Rejecting the submission discards the proposal (no Language row ever
  created).
- `review.ts` publish/merge paths take `languageId` instead of the enum.

## Admin

`/admin/languages`: row list (name, Latin, code, approved toggle, builtin
badge, song count) with inline edit, create form, delete (ConfirmDialog;
blocked for builtins and for languages with songs — error includes count).
Server actions `upsertLanguage` / `deleteLanguage` follow the house pattern;
slugs via the shared `uniqueSlug`; P2002 caught. AdminNav gains ቋንቋዎች.

## Display

- `SongRow` / song pages / admin tables render `song.language.name` (or a
  compact badge from `code`) via the relation — `badges.tsx` adapts.
- Public filters (songs page language filter, if present) list approved
  languages dynamically.
- A cached `getLanguages()` helper (React `cache()`), mirroring
  `getSectionTypes()`.

## Error handling

- Unapproved/unknown code in a submission → validation error (defense beyond
  the UI).
- `deleteLanguage`: builtin → refuse; has songs → refuse with count.
- Review approval with "new" but blank Latin name → inline error, submission
  stays pending.

## Testing

- vitest: validate.ts language rules; any pure helpers.
- Playwright e2e: contribute with a NEW language name → admin review shows the
  proposal → approve as new → song public page shows the new language; second
  path: map-to-existing. /admin/languages CRUD + guards. Cleanup in finally.

## Out of scope

- UI locale expansion (next-intl stays am/en).
- Translating language names (DB content).
- Per-language search/translit behavior changes (searchText pipeline
  unchanged).
- Migrating `Submission.payload` historical values (old payloads carry enum
  codes which match the seeded builtin codes lowercased — the review path
  normalizes case).

## PRECONDITION

The pending dev-DB `prisma migrate reset` must run before this branch's
migration can be applied locally (same gate as the section-type follow-ups).
