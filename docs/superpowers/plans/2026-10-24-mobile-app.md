# Lyriqa Mobile App (Expo) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a read-only iOS/Android app in `mobile/` that finds a mezmur fast (search in Ge'ez or Latin), renders its lyrics beautifully with the website's section semantics and Ethiopic fonts, browses singers/choirs/albums/categories, remembers favorites and recents on the device, and opens from `lyriqa.tibeblabs.com` links.

**Architecture:** Expo + Expo Router app that is its own npm project (own lockfile, not a root workspace) depending on `@lyriqa/core` via `file:../packages/core`. Thin typed API client over `/api/v1` → TanStack Query with a bounded persisted cache → screens. Device state (settings, favorites, recents) in Zustand stores persisted to AsyncStorage. Styling is `StyleSheet` over a theme-tokens file that mirrors the web's CSS variables.

**Tech Stack:** Expo SDK (latest stable at `create-expo-app` time, pinned), React Native, TypeScript, Expo Router, `@tanstack/react-query` + `@tanstack/query-async-storage-persister`, `zustand`, `@react-native-async-storage/async-storage`, `expo-font`, `@expo-google-fonts/noto-sans-ethiopic`, `expo-keep-awake`, `expo-linking`, `expo-localization`, `i18next` + `react-i18next` + `i18next-icu`, `jest-expo` + `@testing-library/react-native`, EAS Build/Submit/Update.

**Spec:** `docs/superpowers/specs/2026-10-24-mobile-app-design.md`
**Prerequisite:** `docs/superpowers/plans/2026-10-24-mobile-shared-core.md` merged (provides `@lyriqa/core` and `GET /artists?type=`).

## Plain-language overview

This builds the phone app in six steps that each leave something working:

1. **Skeleton** — an app that launches with the Lyriqa look, the Ethiopic fonts, four tabs, Amharic/English strings, and a tested connection to the API. Nothing to read yet, but every foundation is in place.
2. **Find** — the Search tab works: type a few letters, see songs, singers and albums; recently opened songs are one tap away.
3. **Read** — tap a song and get the lyrics screen: verses and choruses styled like the website, text size and font controls, keep-the-screen-on, favorite button, share.
4. **Browse** — singers, choirs, albums, categories and the full song list, all scrolling pages.
5. **Library & Settings** — favorites and recents in one place; language, font and cache controls.
6. **Ship** — links from the website open the app, icon and splash, store build configuration, and a release checklist. Store submission itself waits for the Apple/Google accounts.

Each task below is small, has its own test, and is committed on its own.

## Global Constraints

- `mobile/` has its own `package.json` and `package-lock.json`; root `workspaces` stays `["packages/core"]`. Dependency on core is `"@lyriqa/core": "file:../packages/core"`.
- All mobile commands run from `mobile/`. Daily loop must work in Expo Go: **no library that requires a custom native build** (so AsyncStorage, not MMKV).
- API base URL: `process.env.EXPO_PUBLIC_API_URL ?? "https://lyriqa.tibeblabs.com/api/v1"`. Every request sends `X-Lyriqa-Client: mobile/<expo.version>`.
- Search: debounce **250 ms**; do not call the API for queries shorter than **2** trimmed characters.
- `staleTime`: catalog queries **5 min**, search **1 min**. Never retry 4xx; retry a 429 at most **once** after `Retry-After`; retry network errors twice with backoff. 429 UI copy: "busy, try again in a moment" (am/en).
- Persisted cache: evict song entries older than **30 days** or beyond the **300** most recent; list pages expire after **24 h**. Favorites are pinned outside the evictable cache. Recents cap **50**.
- Fonts: Menbere (default, Regular + Bold), Sadiss, Brana from font.et `.ttf` originals; UI chrome Noto Sans Ethiopic. Lyrics text uses `maxFontSizeMultiplier={1.5}`.
- Theme tokens must equal the web's `:root` values in `src/app/globals.css` (paper `#f6efe0`, paper-deep `#ede2c8`, ink `#241c12`, muted `#5d5142`, accent `#96271a`, accent-soft `#b2543f`, gold `#b9872c`, rule `#d9cbab`). No gradients, shadows, or card grids.
- Never render a lyrics body the API didn't send; `lyricsVisible: false` shows the metadata-only state.
- Shared UI strings come from `../messages/{am,en}.json` copied by a script — those web files are never edited from this plan. App-only strings live in `mobile/src/i18n/app/{am,en}.json`.
- Identifiers: bundle ID / package `com.tibeblabs.lyriqa`, scheme `lyriqa`, name "Lyriqa · ሊሪቃ". Routes mirror web paths: `/songs/[slug]`, `/artists/[slug]`, `/albums/[slug]`, `/categories/[slug]`.
- Web URL for sharing/correction links: `https://lyriqa.tibeblabs.com/songs/<slug>`.

## Review Focus

1. A song body with `\r\n` line endings, trailing blank lines, and a `[chorus x2]` header must render the same sections as the website — pinned by a `LyricsView` fixture test (Task 10).
2. Typing fast in Search while the API answers 429 must show one calm "busy" message and make no retries — pinned in the client retry test (Task 4) and the Search error-state test (Task 8).
3. Opening a favorite with the network off must show the full lyrics from the pinned copy — pinned by the offline Song screen test (Task 12).
4. A deep link to a slug that 404s must land on a "not found" state inside the app, not crash or show a blank screen — pinned in Task 17.
5. iOS "Larger Text" at maximum plus in-app text scale 1.6 must not clip lines or overflow horizontally — `maxFontSizeMultiplier` test in Task 10 asserts the prop; manual QA item in Task 19.

---

### Task 1: Expo project, core link, test runner, theme tokens

