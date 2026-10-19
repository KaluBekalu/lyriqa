# Dynamic Song Languages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the `Language` enum with an admin-approved `Language` registry; contributors propose new languages; approval happens inline at submission review.

**Architecture:** Schema + generated client move first WITHOUT touching the dev DB (the pending `migrate reset` gates all DB applies). The migration SQL is hand-written. All code compiles against the regenerated client; e2e runs in the final gated task.

**Tech Stack:** Next.js 16, Prisma 7/Postgres, next-intl, vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-10-19-dynamic-languages-design.md`

## Global Constraints

- NO prisma command that touches the dev DB (`migrate dev`, `migrate reset`, `db push`, seed runs) until Task 5 — the dev-DB ledger is mismatched pending the user-gated reset. `prisma generate` is fine (schema-only).
- Language names are DB content — rendered as-is in both locales; the static `languages`/`tagAM`-style i18n keys retire (remove from BOTH catalogs; parity test must stay green).
- New chrome strings go through next-intl with am/en parity.
- Server actions: house pattern (`requireAdmin`, `CrudResult`, `revalidatePath("/", "layout")`); slugs via the shared `uniqueSlug`; catch P2002.
- Builtin languages (am/ti/om): undeletable; codes immutable.
- Old submission payloads carry `"AM"|"TI"|"OM"` — review path normalizes `payload.language.toLowerCase()` before lookup.
- Every task ends with `npx tsc --noEmit` PASS and `npx vitest run` green; `npm run build` in Tasks 2–4.

---

### Task 1: Schema, client, hand-written migration, seeds, helper

**Files:**
- Modify: `prisma/schema.prisma` (drop enum, add model, Song FK)
- Create: `prisma/migrations/20261019000000_dynamic_languages/migration.sql` (hand-written — do NOT run `migrate dev`)
- Modify: `prisma/seed-data.ts` (+`LANGUAGES` export), `prisma/seed.ts` (upsert loop before artists; `language: s.language` in song create becomes a `languageId` lookup via a code→id map; seed songs carry `"AM"`-style codes — map `.toLowerCase()`)
- Create: `src/lib/languages.ts`

**Interfaces produced:**
- `prisma.language`; `Song.languageId: string`, `Song.language: Language` relation (enum + `SongLanguage` semantics retire in Task 2/3 code).
- `getLanguages(): Promise<Language[]>` (React `cache`, orderBy nameLatin) and `getApprovedLanguages()` filtered variant, in `src/lib/languages.ts`.
- `LANGUAGES` seed export: `[{ code: "am", name: "አማርኛ", nameLatin: "Amharic", approved: true, builtin: true }, { code: "ti", name: "ትግርኛ", nameLatin: "Tigrinya", approved: true, builtin: true }, { code: "om", name: "Afaan Oromoo", nameLatin: "Afaan Oromoo", approved: true, builtin: true }]`

- [ ] **Step 1: Schema** — remove `enum Language`; add the model from the spec verbatim; on `Song` replace `language Language @default(AM)` with `language Language @relation(fields: [languageId], references: [id])` + `languageId String`.
- [ ] **Step 2: Migration SQL** (hand-written, exactly):

```sql
-- CreateTable
CREATE TABLE "Language" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameLatin" TEXT NOT NULL,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "builtin" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "Language_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Language_code_key" ON "Language"("code");

-- Seed builtins (approved) and backfill songs from the enum column
INSERT INTO "Language" ("id", "code", "name", "nameLatin", "approved", "builtin") VALUES
  ('seed-lang-am', 'am', 'አማርኛ', 'Amharic', true, true),
  ('seed-lang-ti', 'ti', 'ትግርኛ', 'Tigrinya', true, true),
  ('seed-lang-om', 'om', 'Afaan Oromoo', 'Afaan Oromoo', true, true);

