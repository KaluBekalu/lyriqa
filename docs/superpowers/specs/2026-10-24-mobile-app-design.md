# Lyriqa Mobile — Design

**Date:** 2026-10-24
**Status:** Draft for owner approval; builder-check findings folded in
2026-10-24. Choices marked "my call" were settled by the designer under the
owner's direction ("high-level spec in, you own the details"); the owner can
override any of them.

## Plain-language overview

Lyriqa is a mezmur (Ethiopian/Eritrean hymn) lyrics library that lives on the
web at lyriqa.tibeblabs.com. This project gives it a phone app for iOS and
Android.

The app does one job well: someone is listening to a song — in YouTube,
Spotify, a church service, a car — and wants the words in front of them. They
open Lyriqa, type a few letters (Ge'ez or Latin), tap the song, and read along
on a screen built for reading Ethiopic text. They can also wander: singers →
albums → songs, or by category.

Everything that collects input from people — submitting lyrics, corrections,
album contributions, feedback — stays on the website for now. So does admin.
The app has no accounts and no sign-in.

The app is built with Expo (React Native) so one codebase ships to both app
stores. It talks to the API the web app already exposes (`/api/v1`), and it
reuses the website's lyrics parser so a song looks the same in the app as it
does on the site.

## Intent and why

- **Why an app at all:** reading lyrics while listening is a phone moment, not
  a laptop moment. The website works on mobile browsers but an app gets the
  home-screen icon, instant launch, offline re-reads, and a reading screen
  with no browser chrome.
- **Why now:** `/api/v1` was built this week specifically so a native client
  could exist. The catalog, search, and the lyric-markup system are stable.
- **What success looks like:** a person can go from app icon to the right
  lyrics in under ten seconds, and the lyrics screen is pleasant enough that
  they keep it open for the whole song.

## Goals

1. **Find fast.** Search is the home screen. Results appear as you type, in
   Ge'ez or Latin transliteration, exactly as good as the website's search.
2. **Read well.** A lyrics screen that renders every section type (verse,
   chorus, bridge, custom…) with the same labels and emphasis as the website,
   in the same Ethiopic typefaces, with adjustable text size and a
   keep-screen-awake option so the phone doesn't lock mid-song.
3. **Browse.** Singers and choirs (A→Z, with search filter), artist page
   (albums + songs), album page (track list), categories (grouped), songs
   list (recent), languages filter.
4. **Remember.** Recently viewed songs and device-local favorites, so the songs
   you sing every week are one tap away. Re-opening a song you've already read
   works offline.
5. **Match the brand.** Hymnal/editorial look: paper cream background, deep
   manuscript-red accent, thin rules instead of shadows, Menbere/Sadiss/Brana
   reader fonts, bilingual (Amharic/English) UI chrome following the device
   language with an in-app override.
6. **Open from links.** A `https://lyriqa.tibeblabs.com/songs/<slug>` link (and
   artist/album links) opens the matching screen in the app when installed.

## Non-goals (v1)

- No submissions, corrections, album contributions, or feedback forms. The
  app may show a single "Suggest a correction" line on a song that opens the
  website in the browser — nothing more.
- No accounts, sign-in, cloud sync, or push notifications.
- No admin features.
- No audio playback or timed/synced lyrics. "Read along" means a clean,
  self-scrolled reading screen.
- No presentation/projection mode (the web app has it; a phone is the wrong
  device for it). Not designed-out — the section model supports it later.
- No tablet-specific layouts (it must not break on tablets, but no special
  treatment).
- No full offline catalog download. Offline is limited to what you've already
  opened.

## Anti-goals (failure even if it "works")

- A lyrics screen where Ethiopic text renders in a fallback system font,
  wraps badly, or where chorus/verse distinction is lost. Typography is the
  product.
- Search that feels slower or dumber than the website (e.g. no Latin
  transliteration matching, or a spinner on every keystroke).
- Showing lyric bodies the API withheld (`lyricsVisible: false`). The API
  already omits them; the app must render the metadata-only state gracefully,
  never a blank or an error.
- A generic "AI template" look: gradients, glassmorphism, shadowed card grids,
  default system sans-serif for lyrics.
- Breaking the web app's build or deploy while adding the mobile code.

## Constraints

- One developer. Everything should run on a laptop with `npm` and Expo Go /
  simulators; no Mac-only build steps in the daily loop (EAS Build handles
  store builds in the cloud).
- The API is read-only for this app and already hardened: per-IP rate limits
  (120 reads/min, 30 search/min), CDN caching (`s-maxage=300` catalog,
  `s-maxage=60` search), cursor pagination (max 50/page), slugs only. The app
  must be a well-behaved client: debounce search, cache aggressively, back off
  on 429.
- Content languages are Amharic, Tigrinya, Afaan Oromoo; UI chrome is
  bilingual am/en and must reuse the web app's `messages/{am,en}.json` keys
  where they apply (no second translation effort).
- Fonts are font.et faces under SIL OFL, currently shipped as `.woff2` for the
  web. React Native needs `.ttf`/`.otf`; the builder sources or converts them
  (Menbere is a variable font — the static weights used by the app are enough).
- Repository is public (AGPL-3.0); no secrets in the mobile code. The API
  base URL is the only configuration and is not a secret.

## How it gets made

### Platform and stack (my call)

- **Expo SDK (current stable) with React Native + TypeScript, Expo Router for
  navigation** (file-based routes, built-in deep linking, typed routes).
- **Data:** TanStack Query for fetching/caching, with a persisted cache
  (AsyncStorage / MMKV persister) so previously opened songs, artists and
  albums re-open offline and lists show stale-while-revalidate.
- **Local state:** favorites, recents, reader settings (font, text size,
  keep-awake, UI language) in AsyncStorage/MMKV via a small store (Zustand
  or plain React context — builder's choice).
- **Styling:** React Native `StyleSheet` with a theme tokens file mirroring the
  web's CSS variables (`paper`, `paper-deep`, `ink`, `muted`, `accent`,
  `accent-soft`, `gold`, `rule`). No Tailwind-for-RN or UI kit; the design is
  typographic and list-driven, and a kit would fight it.
- **Fonts:** `expo-font` loading Menbere (default), Sadiss, Brana for lyrics
  and headings; Noto Sans Ethiopic for UI chrome (matches web).
- **Builds and distribution:** EAS Build + EAS Submit for store builds; EAS
  Update for over-the-air JS updates. Store listing work (screenshots,
  descriptions, privacy labels) is a delivery task, not design.

Two native apps were considered and rejected: one developer, a TypeScript
codebase, no platform-specific capability needs (no audio engine, widgets,
CarPlay). Expo gets both stores from one codebase and shares code with the web
app.

### Where the code lives (my call — the one structural decision)

The mobile app goes **in the same repository** as the web app, with the
shared pure-TypeScript logic extracted to a package both consume:

```
lyriqa/
  package.json            # root = web app; gains workspaces: ["packages/core"] ONLY
  src/ …                  # Next.js web app, unchanged location
  packages/
    core/                 # @lyriqa/core — pure TS, zero runtime deps
      lyrics.ts           # parseLyrics, numberVerses, chunkSections (moved from src/lib)
      translit.ts         # translit, normalizeForSearch, skeleton (moved from src/lib)
      section-types.ts    # STATIC_SECTION_TYPES + platform-neutral sectionDisplay
      api-types.ts        # TypeScript types for /api/v1 DTOs, derived from src/lib/api/dto.ts
  mobile/                 # Expo app — its OWN package.json + lockfile, NOT a root workspace
    app/                  # Expo Router routes
    src/                  # components, api client, stores, theme
```

Why one repo: the lyrics grammar and transliteration are the heart of both
clients and must not drift. A change to the parser lands in one PR with its
tests and both consumers.

Why `mobile/` is **not** a root workspace: the web build and deploy must stay
untouched (anti-goal). If `mobile` were a root workspace, Vercel's `npm ci`
would install React Native and Expo for every web deploy and risk hoisting a
second `react` next to the web's `react@19.3.0`. Instead `mobile/` is a
standalone npm project with its own lockfile that depends on the shared code
as `"@lyriqa/core": "file:../packages/core"` (Metro resolves the symlink;
Expo supports this since SDK 50). The root gains one tiny workspace,
`packages/core`, which has zero dependencies, so the web install is
effectively unchanged.

Why a `core` package rather than Metro reaching into `../src`: cross-root
file imports are fragile and leak the web app's `react`/Next imports (e.g.
`sections.ts` uses React's `cache`). `core` has **zero** runtime dependencies
as a rule, enforced by its `package.json` having none and a test that imports
it under plain Node.

**Hard gate for phase 1:** the web app's `npm test`, `npm run typecheck`,
`next build`, and a Vercel preview deploy must all pass with the workspace
change before it merges. "Fix it only if it breaks" is not acceptable here.

### What moves into `core` and how the web adapts (my call)

- `lyrics.ts` and `translit.ts` move verbatim with their tests; `src/lib/`
  keeps one-line re-exports so no web import changes.
- `sections.ts` is split. The pure part — `STATIC_SECTION_TYPES`,
  `SectionTypeRow`, and a **platform-neutral** `sectionDisplay` returning
  `{ label, highlight, chorus, italic, bold, underline, indent, color }` —
  moves to core. The web's `src/lib/sections.ts` becomes a thin adapter that
  turns that into today's Tailwind class string, `rem` padding and
  `var(--color)` style (plus the React-`cache`d `getSectionTypes`). The web's
  rendered output must be byte-identical; existing tests plus a new adapter
  test prove it. This is the one web change beyond re-exports.
- `translit` moves because the app does use it locally: filtering
  favorites/recents and the A→Z artist list as you type, in Ge'ez or Latin,
  without a network call. Server search remains the only search over the
  catalog.

### API contract the app depends on

All from the existing `/api/v1` (see `docs/api/openapi.yaml`). **One small
API change is required** (my call): `GET /artists` gains an optional
`type=SINGER|CHOIR` filter so the app can show Singers and Choirs as separate
browse lists without downloading every artist. It is a one-line `where`
addition plus zod param plus test, done as part of phase 1 in the web
codebase. Everything else is client-side: the A→Z filter on artist/album
lists works over the pages already loaded (the catalog is a few hundred
artists and albums; pages of 50 are CDN-cached), and once the user types two
or more characters the list switches to `/search` results for that type.

| Screen | Endpoint |
|---|---|
| Search (home) | `GET /search?q=` → `{ songs[], artists[], albums[] }` |
| Songs list | `GET /songs?cursor&limit&language&category&artist&album` |
| Song | `GET /songs/{slug}` → body (markup) when `lyricsVisible`, metadata, categories, `youtubeUrl`, `sourceUrl` |
| Artists | `GET /artists?cursor`, `GET /artists/{slug}` → albums + songs |
| Albums | `GET /albums?cursor`, `GET /albums/{slug}` → track list |
| Categories | `GET /categories` (grouped) |
| Languages | `GET /languages` |

One **recommended** API addition, small and non-blocking: `GET /section-types`
returning the section type registry (slug, names, styling flags). Today that
list is static in both codebases (`STATIC_SECTION_TYPES`); the web app has a
TODO to move it to a DB table so admins can define custom section types. When
that lands, the app must fetch it rather than ship it. The app is built to
**start from the bundled static list and overlay the fetched one**, so the
endpoint can land whenever the DB table does. The endpoint itself is out of
scope for the mobile plan but noted here so the API side knows.

Client behaviour the API's hardening expects: debounce search at ~250 ms and
skip queries under 2 characters (the API returns empty anyway); rely on
`Cache-Control` and TanStack's `staleTime` (5 min catalog, 1 min search) —
the API does not emit ETags, so there is no conditional revalidation; on 429
read `Retry-After` and back off, never retry-storm; show a friendly
offline/error state with retry.

**Known risk — shared IPs.** Limits are per IP (120 reads/min, 30
search/min). Carrier NAT and a church's Wi-Fi put many phones behind one
address, so a congregation searching at once could trip the search limit.
v1 accepts this: CDN caching absorbs repeated reads, the app debounces hard
and backs off politely, and the API design already reserves an app-key tier
for raised limits as the lever if real usage shows 429s. The app's error state
for 429 says "busy, try again in a moment" rather than looking broken. The
builder adds a client header `X-Lyriqa-Client: mobile/<version>` so API logs
can tell app traffic from web traffic when tuning limits.

### Offline and storage bounds (my call)

- Persisted query cache (songs, artists, albums, lists) is bounded by **age
  and count**: entries older than 30 days or beyond the most recent 300
  songs are evicted; list pages expire after 24 hours.
- **Favorites are pinned**: a favorited song's detail is stored outside the
  evictable cache and refreshed whenever it is opened online. Favorites
  therefore always open offline.
- Recents keep the last 50 song summaries.
- Settings → "Clear cache" empties the evictable cache only; favorites and
  settings survive.

### Fonts (my call)

- Source the **original `.ttf` files from font.et** for Menbere, Sadiss and
  Brana (same SIL OFL faces the web ships as `.woff2`). Converting the woff2
  files is the fallback only; OFL's reserved-font-name clause makes shipping
  a re-encoded file under the original name a grey area, and the originals
  are freely available.
- Bundle Menbere **Regular and Bold** as static files (Android cannot pick
  weights from a variable font); Sadiss and Brana ship single-weight. UI
  chrome uses Noto Sans Ethiopic Regular/Medium via the `@expo-google-fonts`
  package.

### UI strings (my call)

- The app uses `i18next` + `react-i18next` with the ICU plugin so the web's
  `messages/{am,en}.json` load unchanged (same `{count}`-style messages). The
  web files are the source of truth for shared keys and are copied into the
  app bundle at build time by a tiny script, never edited from the mobile
  side.
- Mobile-only strings (reader toolbar, lyrics-unavailable notice, settings,
  offline states) live in `mobile/src/i18n/{am,en}.json` as a separate
  namespace. The web files are not touched by this project.
- Language follows the device locale (am → Amharic, anything else → English)
  with an in-app override.

### Store accounts and identifiers (owner dependency)

Phases 1–5 need nothing from outside the repo. Phase 6 needs:

- An **Apple Developer** account (Team ID) and a **Google Play Console**
  account, for EAS Submit and for the deep-link association files
  (`apple-app-site-association` needs the Team ID; `assetlinks.json` needs the
  Android signing key's SHA-256, which EAS generates).
- Identifiers (my call unless overridden): iOS bundle ID and Android package
  `com.tibeblabs.lyriqa`; app name "Lyriqa · ሊሪቃ"; URL scheme `lyriqa`.

If the accounts are not ready when phase 6 arrives, everything is prepared
(config, assets, association files with placeholders) and the final submit
step waits.

### Screens (what gets built)

Tabs along the bottom: **Search**, **Browse**, **Library**, **Settings**.

1. **Search (home tab).** Search field focused on launch with keyboard up.
   Below it, before typing: recent songs (device) and favorites shortcuts.
   While typing: results grouped Songs / Artists / Albums, each row showing
   Ge'ez title + Latin title + artist, `lyricsVisible: false` songs marked
   with a small "lyrics unavailable" badge. Empty states in am/en.
2. **Browse tab.** Entry list: Singers, Choirs, Albums, Categories, All songs,
   By language. Each opens a paged list (infinite scroll via `nextCursor`).
   Artist page: header (name, Latin name, type, image if any, bio), albums
   row, songs list. Album page: cover (or the web's generated placeholder
   look), year, artist link, numbered tracks. Category page: songs in that
   category.
3. **Song screen** (reached from anywhere). Title (Ge'ez), Latin title,
   artist → album → year line, language and category chips. Then the lyrics:
   sections rendered via `@lyriqa/core`'s `parseLyrics` + `numberVerses` +
   `sectionDisplay`, mapping the web's classes to RN styles (chorus boxed
   with accent left bar on deep-paper, italic/bold/underline flags, indent
   levels, colored labels, "ቁጥር 2 · Verse 2" kickers). Reader toolbar: text
   size −/+, font picker (Menbere/Sadiss/Brana), keep-awake toggle, favorite
   toggle, share (web URL). Footer: "Watch on YouTube" when `youtubeUrl`,
   source credit when `sourceUrl`, and the single "Suggest a correction →
   lyriqa.tibeblabs.com" link. When `lyricsVisible` is false: metadata plus a
   calm notice that the lyrics aren't available in Lyriqa, with the YouTube
   link if present.
4. **Library tab.** Favorites and Recent lists (device-local). Favorites are
   stored by slug plus a cached summary so the list renders offline.
5. **Settings tab.** UI language (System / አማርኛ / English), default reader
   font, default text size, keep screen awake default, clear cache, about
   (version, licenses, link to site, AGPL notice).

Visual direction is the web app's: paper background, ink text, thin `rule`
dividers, uppercase small-tracking section labels, no cards-with-shadows.
The builder should screenshot the web song page and match it, not reinvent.

### Deep links

- Universal links / App Links for `lyriqa.tibeblabs.com/songs/*`,
  `/artists/*`, `/albums/*` → the matching app screen; also a custom scheme
  `lyriqa://`. The web side needs `apple-app-site-association` and
  `assetlinks.json` served from the Next.js `public/` folder — a small web
  change that lands with this project.

### Quality bar

- Unit tests for `@lyriqa/core` move with the code (existing `lyrics.test.ts`,
  `translit.test.ts`) and keep passing from both the root and the package.
- Mobile: component tests (React Native Testing Library) for the lyrics
  renderer against fixture bodies covering every section type, custom
  sections, repeats, ordinals, and hidden lyrics; a test for the API client's
  envelope/error handling and 429 backoff; snapshot-free.
- Manual checklist before store submission: Amharic rendering on an older
  Android device, dynamic-type/large font on iOS, offline re-open, deep link
  from Messages/WhatsApp, rate-limit behaviour with airplane-mode toggling.
- CI: the root test job also runs `packages/core` and `mobile` unit tests and
  `tsc` for both. EAS builds are manual triggers, not per-PR.

## Delivery phases

1. **Shared core + API filter.** Create `packages/core`, move
   parser/translit/section display + types, re-export from `src/lib`, root
   workspace for `packages/core` only, CI runs its tests. Add
   `GET /artists?type=`. Web app behaviour identical (its tests prove it);
   hard gate: typecheck, build, and a Vercel preview deploy pass.
2. **App skeleton.** Expo app in `mobile/`, theme tokens, fonts loaded,
   tabs + Expo Router, API client with envelope handling, TanStack Query with
   persistence, am/en strings wired to the web's message files.
3. **Find.** Search screen with debounce, grouped results, recents.
4. **Read.** Song screen with the lyrics renderer, reader toolbar, favorites,
   keep-awake, hidden-lyrics state, share.
5. **Browse.** Artists/albums/categories/songs lists and detail screens with
   cursor pagination.
6. **Ship-ready.** Deep links (+ web association files), settings, about,
   offline/error states, app icon + splash in the brand, EAS project config,
   store metadata checklist, manual QA on devices.

Each phase is a PR against `main`. Phases 3–5 are independent once 2 lands.

## Left to the builder

- Exact Expo SDK version (latest stable at build time), state library
  (Zustand vs context), storage (AsyncStorage vs MMKV), query persister.
- Component structure, file layout inside `mobile/`, theme token naming.
- Search debounce timing, list page sizes (≤ 50), cache TTLs within the ranges
  above.
- App icon and splash execution within the brand (paper + red mark).
- The copy script that pulls `messages/*.json` into the app bundle.