**Files:**
- Create: `mobile/` via `npx create-expo-app@latest mobile --template tabs` (TypeScript, Expo Router), then: `mobile/src/theme/tokens.ts`, `mobile/src/theme/tokens.test.ts`, `mobile/jest.config.js`, `mobile/.env.example` (`EXPO_PUBLIC_API_URL=`), `mobile/README.md`
- Modify: `mobile/package.json` (add `"@lyriqa/core": "file:../packages/core"`, scripts `test`, `typecheck`, `lint`), `mobile/tsconfig.json` (`strict: true`, `"paths": { "@/*": ["./src/*"] }`), `mobile/app.json` (name, slug `lyriqa`, scheme `lyriqa`, `ios.bundleIdentifier` and `android.package` `com.tibeblabs.lyriqa`, `userInterfaceStyle: "light"`), root `.gitignore` (add `mobile/.expo/`, `mobile/node_modules/`, `mobile/.env*`), remove the template's example screens/components.

**Interfaces:**
- Produces `mobile/src/theme/tokens.ts`:
  ```ts
  export const colors = { paper: "#f6efe0", paperDeep: "#ede2c8", ink: "#241c12", muted: "#5d5142", accent: "#96271a", accentSoft: "#b2543f", gold: "#b9872c", rule: "#d9cbab" } as const;
  export type ColorName = keyof typeof colors;
  export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
  export const type = { kicker: { fontSize: 11, letterSpacing: 2, textTransform: "uppercase" }, body: 17, title: 24, display: 30 } as const;
  export const fontFamilies = { ui: "NotoSansEthiopic_400Regular", uiMedium: "NotoSansEthiopic_500Medium", menbere: "Menbere-Regular", menbereBold: "Menbere-Bold", sadiss: "Sadiss", brana: "Brana" } as const;
  export type ReaderFont = "menbere" | "sadiss" | "brana";
  export function colorForToken(token: "accent" | "gold" | "ink" | "muted" | null): string | undefined;
  ```

- [ ] **Step 1: Scaffold.** From repo root: `npx create-expo-app@latest mobile --template tabs`; `cd mobile`; `npx expo install @react-native-async-storage/async-storage expo-font expo-keep-awake expo-linking expo-localization`; `npm i @lyriqa/core@file:../packages/core @tanstack/react-query @tanstack/query-async-storage-persister zustand i18next react-i18next i18next-icu @expo-google-fonts/noto-sans-ethiopic`; `npm i -D jest jest-expo @testing-library/react-native @types/jest`. Delete template example screens. Record the pinned Expo SDK version in `mobile/README.md`.

- [ ] **Step 2: Failing test** `src/theme/tokens.test.ts`: reads `../../../src/app/globals.css` with `fs`, extracts each `--name: #hex;` inside `:root`, and asserts `colors.paper === cssVar("paper")`, …, `colors.rule === cssVar("rule")` for all eight tokens; also `colorForToken("accent") === colors.accent` and `colorForToken(null) === undefined`. Run `npm test` → fails (module missing).

- [ ] **Step 3: Implement** `tokens.ts` per Interfaces; `jest.config.js` with `preset: "jest-expo"`, `transformIgnorePatterns` per Expo docs plus `@lyriqa/core`, `moduleNameMapper` for `@/`.

- [ ] **Step 4: Verify** — `npm test` passes; `npx tsc --noEmit` clean; `npx expo start` boots in Expo Go to the template tabs (visual check only).

- [ ] **Step 5: Commit** — `git add mobile .gitignore && git commit -m "feat(mobile): Expo app skeleton with core link, jest, theme tokens"`

---

### Task 2: Fonts

**Files:**
- Create: `mobile/assets/fonts/Menbere-Regular.ttf`, `Menbere-Bold.ttf`, `Sadiss.ttf`, `Brana.ttf` (+ their OFL `.txt` licence files alongside), `mobile/src/theme/fonts.ts`, `mobile/src/theme/fonts.test.ts`

**Interfaces:**
- `export function useAppFonts(): boolean` — `expo-font` `useFonts` loading the four files under the names in `fontFamilies` plus Noto Sans Ethiopic 400/500 from the Google Fonts package; returns `loaded`.
- `export function readerFontFamily(font: ReaderFont, bold?: boolean): string` → `"Menbere-Regular"`/`"Menbere-Bold"` for menbere (bold falls back to regular for the single-weight faces).

- [ ] **Step 1: Source fonts.** Download the original `.ttf` releases of Menbere, Sadiss and Brana from font.et (SIL OFL) into `assets/fonts/` with their licence files. Only if originals cannot be obtained, convert `../public/fonts/*.woff2` with `fonttools` (`pip install fonttools brotli; python -m fontTools.ttLib.woff2 decompress`) and for Menbere instance Regular (400) and Bold (700) with `fonttools varLib.instancer`. Note the source in `mobile/README.md`.

- [ ] **Step 2: Failing test** `fonts.test.ts`: the four `.ttf` files exist (`fs.existsSync`); `readerFontFamily("menbere", true) === "Menbere-Bold"`; `readerFontFamily("sadiss", true) === "Sadiss"`; the reader font ids `["menbere","sadiss","brana"]` equal the ids in the web's `src/components/FontSetting.tsx` `FONTS` array (read file, regex `id: "(\w+)"`). Run → fails.

- [ ] **Step 3: Implement** `fonts.ts`. Gate rendering in `app/_layout.tsx` on `useAppFonts()` (keep the splash visible until loaded via `SplashScreen.preventAutoHideAsync`).

- [ ] **Step 4: Verify** — tests pass; in Expo Go a placeholder `<Text style={{fontFamily: "Menbere-Regular"}}>እዩልኝ</Text>` renders in Menbere, not a system font.

- [ ] **Step 5: Commit** — `git commit -am "feat(mobile): bundle Ethiopic reader and UI fonts"`

---

### Task 3: API client and typed endpoints

**Files:**
- Create: `mobile/src/api/client.ts`, `mobile/src/api/client.test.ts`, `mobile/src/api/catalog.ts`, `mobile/src/api/keys.ts`, `mobile/src/api/fixtures.ts` (one `SongDetail`, one hidden-lyrics `SongDetail`, one `SearchResult`, one `ArtistDetail`, one `AlbumDetail`, one `CategoryGroup[]` — used by all later tests)

