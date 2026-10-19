# Task 3 Report — Inline Language Approval at Submission Review

## Commit
`74cab16` — feat: inline language approval at submission review

## Files changed
- `src/lib/review.ts` — Retired `SONG_LANGUAGES`/`SongLanguage`; updated `NewSongPayload.language` to `string` (accepts code or `"__new__"`), added optional `newLanguage`; `buildNewSongData` no longer puts `language` in `song` object (languageId resolved by action); `mergeCorrection` now operates on `languageCode` (lowercase-normalized) instead of `SongLanguage` enum.
- `src/lib/actions/review.ts` — Added `resolveLanguageId()` helper (handles `__new__` → create or map, plain code → lowercase lookup, unknown → error). `approveSubmission` now accepts optional `FormData` and calls `resolveLanguageId`. Song create now passes `languageId`. Correction approve resolves language change if proposed. Exported `CrudResult` type. Imported `uniqueSlug`/`slugify` from `@/lib/review` (removed local duplicate).
- `src/components/admin/LanguageDecisionPanel.tsx` — New client component. Renders when `payload.language === "__new__"`. Shows two radio options (create / map), with create showing native-name input + Latin-name input, and map showing a `<select>` of all languages.
- `src/components/admin/ReviewButtons.tsx` — Added `hasNewLanguage` prop; when true, wraps buttons in a `<form>` and collects `FormData` from sibling `LanguageDecisionPanel` inputs on approve.
- `src/app/admin/submissions/[id]/page.tsx` — Fetches `getLanguages()` in parallel with submission; includes `language: true` in song `include`; renders `LanguageDecisionPanel` above `ReviewButtons` when `p.language === "__new__"`; fixed `submission.song.language` references to use `.language?.code` and `.language?.name`; passes `hasNewLanguage` to `ReviewButtons`.
- `messages/am.json` + `messages/en.json` — Added `admin.languages.*` keys: `proposedTitle`, `approveAsNew`, `mapToExisting`, `nativeNameLabel`, `latinNameLabel`, `latinRequired`, `unknownCode`.
- `src/lib/review.test.ts` — Updated `buildNewSongData` test (language no longer in `d.song`); updated `mergeCorrection` tests to use `languageCode` field; added `__new__` payload test; adjusted "invalid language" test to reflect that mergeCorrection no longer validates codes (action validates).

## Test summary
`npx vitest run` — 77 tests passed, 6 test files, all green.

## TSC remaining failures (Task 4 surface only)
- `scripts/import-scraped.ts:107` — old enum literal passed as `language`
- `src/app/songs/[slug]/page.tsx:102` — `song.language` (enum) → needs `song.language.code` after include
- `src/app/songs/page.tsx:10` — `Language` enum import from enums
- `src/lib/actions/crud.ts:10,50` — `Language` enum import + song create/update using old `language` field

## Concerns / notes
- `resolveLanguageId` catches Prisma P2002 on language create, but the `id` is computed as `lang-${codeSlug}` which could theoretically collide with an existing id. If the project moves to `cuid2`/`uuid` auto-generation, the `id` field should be removed from `prisma.language.create` and left to Prisma default.
- The `LanguageDecisionPanel` form inputs are siblings of the `ReviewButtons` form. The `ReviewButtons` wraps everything in a `<form ref>` so `new FormData(formRef.current)` captures all named inputs in the panel. This works because `LanguageDecisionPanel` is rendered inside the same DOM subtree as `ReviewButtons`'s `<form>`.
- Old correction payloads with `"AM"`/`"TI"`/`"OM"` uppercase codes are normalized via `.toLowerCase()` in `resolveLanguageId` before DB lookup, matching the plan's normalization requirement.

## Fix round 1

Fixed all four review findings:

1. **LanguageDecisionPanel inside form** — Moved the panel rendering from the submission page (sibling of form) into `ReviewButtons` itself, inside the `<form>` element. Added `proposedLanguageName` and `languages` props to `ReviewButtons`; submission page passes them when `isNewLanguage`. FormData now correctly captures `languageAction`, `languageName`, `languageNameLatin`, `languageId`.

2. **Translated server-side errors** — Added `import { getTranslations } from "next-intl/server"` to `review.ts`; `resolveLanguageId` now calls `const t = await getTranslations("admin.languages")` and returns `t("selectRequired")`, `t("unknownCode")`, `t("latinRequired")`, `t("duplicateName")`, `t("choiceRequired")` for all five error paths.

3. **languageId existence validation** — Added `prisma.language.findUnique({ where: { id } })` check in the `map` path; returns `t("unknownCode")` if not found. Empty/missing selection now returns distinct `t("selectRequired")` key ("ቋንቋ ይምረጡ" / "Select a language").

4. **Correction diff display** — Changed `<b>{p.language}</b>` to `<b>{p.newLanguage ?? p.language}</b>` so `__new__` proposals show the human-readable proposed name.

New catalog keys added to both `en.json` and `am.json` (parity maintained): `selectRequired`, `duplicateName`, `choiceRequired`.

**Tests**: 77/77 passed. **tsc**: remaining failures are all in Task-4 surface only (`crud.ts`, `songs/[slug]/page.tsx`, `songs/page.tsx`, `import-scraped.ts`, and pre-existing `review.ts:68` Prisma create issue from HEAD).
