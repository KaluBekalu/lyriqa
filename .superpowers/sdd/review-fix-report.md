# Review Fix Report

## Summary

All 11 findings fixed. Verification: vitest 70/70 pass, tsc --noEmit PASS, npm run build clean.

---

## Finding 1 — categories/page.tsx: i18n clobbered

**What changed:**
- Added `generateMetadata()` using `getTranslations("meta")` → `t("categoriesTitle")` / `t("categoriesDesc")`.
- Added `getTranslations("categoriesPage")` and replaced hardcoded `h1` with `t("heading")`.
- Added new key `subtitleGrouped` to both `messages/am.json` and `messages/en.json` carrying the new grouped-sections subtitle text.
- Replaced hardcoded `{c._count.songs} መዝሙሮች` with `t("songCount", { count: c._count.songs })`.
- Kept grouped-sections layout exactly as-is.

**Files:** `src/app/categories/page.tsx`, `messages/am.json`, `messages/en.json`

---

## Finding 2 — categories/[slug]/page.tsx: t("empty") missing

**What changed:**
- Added `getTranslations("categoryPage")`.
- Replaced hardcoded `"በዚህ ምድብ ገና መዝሙር የለም።"` with `t("empty")`.
- Kept `group.name` kicker (group relation already in the include).

**Files:** `src/app/categories/[slug]/page.tsx`

---

## Finding 3 — Presenter.tsx: hardcoded chrome strings

**What changed:**
- Added `import { useTranslations } from "next-intl"` and `const t = useTranslations("song")`.
- `aria-label="Smaller text"` → `aria-label={t("textSmaller")}`.
- `aria-label="Larger text"` → `aria-label={t("textLarger")}`.
- `✕ ውጣ (Esc)` exit button text → `{t("exit")}`.
- `aria-label={\`Section ${j + 1}\`}` → `aria-label={t("stanza", { n: j + 1 })}`.

**Files:** `src/components/Presenter.tsx`

---

## Finding 4 — UnsavedChangesGuard: Back/Forward popstate bypass

**What changed:**
- Added `pendingBack: boolean` state to distinguish back-nav from link-click.
- On `active` becoming true: `history.pushState(null, "", window.location.href)` to create sentinel entry.
- `popstate` listener: re-pushes the sentinel, sets `pendingBack = true`, opens dialog with `setPendingHref(window.location.href)`.
- On confirm with `pendingBack`: calls `history.go(-2)` to skip both the original sentinel and the re-pushed sentinel, landing on the real previous page.
- On confirm without `pendingBack`: `router.push(href)` as before.
- Cleanup on `active` false / unmount: removes listener and calls `history.go(-1)` to remove the sentinel.

**Caveat:** App Router's own `popstate` listener (for client-side navigation) also fires. The re-push of the sentinel before opening the dialog ensures the router's handler sees only a same-URL navigation and does not trigger a route change. Confirmed clean in a static build; JSDOM does not exercise the full navigation stack — manual verification recommended for the back-nav confirm flow.

**Files:** `src/components/UnsavedChangesGuard.tsx`

---

## Finding 5 — LyricsEditor.tsx: (0x) treated as repeat marker

**What changed (`bodyToSections`, ~line 37):**
- Added guard: only treat a last-line repeat match as a repeat marker when `candidate >= 1`.
- When `candidate === 0` (or NaN), the line is left untouched and `repeat` stays 1.
- Added two vitest cases in `LyricsEditor.test.ts`:
  - `"ሀ (0x)"` → `text === "ሀ (0x)"`, `repeat === 1`.
  - `"ሀ (10x)"` → `text === "ሀ"`, `repeat === 10`.

**Files:** `src/components/LyricsEditor.tsx`, `src/components/LyricsEditor.test.ts`

---

## Finding 6 — crud.ts: slug races and growing slugs

**What changed:**
- Added `uniqueSlug(base, exists)` to `src/lib/review.ts`: iterates `-2, -3, …` from the base, avoids the `-2-2-2` growth of naive re-append.
- Updated `src/lib/actions/crud.ts` to `import { slugify, uniqueSlug }`.
- Replaced all four `while (await findUnique) slug = slug + "-2"` loops with `uniqueSlug(base, ...)` calls.
- Wrapped all four `create` calls to catch `err.code === "P2002"` and return a `CrudResult` error instead of throwing.

**Files:** `src/lib/review.ts`, `src/lib/actions/crud.ts`

---

## Finding 7 — empty-sections crash

**What changed:**
- `src/app/songs/[slug]/present/page.tsx`: after parsing, `if (sections.length === 0) redirect(\`/songs/${slug}\`)`.
- `src/components/Presenter.tsx`: `if (stanzas.length === 0) return null` before accessing `stanzas[i]`.

**Files:** `src/app/songs/[slug]/present/page.tsx`, `src/components/Presenter.tsx`

---

## Finding 8 — songs/[slug]/page.tsx: serialize fetches

**What changed:**
- Hoisted `getSectionTypes()` out of JSX.
- Combined `submitterName` query, `otherAlbums` query, and `getSectionTypes()` into a single `Promise.all`.
- `submitterRow` is the nullable promise result (null when `song.sourceUrl` is set).
- Replaced `await getSectionTypes()` inline in JSX with the pre-fetched `sectionTypes`.

**Files:** `src/app/songs/[slug]/page.tsx`

---

## Finding 9 — LyricsEditor.tsx: verseNumbers duplicates numberVerses

**What changed:**
- Added `numberVerses` to imports from `@/lib/lyrics`.
- Replaced the `useMemo` body with minimal Section objects (`{ type, ordinal, lines: [] }`), a call to `numberVerses`, and a Map built from the result — single algorithm, single source of truth.

**Files:** `src/components/LyricsEditor.tsx`

---

## Finding 10 — Date formatter inconsistency

**What changed:**
- Added `formatAdminDate(date: Date): string` to `src/lib/format.ts` using `en-GB` locale with `day: "numeric", month: "short"` (matching the admin/page.tsx convention).
- Replaced `const fmt = new Intl.DateTimeFormat("en-CA")` and `fmt.format(...)` in both admin category pages with `import { formatAdminDate }` and `formatAdminDate(...)`.

**Files:** `src/lib/format.ts`, `src/app/admin/categories/page.tsx`, `src/app/admin/categories/[groupId]/page.tsx`

---

## Finding 11 — lyrics.ts: BUILTIN_ALIASES shadowing

**What changed (`parseLyrics`, line ~103):**
- Replaced chorus-presence ternary with `const all = [...types, ...BUILTIN_ALIASES.filter((b) => !types.some((t) => t.slug === b.slug))]`.
- Caller types now come first; builtins only fill in slugs not already covered.
- Added two vitest cases in `src/lib/lyrics.test.ts`:
  - Custom verse alias (no chorus in types) still resolves `[verse]` → type "verse".
  - `[chorus]` resolves via the appended builtin when caller types has no chorus.

**Files:** `src/lib/lyrics.ts`, `src/lib/lyrics.test.ts`

---

## Verification

```
npx vitest run   → 70 passed (6 test files)
npx tsc --noEmit → PASS (no output)
npm run build    → clean (all routes compiled, 0 errors)
```

## e2e/flow.spec.ts changes

None required. The spec does not assert on any string values changed by these fixes (aria-labels, subtitle, empty-state text).