**Interfaces:**
- `client.ts`:
  ```ts
  export class ApiError extends Error { constructor(public status: number, public code: string, message: string, public retryAfterMs?: number, public requestId?: string) }
  export const API_BASE: string; // env or default
  export async function apiGet<T>(path: string, params?: Record<string, string | number | undefined>): Promise<{ data: T; meta?: ApiOk<T>["meta"] }>;
  ```
  Behaviour: builds URL with `URLSearchParams` dropping `undefined`; sets `Accept: application/json` and `X-Lyriqa-Client`; non-2xx → parses `ApiFail` body if JSON else `{code:"http_error"}` and throws `ApiError`; 429 → `retryAfterMs = Number(Retry-After) * 1000` (default 10 000); fetch rejection → `ApiError(0, "network", …)`.
- `catalog.ts` (all return the `data`, lists return `{ items, nextCursor }`):
  ```ts
  export type Page<T> = { items: T[]; nextCursor: string | null };
  export const getSong = (slug: string) => Promise<SongDetail>;
  export const search = (q: string) => Promise<SearchResult>;
  export const listSongs = (p: { cursor?: string; limit?: number; artist?: string; album?: string; category?: string; language?: string }) => Promise<Page<SongSummary>>;
  export const listArtists = (p: { cursor?: string; type?: ArtistType }) => Promise<Page<ArtistSummary>>;
  export const getArtist = (slug: string) => Promise<ArtistDetail>;
  export const listAlbums = (p: { cursor?: string }) => Promise<Page<AlbumSummary>>;
  export const getAlbum = (slug: string) => Promise<AlbumDetail>;
  export const listCategoryGroups = () => Promise<CategoryGroup[]>;
  export const listLanguages = () => Promise<Language[]>;
  ```
- `keys.ts`: `export const qk = { song: (slug) => ["song", slug], search: (q) => ["search", q], songs: (filters) => ["songs", filters], artists: (type?) => ["artists", type ?? "all"], artist: (slug) => ["artist", slug], albums: () => ["albums"], album: (slug) => ["album", slug], categories: () => ["categories"], languages: () => ["languages"] } as const;`

- [ ] **Step 1: Failing tests** `client.test.ts` with `global.fetch = jest.fn()`:
  - "unwraps the data envelope and passes meta": resolve `{ data: { ok: true }, meta: { nextCursor: "c" } }` → `apiGet("/x")` resolves to the same.
  - "sends client header and drops undefined params": assert the called URL is `${API_BASE}/songs?limit=20` for `apiGet("/songs", { limit: 20, artist: undefined })` and headers include `X-Lyriqa-Client` starting with `mobile/`.
  - "throws ApiError with server code on 404": body `{ error: { code: "not_found", message: "…" } }` → rejects with `ApiError` having `status 404`, `code "not_found"`.
  - "parses Retry-After on 429": header `Retry-After: 7` → `retryAfterMs === 7000`.
  - "network failure becomes code network": `fetch` rejects → `code === "network"`, `status === 0`.
  Run `npm test` → fails.

- [ ] **Step 2: Implement** `client.ts`, `catalog.ts`, `keys.ts`, `fixtures.ts` (fixtures typed with core's types so they can't drift).

- [ ] **Step 3: Verify** — tests pass; `tsc` clean.

- [ ] **Step 4: Commit** — `git commit -am "feat(mobile): typed API client over /api/v1"`

---

### Task 4: Query client, retry policy, bounded persistence

**Files:**
- Create: `mobile/src/api/query-client.ts`, `mobile/src/api/query-client.test.ts`, `mobile/src/api/persist.ts`, `mobile/src/api/persist.test.ts`

**Interfaces:**
- `query-client.ts`: `export function shouldRetry(failureCount: number, error: unknown): boolean` (false for `ApiError` with 400–499 except 429; 429 → `failureCount < 1`; network → `failureCount < 2`; else false); `export function retryDelay(attempt: number, error: unknown): number` (429 → `retryAfterMs`; else `1000 * 2 ** attempt`); `export const STALE = { catalog: 5 * 60_000, search: 60_000 } as const;` `export function createQueryClient(): QueryClient` with those defaults, `gcTime: 31 * 24 * 3600_000`, `staleTime: STALE.catalog`.
- `persist.ts`: `export const PERSIST_MAX_AGE_MS = 30 * 24 * 3600_000; export const MAX_PERSISTED_SONGS = 300; export const LIST_MAX_AGE_MS = 24 * 3600_000;` `export function shouldDehydrateQuery(query: Query, allQueries: Query[]): boolean` — never persist `search`; lists (`songs`, `artists`, `albums`) only if `dataUpdatedAt` within `LIST_MAX_AGE_MS`; `song` queries only if among the `MAX_PERSISTED_SONGS` newest `song` queries by `dataUpdatedAt`; everything else if successful. `export function createPersister()` → `createAsyncStoragePersister({ storage: AsyncStorage, key: "lyriqa-query-cache" })`.

- [ ] **Step 1: Failing tests** — `shouldRetry(0, new ApiError(404, "not_found", ""))` false; `shouldRetry(0, new ApiError(429, "rate_limited", "", 5000))` true and `shouldRetry(1, same)` false; `retryDelay(0, that429) === 5000`; `shouldRetry(1, new ApiError(0, "network", ""))` true, `(2, …)` false. For `shouldDehydrateQuery`: build a `QueryClient`, `setQueryData` for 301 song keys with staggered `dataUpdatedAt` → exactly the 300 newest return true; a `search` query returns false; a `songs` list with `dataUpdatedAt` 25 h ago returns false.

- [ ] **Step 2: Implement** per Interfaces.

- [ ] **Step 3: Verify** tests; commit — `git commit -am "feat(mobile): query client with polite retry and bounded persistence"`

---

### Task 5: Device stores — settings, favorites, recents

**Files:**
- Create: `mobile/src/store/settings.ts`, `mobile/src/store/favorites.ts`, `mobile/src/store/recents.ts`, `mobile/src/store/stores.test.ts`, `mobile/src/store/storage.ts` (zustand `persist` + `createJSONStorage(() => AsyncStorage)` helper)

