# Mobile Groundwork: Shared Core Package + Artist Type Filter — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extract the lyrics parser, transliteration, section-type display logic and API response types into a zero-dependency `@lyriqa/core` package that both the Next.js web app and the upcoming Expo app consume, and add the one API filter the app needs (`GET /artists?type=`), with the web app's behaviour and deploy provably unchanged.

**Architecture:** `packages/core` becomes the single root npm workspace (the mobile app is deliberately *not* a workspace — it gets its own lockfile later). Web files in `src/lib/` turn into one-line re-exports; `src/lib/sections.ts` becomes a thin web adapter over a platform-neutral `sectionDisplay` in core. Next consumes the package's raw TypeScript via `transpilePackages`.

**Tech Stack:** TypeScript 5, npm workspaces, Vitest 4, Next.js 16, Prisma 7.

**Spec:** `docs/superpowers/specs/2026-10-24-mobile-app-design.md` (sections "Where the code lives", "What moves into core", "API contract", phase 1)

## Plain-language overview

Before the phone app can exist, the bits of code it must share with the
website — how a lyrics body is split into verses and choruses, how Ge'ez is
transliterated for search, how a section gets its label and styling — have to
live somewhere both can import. This plan moves them into a small package
inside the same repo, leaves the website importing them exactly as before, and
adds one tiny API option so the app can list singers and choirs separately.
The website must look and behave identically afterwards; its existing 187
tests, a build, and a preview deploy are the proof.

## Global Constraints

- `packages/core/package.json` has **no** `dependencies` (dev deps allowed). A test imports the built package under plain Node and must pass.
- Core code never imports `react`, `next`, `@/…`, or anything from `src/`.
- Web app rendered output must be byte-identical; no visual or behavioural change.
- Hard gate before merge: `npm run typecheck`, `npm test`, `npm run build` green locally and in CI, **and** a Vercel preview deploy of the branch succeeds (`npx vercel deploy` from the branch; the project does not auto-deploy).
- `mobile/` is **not** added to root `workspaces` in this plan or any later one.
- No new runtime dependencies for the web app.

## Review Focus

1. A lyrics body with Windows line endings (`\r\n`) and a `[chorus x2]` header must parse identically through the re-export as it did before — the move must not alter module-level regex state. (Pinned in Task 1 by running the moved test files unchanged.)
2. `sectionDisplay` for a `custom` section with no label and `repeat: 3` must yield label `"×3"` and no styling flags — the neutral version must reproduce the old string exactly. (Task 2 test.)
3. `GET /artists?type=choir` (lowercase) must be rejected with 400, not silently treated as "all"; `type=` with an empty value likewise. (Task 4 tests.)
4. The Next build must not bundle `packages/core` tests or try to type-check them twice; `tsc` at root currently includes `**/*.ts`, so core tests are type-checked at root — they must compile under the root `tsconfig` (no Node-only globals without `@types/node`, which is present). (Task 1 typecheck step.)
5. `npm ci` on Vercel with a `workspaces` field must produce the same `src/generated` Prisma output path; `prisma generate` runs from root and is unaffected, but verify the preview deploy actually serves `/api/v1/health` and a song page. (Task 5.)

---

### Task 1: Create `@lyriqa/core` and move `lyrics.ts` + `translit.ts`

**Files:**
- Create: `packages/core/package.json`, `packages/core/tsconfig.json`, `packages/core/src/index.ts`, `packages/core/src/lyrics.ts`, `packages/core/src/translit.ts`, `packages/core/src/lyrics.test.ts`, `packages/core/src/translit.test.ts`, `packages/core/src/zero-deps.test.ts`
- Modify: `package.json` (root: add `"workspaces": ["packages/core"]`), `vitest.config.ts` (include core tests), `next.config.ts` (`transpilePackages: ["@lyriqa/core"]`), `src/lib/lyrics.ts`, `src/lib/translit.ts` (become re-exports)
- Delete: `src/lib/lyrics.test.ts`, `src/lib/translit.test.ts` (moved)