ALTER TABLE "Song" ADD COLUMN "languageId" TEXT;
UPDATE "Song" SET "languageId" = CASE "language"
  WHEN 'AM' THEN 'seed-lang-am'
  WHEN 'TI' THEN 'seed-lang-ti'
  WHEN 'OM' THEN 'seed-lang-om'
  ELSE 'seed-lang-am' END;
ALTER TABLE "Song" ALTER COLUMN "languageId" SET NOT NULL;
ALTER TABLE "Song" ADD CONSTRAINT "Song_languageId_fkey"
  FOREIGN KEY ("languageId") REFERENCES "Language"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Song" DROP COLUMN "language";
DROP TYPE "Language";
```

- [ ] **Step 3: Seeds + helper** per Interfaces (seed upsert `update: {}` so admin edits win; song creates map code→id).
- [ ] **Step 4:** `npx prisma generate` → `npx tsc --noEmit` will FAIL in every enum consumer (submit/review/crud/validate/forms/pages) — that is Tasks 2–4's surface. List the failing files in the report; fix none. `npx vitest run` — tests that import those modules may fail; report counts.
- [ ] **Step 5:** Commit `"feat: Language registry schema, migration and seeds (DB apply gated)"`.

---

### Task 2: Validation, submit payload, ContributeForm

**Files:**
- Modify: `src/lib/validate.ts`, `src/lib/actions/submit.ts`, `src/components/ContributeForm.tsx`, `src/app/contribute/page.tsx`, `messages/am.json`, `messages/en.json`, test file(s) for validate

**Interfaces:**
- `validateSubmission` fields: `language: string` (code or `"__new__"`), `newLanguage?: string`. Rules: `language` must be in the provided approved-code list OR `"__new__"` with non-empty trimmed `newLanguage` (≤40 chars). New signature: `validateSubmission(f, approvedCodes: string[])`. New error keys `errors.languageRequired` (reuse) and `errors.newLanguageRequired` (add to both catalogs).
- Submission payload: `language: "<code>"` or `language: "__new__", newLanguage: "<native name>"`.
- `ContributeForm` gains `languages: { code: string; name: string }[]` prop (approved only) from `getApprovedLanguages()` in the page; select options = languages + `<option value="__new__">ሌላ ቋንቋ… · Other</option>` (new catalog key `contribute.newLanguageOption`); choosing `__new__` reveals a required text input `name="newLanguage"` (key `contribute.newLanguageLabel` + placeholder key). The old `tLang("AM")` options go away.
- `submit.ts`: reads both fields, passes approved codes (from `getApprovedLanguages()`) to the validator, stores them in the payload verbatim. The old enum `as Language` casts removed.

- [ ] Steps: failing vitest for the new validate rules → implement → UI + catalogs → `npx vitest run` green (parity incl.), `npx tsc --noEmit`: remaining failures ONLY in Task 3/4 surface (review.ts, crud.ts, display pages) — list them. Commit `"feat: contribute flow proposes languages"`.

---

### Task 3: Review flow — inline approve-or-map

**Files:**
- Modify: `src/lib/review.ts` (payload merge + publish take `languageId`; drop `SONG_LANGUAGES`/`SongLanguage`), `src/lib/actions/review.ts` (the approve action gains language resolution), `src/app/admin/submissions/[id]/page.tsx` + its client component(s) (decision block), catalogs (admin keys)

**Interfaces:**
- Approve action contract: when `payload.language === "__new__"`, the form must supply either `languageAction: "create"` with `languageNameLatin` (non-empty; native name comes from payload, editable override field `languageName` optional) or `languageAction: "map"` with `languageId`. Create path: `prisma.language.create({ code: uniqueSlug(slugify(nameLatin), exists), name, nameLatin, approved: true })` (catch P2002). When payload carries a plain code: `payload.language.toLowerCase()` → lookup; unknown code → CrudResult error (never silently default).
- Decision block UI on the submission page when `__new__`: highlighted panel (accent border, house style) showing proposed native name (editable input), Latin name input, and a select: "እንደ አዲስ ቋንቋ አጽድቅ · Approve as new" / existing languages (map). All labels via new `admin.languages.*` keys (both catalogs).
- Rejection path unchanged (proposal dies with the submission).

- [ ] Steps: implement review.ts/action logic with exact lookups above → UI block → catalogs → vitest green (extend review.test.ts if it covers mergeCorrection language handling — check and update) → tsc failures ONLY Task-4 surface. Commit `"feat: inline language approval at submission review"`.

---

### Task 4: Display sweep + /admin/languages

**Files:**
- Modify: `src/components/SongRow.tsx`, `src/components/badges.tsx` (if language badges live there), `src/app/songs/page.tsx` (filter), `src/app/songs/[slug]/page.tsx`, `src/components/admin/SongForm.tsx` + `src/app/admin/songs/[id]/page.tsx` (select from all approved languages, value=languageId), `src/lib/actions/crud.ts` (upsertSong languageId), every remaining `Language`-enum import (grep `from "@/generated/prisma/enums"` and `SongLanguage`)
- Create: `src/app/admin/languages/page.tsx`, `src/components/admin/LanguageManager.tsx`; crud actions `upsertLanguage`/`deleteLanguage`; AdminNav link (key `admin.nav.languages` or match existing nav key style)

**Interfaces:**
- Song queries include `language: { select: { code: true, name: true } }` where rendered; `SongRow.song.language` becomes `{ code, name } | undefined`; badge shows `name` (native), retiring `tagAM/tagTI/tagOM` keys (remove from both catalogs).
- Songs-page filter param stays `?lang=<code>`; the filter list renders approved languages dynamically; Prisma where becomes `language: { code: lang }`.
- `upsertLanguage(formData)`: id?, name, nameLatin, approved checkbox; create → code = `uniqueSlug(slugify(nameLatin), exists)`; builtin rows: name/nameLatin editable, approved locked true, code immutable. `deleteLanguage(id)`: refuse builtin; refuse when `_count.songs > 0` (error includes count).
- `/admin/languages`: LanguageManager mirrors GroupDetail's row-edit pattern (display row: name, Latin, code chip, approved toggle state, builtin badge, song count; አርትዕ inline edit; ሰርዝ ConfirmDialog; create form on top). All chrome via new `admin.languages.*` keys.

- [ ] Steps: sweep enum consumers → admin page/actions → catalogs → `npx tsc --noEmit` PASS COMPLETELY (zero enum references: `grep -rn "SongLanguage\|enums\"" src` clean) → `npx vitest run` fully green → `npm run build` clean. Commit `"feat: dynamic language display, filters and admin registry"`.

---

### Task 5 (GATED — requires user-approved `prisma migrate reset`): apply + e2e

- [ ] `npx prisma migrate reset --force` (controller runs this, not an agent, after explicit user go) → `npx prisma migrate status` clean → seed check (3 languages, trgm indexes present).
- [ ] Append e2e to `e2e/flow.spec.ts`: contribute a song choosing "ሌላ ቋንቋ…" with name `ጉራጊኛ ${STAMP}` → admin review shows the decision block → approve as new (Latin `Gurage ${STAMP}`) → song page shows the language badge; then `/admin/languages`: the new row exists → rename it → delete it blocked (has song) → delete the song (admin) → delete the language OK. try/finally cleanup; STAMP-scoped.
- [ ] Full suite green; commit `"test: e2e for dynamic language proposal and approval"`.

---

## Self-Review Notes

- Spec coverage: registry+migration (T1), propose (T2), inline approve-or-map (T3), display+admin (T4), e2e (T5). Payload-code normalization in T3. i18n parity maintained at every catalog touch.
- The enum drop is total by end of T4 (grep gate) — no half-enum states ship.
- All DB-touching work isolated to T5 behind the user gate.