**Interfaces:**
```ts
// settings.ts
export type Locale = "system" | "am" | "en";
export type Settings = { locale: Locale; font: ReaderFont; textScale: number; keepAwake: boolean };
export const DEFAULT_SETTINGS: Settings = { locale: "system", font: "menbere", textScale: 1, keepAwake: true };
export const TEXT_SCALE = { min: 0.85, max: 1.6, step: 0.1 } as const;
export const useSettings: UseBoundStore<StoreApi<Settings & { set: (patch: Partial<Settings>) => void; bumpTextScale: (dir: 1 | -1) => void }>>;
// favorites.ts  — pinned full details, insertion-ordered
export const useFavorites: store of { items: Record<string, SongDetail>; order: string[]; toggle: (song: SongDetail) => void; refresh: (song: SongDetail) => void; has: (slug: string) => boolean; list: () => SongDetail[] };
// recents.ts
export const RECENTS_MAX = 50;
export const useRecents: store of { items: SongSummary[]; push: (song: SongSummary) => void; clear: () => void };
```

- [ ] **Step 1: Failing tests** `stores.test.ts`: `bumpTextScale(1)` ×10 from 1 clamps at 1.6 (±0.001); `bumpTextScale(-1)` clamps at 0.85; `toggle(song)` adds then removes, `has` reflects; `refresh` replaces the stored detail without changing order; `push` same slug twice → one entry at front; pushing 51 distinct → length 50 and the first pushed is gone. Use the fixtures from Task 3.

- [ ] **Step 2: Implement** the three stores with `persist` names `lyriqa-settings`, `lyriqa-favorites`, `lyriqa-recents`.

- [ ] **Step 3: Verify**; commit — `git commit -am "feat(mobile): persisted settings, favorites and recents stores"`

---

### Task 6: i18n — shared web strings + app namespace

**Files:**
- Create: `mobile/scripts/sync-messages.mjs`, `mobile/src/i18n/index.ts`, `mobile/src/i18n/app/am.json`, `mobile/src/i18n/app/en.json`, `mobile/src/i18n/web/.gitkeep` (generated files are committed so Expo Go and EAS need no build step: `am.json`, `en.json`), `mobile/src/i18n/i18n.test.ts`
- Modify: `mobile/package.json` scripts: `"sync-messages": "node scripts/sync-messages.mjs"`, and `"pretest"`/`"prestart"` run it.

**Interfaces:**
- `sync-messages.mjs` copies `../messages/am.json` and `../messages/en.json` to `src/i18n/web/` verbatim; exits non-zero if the source is missing.
- `index.ts`: `export function initI18n(locale: Locale): Promise<typeof i18n>` — resolves `"system"` with `expo-localization` `getLocales()[0].languageCode === "am" ? "am" : "en"`; `i18next.use(ICU).use(initReactI18next).init({ lng, fallbackLng: "en", ns: ["web", "app"], defaultNS: "app", resources: { am: { web: webAm, app: appAm }, en: {…} }, interpolation: { escapeValue: false } })`. `export function resolveLocale(setting: Locale): "am" | "en"`.
- `app/{am,en}.json` initial keys: `tabs.search`, `tabs.browse`, `tabs.library`, `tabs.settings`, `search.placeholder`, `search.empty`, `search.busy` ("Lyriqa is busy, try again in a moment"), `search.offline`, `search.recent`, `search.favorites`, `song.lyricsUnavailable`, `song.watchOnYouTube`, `song.source`, `song.suggestCorrection`, `song.share`, `reader.textSize`, `reader.font`, `reader.keepAwake`, `reader.favorite`, `browse.singers`, `browse.choirs`, `browse.albums`, `browse.categories`, `browse.allSongs`, `browse.byLanguage`, `browse.filter`, `library.favorites`, `library.recents`, `library.empty`, `settings.language`, `settings.system`, `settings.font`, `settings.textSize`, `settings.keepAwake`, `settings.clearCache`, `settings.clearCacheDone`, `settings.about`, `settings.version`, `common.retry`, `common.notFound`, `common.loading`. Amharic values written by the builder in the same register as `messages/am.json`.

- [ ] **Step 1: Failing test** `i18n.test.ts`: `resolveLocale("am") === "am"`, `resolveLocale("en") === "en"`; after `await initI18n("en")`, `i18n.t("web:nav.artists")` equals `JSON.parse(fs.readFileSync("../messages/en.json")).nav.artists` (read at test time, so no value is hard-coded) and `i18n.t("app:tabs.search")` equals the en app value; after `changeLanguage("am")`, `t("app:tabs.search")` equals the am value; an ICU key with `{count}` from the web file formats without throwing. Both app files have identical key sets (deep key list equality).

- [ ] **Step 2: Implement** script, init, JSON files; run `npm run sync-messages`.

- [ ] **Step 3: Verify**; commit — `git commit -am "feat(mobile): i18n with shared web messages and app namespace"`

---

### Task 7: Root providers and tab/route skeleton

**Files:**
- Create: `mobile/app/_layout.tsx`, `mobile/app/(tabs)/_layout.tsx`, `mobile/app/(tabs)/index.tsx` (Search placeholder), `mobile/app/(tabs)/browse/_layout.tsx`, `mobile/app/(tabs)/browse/index.tsx`, `mobile/app/(tabs)/library.tsx`, `mobile/app/(tabs)/settings.tsx`, `mobile/app/songs/[slug].tsx`, `mobile/app/artists/[slug].tsx`, `mobile/app/albums/[slug].tsx`, `mobile/app/categories/[slug].tsx`, `mobile/app/+not-found.tsx`, `mobile/src/components/Screen.tsx` (SafeArea + paper background + optional title), `mobile/src/components/Rule.tsx` (1px `rule` divider), `mobile/src/components/Kicker.tsx` (uppercase tracking label), `mobile/app/_layout.test.tsx`

**Interfaces:**
- `_layout.tsx` composes: fonts gate → `PersistQueryClientProvider` (client from Task 4, persister from Task 4 with `dehydrateOptions.shouldDehydrateQuery`, `maxAge: PERSIST_MAX_AGE_MS`) → i18n init with `useSettings().locale` (re-init on change) → `<Stack>` with `(tabs)` and the detail routes as stack screens with `headerShown: false` (detail screens draw their own back row).
- Tabs: Search (`index`), Browse, Library, Settings; labels from `app:tabs.*`; active tint `colors.accent`, inactive `colors.muted`, tab bar background `colors.paper`, top border `colors.rule`, no shadow.
- Detail route placeholders render `<Screen title={slug} />` and export default components named `SongScreen`, `ArtistScreen`, `AlbumScreen`, `CategoryScreen`.