**Interfaces:**
- Produces: package `@lyriqa/core` with `"name": "@lyriqa/core"`, `"private": true`, `"type": "module"`, `"main": "./src/index.ts"`, `"types": "./src/index.ts"`, `"exports": { ".": "./src/index.ts" }`, no `dependencies`. `src/index.ts` re-exports everything from `./lyrics` and `./translit`: `parseLyrics`, `numberVerses`, `stripSectionHeaders`, `chunkSections`, `type Section`, `type SectionTypeInfo`, `translit`, `normalizeForSearch`, `skeleton`, `buildSearchText`.
- Web: `src/lib/lyrics.ts` is exactly `export { parseLyrics, numberVerses, stripSectionHeaders, chunkSections, type Section, type SectionTypeInfo } from "@lyriqa/core";` and `src/lib/translit.ts` is the equivalent for its four exports.

- [ ] **Step 1: Write the zero-deps test** at `packages/core/src/zero-deps.test.ts`:

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
describe("@lyriqa/core", () => {
  it("declares no runtime dependencies", () => {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
    expect(pkg.dependencies ?? {}).toEqual({});
  });
  it("source never imports react, next, or web aliases", () => {
    for (const f of ["lyrics.ts", "translit.ts", "index.ts"]) {
      const src = readFileSync(new URL(`./${f}`, import.meta.url), "utf8");
      expect(src).not.toMatch(/from\s+["'](react|next|@\/)/);
    }
  });
});
```

- [ ] **Step 2: Run it to verify it fails** — `npx vitest run packages/core` → fails: no such files / not in `include`.

- [ ] **Step 3: Create the package.** `packages/core/package.json` as specified in Interfaces; `packages/core/tsconfig.json` extending nothing: `{ "compilerOptions": { "target": "ES2022", "module": "esnext", "moduleResolution": "bundler", "strict": true, "noEmit": true, "isolatedModules": true, "types": ["node"] }, "include": ["src"] }`. `git mv src/lib/lyrics.ts packages/core/src/lyrics.ts`, same for `translit.ts` and both test files. Fix the two test files' relative imports if needed (they already use `./lyrics` / `./translit`). Write `src/index.ts`.

- [ ] **Step 4: Wire the root.** Root `package.json`: add `"workspaces": ["packages/core"]`. `vitest.config.ts`: `include: ["src/**/*.test.ts", "packages/core/src/**/*.test.ts"]`. `next.config.ts`: add `transpilePackages: ["@lyriqa/core"]` to `nextConfig`. Recreate `src/lib/lyrics.ts` and `src/lib/translit.ts` as the re-exports in Interfaces. Run `npm install` (updates `package-lock.json` with the workspace link).

- [ ] **Step 5: Verify** — `npm test` → all previous tests pass plus the new file (expect 190 tests, 1 skipped); `npm run typecheck` → clean; `npm run build` → succeeds. `grep -rn "from \"./lyrics\"\|from \"./translit\"" src` → no hits outside re-exports.

- [ ] **Step 6: Commit** — `git add -A && git commit -m "refactor: extract lyrics parser and translit into @lyriqa/core workspace"`

---

### Task 2: Platform-neutral `sectionDisplay` in core; web adapter

**Files:**
- Create: `packages/core/src/section-types.ts`, `packages/core/src/section-types.test.ts`, `src/lib/sections.test.ts`
- Modify: `packages/core/src/index.ts` (export), `src/lib/sections.ts` (adapter), `packages/core/src/zero-deps.test.ts` (add `section-types.ts` to the scanned list)

**Interfaces:**
- Produces (core): 
  - `export type SectionTypeRow = { slug; name; nameLatin; labelShown; highlight; italic; bold; underline; color: string | null; indent: number; builtin: boolean }` (moved verbatim)
  - `export const STATIC_SECTION_TYPES: SectionTypeRow[]` (moved verbatim)
  - `export const COLOR_TOKENS = ["accent", "gold", "ink", "muted"] as const; export type ColorToken = (typeof COLOR_TOKENS)[number];`
  - `export type SectionDisplay = { label: string; highlight: boolean; chorus: boolean; italic: boolean; bold: boolean; underline: boolean; indent: number; color: ColorToken | null }`
  - `export function sectionDisplay(s: Section, byType: Map<string, SectionTypeRow>): SectionDisplay` — same label algorithm as today's `src/lib/sections.ts:53-69`; `chorus` is `s.type === "chorus"`; `indent` is `t?.indent ?? 0`; `color` is `t?.color` narrowed to `ColorToken`, else `null`.
  - `export function byTypeMap(types: SectionTypeRow[]): Map<string, SectionTypeRow>`
- Produces (web `src/lib/sections.ts`): re-exports `SectionTypeRow`, `STATIC_SECTION_TYPES`, `COLOR_TOKENS` from core; keeps `getSectionTypes = cache(async () => STATIC_SECTION_TYPES)`; exports `sectionDisplay(s, byType): { label: string; classes: string; style?: { paddingLeft: string }; labelStyle?: { color: string } }` with the **same signature and output as today**, implemented by calling core's `sectionDisplay` and mapping: classes `["stanza", highlight && "highlight", chorus && "chorus", italic && "italic", bold && "font-bold", underline && "underline"]` joined; `style = indent > 0 ? { paddingLeft: \`${indent * 1.4}rem\` } : undefined`; `labelStyle = color ? { color: \`var(--${color})\` } : undefined`. All six web call sites (`src/components/LyricsBody.tsx`, `Presenter.tsx`, `src/app/songs/[slug]/page.tsx`, `…/present/page.tsx`, `src/app/admin/submissions/[id]/page.tsx`, `src/app/contribute/page.tsx`) stay untouched.

- [ ] **Step 1: Write core tests** `packages/core/src/section-types.test.ts`:

```ts
const byType = byTypeMap(STATIC_SECTION_TYPES);
it("chorus: highlighted, italic, accent label", () =>
  expect(sectionDisplay({ type: "chorus", lines: [] }, byType)).toEqual({
    label: "አዝማች · Chorus", highlight: true, chorus: true, italic: true, bold: false, underline: false, indent: 0, color: "accent" }));
it("verse without ordinal has no label", () =>
  expect(sectionDisplay({ type: "verse", lines: [] }, byType).label).toBe(""));
it("verse 2 shows bilingual ordinal label", () =>
  expect(sectionDisplay({ type: "verse", ordinal: 2, lines: [] }, byType).label).toBe("ቁጥር 2 · Verse 2"));
it("repeat suffix appends ×N", () =>
  expect(sectionDisplay({ type: "bridge", repeat: 2, lines: [] }, byType).label).toBe("ድልድይ · Bridge ×2"));
it("custom with label", () =>
  expect(sectionDisplay({ type: "custom", label: "ላቤል", lines: [] }, byType).label).toBe("ላቤል"));
it("custom without label but repeat 3 yields bare ×3 and no flags", () =>
  expect(sectionDisplay({ type: "custom", repeat: 3, lines: [] }, byType)).toEqual({
    label: "×3", highlight: false, chorus: false, italic: false, bold: false, underline: false, indent: 0, color: null }));
```

- [ ] **Step 2: Write the web adapter test** `src/lib/sections.test.ts` asserting today's exact strings:

```ts
it("maps chorus to legacy classes and var() color", () =>
  expect(sectionDisplay({ type: "chorus", lines: [] }, byType)).toEqual({
    label: "አዝማች · Chorus", classes: "stanza highlight chorus italic", style: undefined, labelStyle: { color: "var(--accent)" } }));
it("indent becomes rem padding", () => {
  const types = [{ ...STATIC_SECTION_TYPES[0], slug: "x", indent: 2 }];
  expect(sectionDisplay({ type: "x", lines: [] }, new Map(types.map((t) => [t.slug, t]))).style).toEqual({ paddingLeft: "2.8rem" });
});
it("plain verse has only the stanza class", () =>
  expect(sectionDisplay({ type: "verse", lines: [] }, byType).classes).toBe("stanza"));
```

- [ ] **Step 3: Run both** — `npx vitest run section` → core file fails (module missing); web file fails (`byTypeMap` missing / shape unchanged yet).

- [ ] **Step 4: Implement** `packages/core/src/section-types.ts` per Interfaces, export from `index.ts`; rewrite `src/lib/sections.ts` as the adapter per Interfaces (keep the `cache` import and `getSectionTypes`). Add `"section-types.ts"` to the zero-deps scan list.

- [ ] **Step 5: Verify** — `npm test` → all green; `npm run typecheck` → clean; `npm run build` → ok. Visual sanity: `npm run dev`, open a song with a chorus, confirm chorus box/label unchanged.

- [ ] **Step 6: Commit** — `git commit -am "refactor: platform-neutral sectionDisplay in @lyriqa/core; web adapter keeps classes"`

---

### Task 3: API response types in core

**Files:**
- Create: `packages/core/src/api-types.ts`, `src/lib/api/dto-types.test.ts`
- Modify: `packages/core/src/index.ts`, `src/lib/api/dto.ts` (type annotations only), `packages/core/src/zero-deps.test.ts` (scan list)

**Interfaces:**
- Produces (core `api-types.ts`), exact shapes mirroring `src/lib/api/dto.ts` mappers and `catalog.ts` returns:
  ```ts
  export type ArtistType = "SINGER" | "CHOIR";
  export type ArtistRef = { slug: string; name: string; nameLatin: string };
  export type AlbumRef = { slug: string; title: string };
  export type LanguageRef = { code: string; name: string };
  export type SongSummary = { slug; title; titleLatin: string | null; lyricsVisible: boolean; trackNo: number | null; artist: ArtistRef; album: AlbumRef | null; language: LanguageRef };
  export type SongCategory = { slug; name; nameLatin; group: string };
  export type SongDetail = SongSummary & { body?: string; durationSec: number | null; youtubeUrl: string | null; sourceUrl: string | null; categories: SongCategory[]; createdAt: string; updatedAt: string };
  export type ArtistSummary = ArtistRef & { type: ArtistType; imageUrl: string | null };
  export type AlbumSummary = { slug; title; titleLatin: string | null; year: number | null; coverUrl: string | null; artist: ArtistRef };
  export type ArtistAlbum = Omit<AlbumSummary, "artist">;
  export type ArtistDetail = ArtistSummary & { bio: string | null; albums: ArtistAlbum[]; songs: SongSummary[] };
  export type AlbumDetail = AlbumSummary & { songs: SongSummary[] };
  export type Category = { slug; name; nameLatin };
  export type CategoryGroup = Category & { singleChoice: boolean; categories: Category[] };
  export type Language = LanguageRef & { nameLatin: string };
  export type SearchResult = { songs: SongSummary[]; artists: ArtistSummary[]; albums: AlbumSummary[] };
  export type ApiOk<T> = { data: T; meta?: { nextCursor?: string | null; requestId?: string } };
  export type ApiFail = { error: { code: string; message: string }; meta?: { requestId?: string } };
  ```
  (`slug; title;` shorthand above means `string`.)
- Web `dto.ts`: `songSummaryDto` return annotated `: SongSummary`, `songDetailDto` `: SongDetail` (imported from `@lyriqa/core`); existing `export type SongSummary = ReturnType<…>` replaced by `export type { SongSummary } from "@lyriqa/core"`.

- [ ] **Step 1: Write the type-level test** `src/lib/api/dto-types.test.ts` using `expectTypeOf` from vitest: `expectTypeOf(songDetailDto).returns.toEqualTypeOf<SongDetail>()`, `expectTypeOf(getArtist).resolves.toEqualTypeOf<ArtistDetail | null>()`, `expectTypeOf(getAlbum).resolves.toEqualTypeOf<AlbumDetail | null>()`, `expectTypeOf(searchCatalog).resolves.toEqualTypeOf<SearchResult>()`, `expectTypeOf(listCategoryGroups).resolves.toEqualTypeOf<CategoryGroup[]>()`, `expectTypeOf(listLanguages).resolves.toEqualTypeOf<Language[]>()`. Importing `catalog.ts` pulls in `apiPrisma`; mock `@/lib/api/db` with `vi.mock` the same way `src/app/api/v1/*/route.test.ts` files do.

- [ ] **Step 2: Run** `npx vitest run dto-types` → fails on missing module `@lyriqa/core` exports.

- [ ] **Step 3: Implement** `api-types.ts`, export from index, annotate `dto.ts`. If a `toEqualTypeOf` fails because Prisma infers e.g. `imageUrl: string | null` vs a mismatch, fix the **type in core** to match the real DTO — the API is the source of truth; never change the API's output here.

- [ ] **Step 4: Verify** — `npm test`, `npm run typecheck` green.

- [ ] **Step 5: Commit** — `git commit -am "feat(core): shared API response types; dto mappers typed against them"`

---

### Task 4: `GET /api/v1/artists?type=SINGER|CHOIR`

**Files:**
- Modify: `src/lib/api/params.ts` (add `artistTypeFilter`), `src/lib/api/catalog.ts:102-111` (`listArtists`), `src/app/api/v1/artists/route.ts`, `src/app/api/v1/artists/route.test.ts`, `docs/api/openapi.yaml` (artists parameters)
- Test: `src/lib/api/params.test.ts` (add cases), `src/app/api/v1/artists/route.test.ts`

**Interfaces:**
- `export function artistTypeFilter(sp: URLSearchParams): ArtistType | undefined` in `params.ts` — returns `undefined` when absent; throws `invalidRequest()` for any value not exactly `"SINGER"` or `"CHOIR"` (case-sensitive, empty string invalid). `ArtistType` imported from `@lyriqa/core`.
- `listArtists(p: PageParams & { type?: ArtistType })` adds `...(p.type ? { type: p.type } : {})` to `where`.

- [ ] **Step 1: Tests.** In `params.test.ts`: `artistTypeFilter(new URLSearchParams("type=CHOIR"))` → `"CHOIR"`; absent → `undefined`; `type=choir`, `type=`, `type=BAND` → throws (match existing `invalidRequest` assertion style in that file). In `artists/route.test.ts`: "passes type filter to listArtists" — mock `listArtists`, call `GET(apiReq("/artists?type=CHOIR"))`, expect mock called with `expect.objectContaining({ type: "CHOIR" })`; "rejects an invalid type" → status 400 with `error.code` matching the existing invalid-request code used in "rejects an invalid limit".

- [ ] **Step 2: Run** `npx vitest run params artists` → new cases fail.

- [ ] **Step 3: Implement** the three code changes; in `openapi.yaml` add `- { name: type, in: query, schema: { type: string, enum: [SINGER, CHOIR] } }` under the artists list parameters.

- [ ] **Step 4: Verify** — `npm test` green; `npm run typecheck`.

- [ ] **Step 5: Commit** — `git commit -am "feat(api): filter GET /artists by type"`

---

### Task 5: CI and deploy gate

**Files:**
- Modify: `.github/workflows/ci.yml` (no job changes expected — verify `npm ci` + `npm test` already cover core; add a step `- run: npm test --workspace=packages/core` only if the root run does not pick the core tests up), `README.md` ("Stack" or a new "Repository layout" paragraph mentioning `packages/core`), `CONTRIBUTING.md` if it lists where tests live.

- [ ] **Step 1: Local full gate** — `rm -rf node_modules && npm ci && npx prisma generate && npm run typecheck && npm test && npm run build` → all succeed from a clean install (this is what CI and Vercel do).

- [ ] **Step 2: Vercel preview** — `npx vercel deploy` from the branch (project `lyriqa`, token from local Vercel login). Expected: build succeeds; `curl -s https://<preview-url>/api/v1/health` → `{"data":{"ok":true}}`-shaped 200; open one song page in the preview and confirm the chorus styling renders.

- [ ] **Step 3: Docs** — README gains two lines under Stack: `packages/core` holds the lyrics parser, transliteration, section display and API types shared with the mobile app (`mobile/`, separate package).

- [ ] **Step 4: Commit and open PR** — `git commit -am "docs: repository layout with packages/core"`; push `feat/mobile-app`; `gh pr create --title "feat: shared @lyriqa/core package + artists type filter (mobile groundwork)" --body` summarising the five tasks and linking the spec. CI must be green before the mobile-app plan starts.
