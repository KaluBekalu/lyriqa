# Mezmur — Public Lyrics Website (wikimezmur.org redesign)

Date: 2026-10-15
Status: Approved by user

## Purpose

A clean, typography-first public lyrics database for Ethiopian/Eritrean Christian
mezmur (hymns) in Amharic, Tigrinya, and Afaan Oromoo. It keeps wikimezmur.org's
proven information architecture (Artist → Album → Song, thematic categories,
community submissions) and replaces its dated MediaWiki UI with a modern,
human-feeling design plus a real contribution/approval pipeline.

Research basis (wikimezmur.org, fetched 2026-10-15): ~4,150 lyrics, 452 albums,
284 artists; sections for gospel singers, choirs, classics, church directory;
song pages show artist/album/year/track/duration with related-songs sidebars;
no audio player, no interaction features; submission is via bare wiki forms.

## Decisions (user-confirmed)

- **Seed data:** hand-created sample content (~10 artists, ~12 albums, ~40 songs).
  Seed lyrics are original hymn-style Amharic text, NOT copied copyrighted works.
- **Contributors:** no account required for v1; schema designed so contributor
  accounts can be added later (nullable `userId` on submissions).
- **Features in v1:** smart search (Ge'ez + Latin transliteration), favorites &
  collections (localStorage), presentation mode, audio/media links.
- **Stack:** Next.js App Router, Prisma + Postgres, Tailwind, custom admin auth
  (jose session cookie + bcryptjs) — same stack as the user's `bete`/`auth` projects.
- **Visual direction:** "Hymnal / editorial" — paper cream background (#FAF6EF
  family), Noto Serif Ethiopic for lyrics/headings, Noto Sans Ethiopic for UI,
  deep manuscript-red accent, thin rules instead of shadows, list-driven layouts.
  Explicitly avoid the generic "AI template" look: no gradients, no glassmorphism,
  no shadowed card grids, no default-Inter styling.

## Data model (Prisma / Postgres)

- `Artist`: id, slug, name (Ge'ez), nameLatin, type enum (SINGER | CHOIR),
  bio?, imageUrl?, timestamps.
- `Album`: id, slug, title, titleLatin?, year?, coverUrl?, artistId → Artist.
- `Song`: id, slug, title, titleLatin?, body (plain text; blank-line-separated
  stanzas; a stanza starting with `[chorus]` marks the chorus), language enum
  (AM | TI | OM), trackNo?, durationSec?, youtubeUrl?, artistId → Artist,
  albumId? → Album, searchText (normalized Latin transliteration of
  title+body+artist for search), timestamps.
- `Category`: id, slug, name, nameLatin. `SongCategory` join (many-to-many).
- `Submission`: id, kind enum (NEW_SONG | CORRECTION), status enum
  (PENDING | APPROVED | REJECTED), contributorName?, contributorEmail?,
  payload Json (proposed fields), songId? → Song (for corrections),
  userId? (string, no FK yet — future contributor accounts), adminNote?,
  createdAt, reviewedAt?.
- `AdminUser`: id, email unique, passwordHash, name.

Slugs are Latin, URL-safe, unique per table. Song URLs are flat (`/songs/[slug]`)
rather than wikimezmur's nested artist/album/song paths; artist and album pages
provide the hierarchy.

## Public pages

- `/` — search hero, recent additions list, browse entry points (artists, choirs,
  categories, languages), site stats.
- `/songs` — all songs, filterable by language and category.
- `/songs/[slug]` — the core page. Typeset lyrics (serif, generous leading;
  chorus stanzas styled distinctly with red rule + indent); metadata block
  (artist, album, year, track, duration); YouTube embed when present; related
  songs (same album, same artist); actions: favorite, presentation mode, print,
  share (copy link), "suggest a correction" (prefilled contribute form).
- `/artists`, `/artists/[slug]` — directory (filter singers/choirs); artist page
  lists albums chronologically with cover art and tracklists.
- `/albums/[slug]` — album page with tracklist.
- `/categories/[slug]` — songs by theme.
- `/contribute` — new-song submission form (artist, album optional, title,
  language, lyrics, YouTube link, contributor name/email optional). Correction
  mode pre-fills from an existing song. Server-side validation; success state
  explains the review process.
- `/favorites` — favorites and user-built collections, localStorage-backed,
  collections shareable via URL-encoded song-slug lists.
- `/search?q=` — full search results (songs, artists, albums).

## Search

Instant-as-you-type (debounced API route). A deterministic transliteration
module maps Ethiopic syllables to Latin (e.g. እዩልኝ → eyulign). On write,
songs store normalized `searchText`; on query, input is normalized the same
way (Ge'ez input gets transliterated, Latin input lowercased), then matched
with Postgres ILIKE/`contains` across searchText, titles, and artist names.
This makes "eyulign" find "እዩልኝ" and vice versa. Unit-tested.

## Presentation mode

`/songs/[slug]/present` — full-screen, near-black-on-paper giant type, one
stanza per screen, arrow-key/click navigation, font-size controls, Esc to exit.
Also a print stylesheet on the song page.

## Contribution & admin

- Public submissions create `Submission` rows (PENDING). Honeypot field +
  minimal rate limiting for spam.
- `/admin` — login (email/password, jose-signed httpOnly session cookie,
  bcryptjs hashes; middleware-guarded routes).
- `/admin` dashboard: pending queue front and center, counts/stats.
- Submission detail: NEW_SONG shows formatted preview and editable fields;
  CORRECTION shows side-by-side diff against the current song. Approve
  publishes (creates song + missing artist/album, or applies the edit);
  reject stores an admin note.
- Content management: CRUD for songs, artists, albums, categories.
- Admin user seeded via seed script (credentials from env).

## i18n

UI chrome bilingual Amharic/English via next-intl (same pattern as `bete`).
Content language is a per-song field (AM/TI/OM) used for filtering, not UI locale.

## Error handling & testing

- Server-side validation on all mutations; friendly inline form errors.
- 404s for unknown slugs; empty states designed (not blank pages).
- Unit tests (Vitest) for the transliteration/normalization module and the
  submission approve/apply logic. Manual end-to-end verification of the
  search, contribute → approve → publish, and presentation flows before done.

## Out of scope (v1)

Contributor accounts, audio hosting/player, store/marketplace, church
directory, comments, scraping wikimezmur content.