- [ ] **Step 1: Failing test** `_layout.test.tsx` using `renderRouter` from `expo-router/testing-library` with the `app/` directory: initial URL `/` → the Search tab label text (en) is present; `/songs/abc` → `SongScreen` renders (query `screen.getByTestId("song-screen")`); `/nonexistent` → `+not-found` text `common.notFound` (en).

- [ ] **Step 2: Implement.** Mock `expo-font` and `AsyncStorage` in `jest.setup.ts` as the Expo/RNTL docs prescribe.

- [ ] **Step 3: Verify** tests; `npx expo start` shows the four tabs in the brand colours with Noto Sans Ethiopic labels.

- [ ] **Step 4: Commit** — `git commit -am "feat(mobile): root providers, tabs and route skeleton"`

---

### Task 8: Search screen

**Files:**
- Create: `mobile/src/hooks/useDebouncedValue.ts`, `mobile/src/hooks/useDebouncedValue.test.ts`, `mobile/src/hooks/useSearch.ts`, `mobile/src/components/SongRow.tsx`, `mobile/src/components/ArtistRow.tsx`, `mobile/src/components/AlbumRow.tsx`, `mobile/src/components/ErrorState.tsx`, `mobile/src/components/EmptyState.tsx`, `mobile/src/screens/SearchScreen.tsx`, `mobile/src/screens/SearchScreen.test.tsx`
- Modify: `mobile/app/(tabs)/index.tsx` → renders `SearchScreen`

**Interfaces:**
- `useDebouncedValue<T>(value: T, ms = 250): T`
- `useSearch(q: string)` → `useQuery({ queryKey: qk.search(trimmed), queryFn: () => search(trimmed), enabled: trimmed.length >= 2, staleTime: STALE.search, retry: shouldRetry })`; exposes `{ data, isFetching, error, isEnabled }`.
- `SongRow({ song: SongSummary, onPress })`: Ge'ez title in reader font (Menbere-Regular 18), Latin title + artist name in UI font muted; when `!song.lyricsVisible` a small kicker badge `app:song.lyricsUnavailable`. `ArtistRow`, `AlbumRow` analogous (album shows artist + year).
- `ErrorState({ error, onRetry })`: 429 → `search.busy`; network → `search.offline`; else generic with `common.retry` button.
- `SearchScreen`: `TextInput` autoFocus, placeholder `search.placeholder`, `clearButtonMode="while-editing"`; results in a `SectionList` with sections Songs / Artists / Albums (web `web:search.*` headings where they exist, else app keys) hidden when empty; `EmptyState` with `search.empty` when a ≥2-char query returns nothing; when the query is empty, renders `<SearchHome />` (Task 9; a placeholder for now). Rows navigate with `router.push("/songs/[slug]")` etc.

- [ ] **Step 1: Failing tests** — `useDebouncedValue` with fake timers: value updates only after 250 ms and the latest value wins. `SearchScreen.test.tsx` with `search` mocked (`jest.mock("@/api/catalog")`): typing `"e"` → `search` not called after 300 ms; typing `"eyu"` → called once with `"eyu"` and the fixture's song title, artist name and album title appear; mock rejecting with `ApiError(429, …)` → the `search.busy` text appears and `search` was called exactly once (no retry); hidden-lyrics song shows the unavailable badge; pressing a song row calls `router.push` with `/songs/<slug>` (mock `expo-router`).

- [ ] **Step 2: Implement.**

- [ ] **Step 3: Verify**; manual: Expo Go, type Latin "eyulign" and Ge'ez "እዩ", confirm grouped results.

- [ ] **Step 4: Commit** — `git commit -am "feat(mobile): search screen with debounced grouped results"`

---

### Task 9: Search home — recents and favorites shortcuts

**Files:**
- Create: `mobile/src/screens/SearchHome.tsx`, `mobile/src/screens/SearchHome.test.tsx`
- Modify: `SearchScreen.tsx` (use it)

**Interfaces:**
- `SearchHome()` reads `useRecents().items` and `useFavorites().list()`; renders `Kicker` `search.recent` + up to 10 `SongRow`s, then `Kicker` `search.favorites` + up to 5 `SongRow`s with a "see all" link to the Library tab (`router.push("/library")`); when both are empty renders `EmptyState` with `web:home.*` tagline or `library.empty`.

- [ ] **Step 1: Failing test** — seed `useRecents` with 12 fixtures → exactly 10 rows under the recent kicker; seed one favorite → its title appears under the favorites kicker; empty stores → the empty state.

- [ ] **Step 2: Implement**; **Step 3: Verify**; commit — `git commit -am "feat(mobile): recents and favorites on the search home"`

---

### Task 10: `LyricsView` renderer

**Files:**
- Create: `mobile/src/components/LyricsView.tsx`, `mobile/src/components/LyricsView.test.tsx`, `mobile/src/components/lyrics-fixtures.ts`

**Interfaces:**
- `LyricsView({ body, font, textScale, types = STATIC_SECTION_TYPES }: { body: string; font: ReaderFont; textScale: number; types?: SectionTypeRow[] })`.
- Rendering rules (from the web's CSS classes): sections stacked with `space.xl` between; each line a `<Text>` in `readerFontFamily(font)`, size `type.body * 1.15 * textScale`, lineHeight 1.7×, color `ink`, `maxFontSizeMultiplier={1.5}`; `highlight` → `borderLeftWidth: 3, borderLeftColor: colors.accent, backgroundColor: colors.paperDeep, paddingVertical: space.md, paddingLeft: space.lg`; `italic` → `fontStyle: "italic"`; `bold` → `readerFontFamily(font, true)`; `underline` → `textDecorationLine: "underline"`; `indent` → `marginLeft: indent * 22`; label → `Kicker` with `color: colorForToken(color) ?? colors.muted`, `testID="section-label"`; sections with no lines and no label render nothing.

- [ ] **Step 1: Failing tests** with fixtures: (a) a body with `\r\n`, trailing blank lines and `[chorus x2]` → one label `"አዝማች · Chorus ×2"` and the chorus container style includes `borderLeftColor: colors.accent`; (b) three headerless stanzas → labels `"ቁጥር 1 · Verse 1"`…`3`; (c) `[: ላቤል]` → label `"ላቤል"` with muted color; (d) `[bridge]` lines render non-highlighted; (e) every lyric `<Text>` has `maxFontSizeMultiplier === 1.5`; (f) `textScale: 1.6` → fontSize ≈ 31.3 (±0.1); (g) `font: "menbere"` + bold flag → fontFamily `"Menbere-Bold"`; (h) empty body renders no text nodes.

- [ ] **Step 2: Implement.** **Step 3: Verify**; commit — `git commit -am "feat(mobile): LyricsView renders core sections with web styling"`

---

### Task 11: Song screen

**Files:**
- Create: `mobile/src/hooks/useSong.ts`, `mobile/src/screens/SongScreen.tsx`, `mobile/src/screens/SongScreen.test.tsx`, `mobile/src/components/BackRow.tsx` (back chevron + optional right actions), `mobile/src/components/Chip.tsx`, `mobile/src/lib/links.ts`
- Modify: `mobile/app/songs/[slug].tsx` → `SongScreen`

**Interfaces:**
- `links.ts`: `export const WEB_ORIGIN = "https://lyriqa.tibeblabs.com"; export const songWebUrl = (slug) => \`${WEB_ORIGIN}/songs/${slug}\`; export const artistWebUrl, albumWebUrl` similarly.
- `useSong(slug)`: `useQuery({ queryKey: qk.song(slug), queryFn: () => getSong(slug), initialData: () => useFavorites.getState().items[slug], initialDataUpdatedAt: 0 })` — favorites seed the query so pinned songs render offline, and `initialDataUpdatedAt: 0` marks that seed stale so it still refreshes when online; on success, if favorited, `useFavorites.getState().refresh(data)`.
- `SongScreen`: `BackRow` with right actions slot (Task 12 fills it); title (reader font display size), `titleLatin` muted; line `artist.name · album.title · year` where artist/album are pressable links to their screens; `Chip`s for `language.name` and each category `name`; then `LyricsView` if `body` defined else `HiddenLyricsNotice` (`song.lyricsUnavailable`, with the YouTube button when `youtubeUrl`); footer: `song.watchOnYouTube` → `Linking.openURL(youtubeUrl)`; `song.source` + `sourceUrl` host as a link; `song.suggestCorrection` → `Linking.openURL(songWebUrl(slug))`. Loading → `common.loading`; `ApiError 404` → `common.notFound` inside `Screen`; other errors → `ErrorState`. On successful load `useRecents().push(data)` (`SongDetail` extends `SongSummary`; the store keeps only summary fields). The root `View` keeps `testID="song-screen"` from Task 7's placeholder.

- [ ] **Step 1: Failing tests** (mock `getSong`, `expo-router` params, `Linking`): visible fixture → title, artist, category chips and a lyrics line render; hidden fixture → `song.lyricsUnavailable` text and **no** `section-label` test IDs; after render `useRecents.getState().items[0].slug` equals the fixture slug; pressing `song.suggestCorrection` calls `Linking.openURL` with `https://lyriqa.tibeblabs.com/songs/<slug>`; mock rejecting `ApiError(404, "not_found")` → `common.notFound`.

- [ ] **Step 2: Implement.** **Step 3: Verify**; Expo Go: open a real song; commit — `git commit -am "feat(mobile): song screen with lyrics, metadata and links"`

---

### Task 12: Reader toolbar — text size, font, keep awake, favorite, share

**Files:**
- Create: `mobile/src/components/ReaderToolbar.tsx`, `mobile/src/components/ReaderToolbar.test.tsx`, `mobile/src/screens/SongScreen.offline.test.tsx`
- Modify: `SongScreen.tsx` (mount toolbar in `BackRow` actions; apply `useSettings` font/textScale to `LyricsView`; `useKeepAwake()` from `expo-keep-awake` when `settings.keepAwake`)

**Interfaces:**
- `ReaderToolbar({ song: SongDetail })`: buttons `A−`/`A+` (→ `bumpTextScale`), font menu (three options showing each face in its own font, like the web's `FontSetting`), keep-awake toggle (icon state from `settings.keepAwake`), favorite toggle (`useFavorites().toggle(song)`, filled when `has(slug)`), share → `Share.share({ message: \`${song.title} — ${song.artist.name}\`, url: songWebUrl(song.slug) })`. All buttons have `accessibilityLabel` from `reader.*` keys.

- [ ] **Step 1: Failing tests** — pressing `A+` raises `useSettings.getState().textScale` by 0.1; pressing favorite twice adds then removes the slug from `useFavorites`; choosing "Sadiss" sets `settings.font === "sadiss"`; share calls `Share.share` with the web URL. `SongScreen.offline.test.tsx`: `getSong` mocked to reject with `ApiError(0, "network")`, the fixture pre-pinned in `useFavorites` → the screen renders the lyrics lines (from `initialData`) and no error state.

- [ ] **Step 2: Implement.** **Step 3: Verify**; commit — `git commit -am "feat(mobile): reader toolbar, keep-awake, favorites and sharing"`

---

### Task 13: Paged lists

**Files:**
- Create: `mobile/src/hooks/usePagedList.ts`, `mobile/src/components/PagedList.tsx`, `mobile/src/components/PagedList.test.tsx`

**Interfaces:**
- `usePagedList<T>(key: QueryKey, fetchPage: (cursor?: string) => Promise<Page<T>>)` → `useInfiniteQuery` with `getNextPageParam: (last) => last.nextCursor ?? undefined`, `initialPageParam: undefined`; returns `{ items: T[], fetchNext, hasNext, isFetchingNext, status, error, refetch }`.
- `PagedList<T>({ query, renderItem, keyExtractor, ListHeaderComponent?, emptyText })`: `FlatList` with `onEndReachedThreshold={0.5}` → `fetchNext` when `hasNext`, footer spinner while fetching, `ItemSeparatorComponent={Rule}`, `ErrorState` on error, `EmptyState` when loaded and empty.

- [ ] **Step 1: Failing test** — a fetcher returning page 1 (`nextCursor: "c2"`) then page 2 (`null`): initial render shows page-1 items; firing `onEndReached` fetches page 2 with cursor `"c2"` and shows its items; firing again makes no third call.

- [ ] **Step 2: Implement.** **Step 3: Verify**; commit — `git commit -am "feat(mobile): cursor-paged list hook and component"`

---

### Task 14: Browse index and artist lists with A→Z filter

**Files:**
- Create: `mobile/src/screens/BrowseIndex.tsx`, `mobile/src/screens/ArtistsList.tsx`, `mobile/src/screens/ArtistsList.test.tsx`, `mobile/src/lib/localFilter.ts`, `mobile/src/lib/localFilter.test.ts`, `mobile/app/(tabs)/browse/artists.tsx` (reads `?type=`)
- Modify: `mobile/app/(tabs)/browse/index.tsx`

**Interfaces:**
- `localFilter.ts`: `export function matchesQuery(q: string, ...fields: Array<string | null | undefined>): boolean` — true when `q` is empty; otherwise compares `normalizeForSearch(q)` against `normalizeForSearch(field)` (contains) **or** raw Ge'ez `field.includes(q)`; uses `@lyriqa/core`.
- `BrowseIndex`: rows Singers (`/browse/artists?type=SINGER`), Choirs (`?type=CHOIR`), Albums (`/browse/albums`), Categories (`/browse/categories`), All songs (`/browse/songs`), By language (`/browse/languages`).
- `ArtistsList({ type })`: filter `TextInput` (`browse.filter`) above a `PagedList` over `usePagedList(qk.artists(type), (c) => listArtists({ cursor: c, type }))`; filter text `< 2` chars → local `matchesQuery` over loaded items (name, nameLatin); `≥ 2` chars → shows `useSearch(filter).data.artists` filtered to `type` instead.

- [ ] **Step 1: Failing tests** — `matchesQuery("eyu", "እዩልኝ", null)` true (via translit), `matchesQuery("እዩ", "እዩልኝ")` true, `matchesQuery("zzz", "እዩልኝ", "Eyulign")` false, `matchesQuery("", …)` true. `ArtistsList.test.tsx`: mocked `listArtists` returns two artists; typing `"e"` keeps only the matching one, `search` not called; typing `"ey"` calls `search("ey")` and shows its artists of the given `type` only.

- [ ] **Step 2: Implement.** **Step 3: Verify**; commit — `git commit -am "feat(mobile): browse index and singer/choir lists with local filter"`

---

### Task 15: Artist detail, albums list, album detail

**Files:**
- Create: `mobile/src/screens/ArtistScreen.tsx`, `mobile/src/screens/ArtistScreen.test.tsx`, `mobile/src/screens/AlbumsList.tsx`, `mobile/src/screens/AlbumScreen.tsx`, `mobile/src/screens/AlbumScreen.test.tsx`, `mobile/src/components/AlbumCover.tsx` (image when `coverUrl`, else a paper-deep square with the album's first letter in the reader font — same idea as the web's `AlbumCover.tsx`), `mobile/app/(tabs)/browse/albums.tsx`
- Modify: `mobile/app/artists/[slug].tsx`, `mobile/app/albums/[slug].tsx`

**Interfaces:**
- `ArtistScreen`: `useQuery(qk.artist(slug), () => getArtist(slug))`; header name/nameLatin/type kicker (`web:badges.*` for SINGER/CHOIR if present), image if any, bio; horizontal albums row of `AlbumCover`s → `/albums/[slug]`; `Kicker` + `SongRow` list (songs are already in the response; no paging).
- `AlbumsList`: `PagedList` over `qk.albums()` with the same local-filter input pattern as Task 14 (`title`, `titleLatin`), ≥2 chars → `useSearch().data.albums`.
- `AlbumScreen`: `AlbumCover` large, title, artist link, year; tracks as `SongRow` with `trackNo` prefix.

- [ ] **Step 1: Failing tests** — artist fixture → name, two album titles and song titles render; pressing an album cover pushes `/albums/<slug>`; album fixture → tracks render in order with `1.`, `2.` prefixes and the artist name links to `/artists/<slug>`.

- [ ] **Step 2: Implement.** **Step 3: Verify**; commit — `git commit -am "feat(mobile): artist, albums and album screens"`

---

### Task 16: Categories, category songs, all songs, by language

**Files:**
- Create: `mobile/src/screens/CategoriesScreen.tsx`, `mobile/src/screens/CategoriesScreen.test.tsx`, `mobile/src/screens/SongsList.tsx` (generic over `listSongs` filters), `mobile/app/(tabs)/browse/categories.tsx`, `mobile/app/(tabs)/browse/songs.tsx`, `mobile/app/(tabs)/browse/languages.tsx`
- Modify: `mobile/app/categories/[slug].tsx` → `SongsList` with `{ category: slug }` and the category name as title

**Interfaces:**
- `CategoriesScreen`: `useQuery(qk.categories(), listCategoryGroups)`; `SectionList` with a `Kicker` per group (`name · nameLatin`) and rows per category → `/categories/[slug]`.
- `SongsList({ filters, title })`: `PagedList` over `qk.songs(filters)` / `listSongs({ ...filters, cursor })`, `SongRow`s.
- `languages.tsx`: `useQuery(qk.languages(), listLanguages)` → rows → `/browse/songs?language=<code>`; `songs.tsx` reads `?language` and `?artist`/`?album` params into `filters`.

- [ ] **Step 1: Failing tests** — category groups fixture → both group kickers and all category names render; pressing one pushes `/categories/<slug>`; `SongsList` with `{ category: "x" }` calls `listSongs` with `expect.objectContaining({ category: "x" })`.

- [ ] **Step 2: Implement.** **Step 3: Verify**; commit — `git commit -am "feat(mobile): categories, song lists and language browsing"`

---

### Task 17: Deep links and web association files

**Files:**
- Modify: `mobile/app.json` (`scheme: "lyriqa"`, `ios.associatedDomains: ["applinks:lyriqa.tibeblabs.com"]`, `android.intentFilters` with `autoVerify: true`, `action: VIEW`, data `scheme https`, host `lyriqa.tibeblabs.com`, `pathPrefix` `/songs`, `/artists`, `/albums`, `/categories`, category `BROWSABLE`/`DEFAULT`)
- Create: `mobile/app/_layout.links.test.tsx`; **web:** `public/.well-known/apple-app-site-association` (`{"applinks":{"details":[{"appIDs":["TEAMID.com.tibeblabs.lyriqa"],"components":[{"/":"/songs/*"},{"/":"/artists/*"},{"/":"/albums/*"},{"/":"/categories/*"}]}]}}`, `TEAMID` placeholder documented), `public/.well-known/assetlinks.json` (`package_name: com.tibeblabs.lyriqa`, `sha256_cert_fingerprints: ["REPLACE_WITH_EAS_SHA256"]`), `next.config.ts` `headers()` entry serving `/.well-known/apple-app-site-association` with `Content-Type: application/json`, `src/app/api/v1/health/route.test.ts` untouched; add `e2e` or unit check that `GET /.well-known/apple-app-site-association` returns JSON content type (Playwright test in `e2e/` matching existing style).

- [ ] **Step 1: Failing tests** — `renderRouter` with `initialUrl: "https://lyriqa.tibeblabs.com/songs/abc"` → `SongScreen` test ID present with slug `abc`; `"lyriqa://artists/xyz"` → `ArtistScreen`; `https://lyriqa.tibeblabs.com/songs/missing` with `getSong` → 404 → `common.notFound`. Web: Playwright test asserts the AASA response `content-type` contains `application/json`.

- [ ] **Step 2: Implement.** **Step 3: Verify** both test suites; `npx uri-scheme open "lyriqa://songs/abc" --ios` opens the song in a dev build/simulator (universal links need a real build; scheme suffices for the loop).

- [ ] **Step 4: Commit** — `git commit -am "feat: deep links into the mobile app and web association files"`

---

### Task 18: Library and Settings tabs

**Files:**
- Create: `mobile/src/screens/LibraryScreen.tsx`, `mobile/src/screens/SettingsScreen.tsx`, `mobile/src/screens/SettingsScreen.test.tsx`, `mobile/src/components/SegmentedRow.tsx`
- Modify: `mobile/app/(tabs)/library.tsx`, `mobile/app/(tabs)/settings.tsx`

**Interfaces:**
- `LibraryScreen`: `SegmentedRow` Favorites | Recents; favorites from `useFavorites().list()` (full `SongRow`s, offline-capable), recents from `useRecents().items`; empty → `library.empty`.
- `SettingsScreen`: language `SegmentedRow` System / አማርኛ / English → `settings.set({ locale })` and `i18n.changeLanguage(resolveLocale(locale))`; default font (3 options, each in its face); text size `A−`/`A+` with live preview line in the reader font; keep awake `Switch`; `settings.clearCache` → `queryClient.clear()` + persister `removeClient()` then toast `settings.clearCacheDone`; about: app version (`expo-constants`), link to `WEB_ORIGIN`, AGPL notice, font licences.

- [ ] **Step 1: Failing tests** — selecting "English" sets `locale === "en"` and `i18n.language === "en"`; clear cache empties the query client but `useFavorites` still has its seeded item and `useSettings` keeps `font`; toggling keep awake flips the store.

- [ ] **Step 2: Implement.** **Step 3: Verify**; commit — `git commit -am "feat(mobile): library and settings screens"`

---

### Task 19: Brand assets, EAS config, CI job, release checklist

**Files:**
- Create: `mobile/assets/icon.png` (1024², paper background, red mark — derive from the web's favicon/OG mark in `public/` and `src/lib/og.tsx`), `mobile/assets/adaptive-icon.png`, `mobile/assets/splash-icon.png`, `mobile/eas.json` (profiles `development` (dev client, internal), `preview` (internal, `EXPO_PUBLIC_API_URL` production), `production` (store, autoIncrement)), `docs/mobile/release-checklist.md`, `.github/workflows/mobile.yml`
- Modify: `mobile/app.json` (icons, splash `backgroundColor: "#f6efe0"`, `version: "1.0.0"`, `runtimeVersion: { policy: "appVersion" }`, `updates.url` left for `eas init`), `README.md` (one "Mobile app" section pointing to `mobile/README.md`)

**Interfaces / content:**
- `mobile.yml`: on PR/push touching `mobile/**` or `packages/core/**`: `actions/setup-node` with `cache-dependency-path: mobile/package-lock.json`, `npm ci` in `mobile/`, `npm run typecheck`, `npm test`. No EAS build in CI.
- `release-checklist.md` sections: **Accounts needed from the owner** (Apple Developer Team ID, Google Play Console; `eas init`/`eas credentials` steps; replace `TEAMID` and the SHA-256 in the web `.well-known` files and redeploy the web), **Store metadata** (name, subtitle, description am/en, keywords, category Music, privacy: no data collected, screenshots list), **Manual QA** (Amharic rendering on an older Android, iOS Larger Text max + text scale 1.6 no clipping, airplane-mode re-open of a favorite, deep link from Messages/WhatsApp, 429 message when hammering search on a hotspot, font switch persists after relaunch), **Release steps** (`eas build --profile production --platform all`, `eas submit`, `eas update` for JS-only fixes).

- [ ] **Step 1: Assets and config** per above; `npx expo-doctor` passes.

- [ ] **Step 2: CI** — add `mobile.yml`; push; the job is green.

- [ ] **Step 3: Preview build** — `eas build --profile preview --platform android` (needs only an Expo account) and install the APK on a device; run the Manual QA list and record results in the PR description. iOS preview requires the Apple account — mark "pending owner" if unavailable.

- [ ] **Step 4: Commit and PR** — `git commit -am "chore(mobile): brand assets, EAS profiles, CI job and release checklist"`; `gh pr create` for the app branch summarising the six phases and listing owner actions (accounts, placeholders to replace).
