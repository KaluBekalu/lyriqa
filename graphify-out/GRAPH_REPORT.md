# Graph Report - lyriqa  (2026-10-22)

## Corpus Check
- 150 files · ~76,087 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 808 nodes · 1273 edges · 65 communities (45 shown, 20 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6e8e52e1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Admin CRUD Pages
- Scraped Data Import & Admin Forms
- Design Language & Ethiopic Fonts
- TypeScript Config
- Search & Artist Browsing
- Runtime Dependencies
- Lyrics Display & Section Editor
- Root Layout, Badges & Font Settings
- Dev Dependencies
- Favorites & Song Actions
- Wikimezmur Scraper
- Admin Auth & Login
- Contribution Form & Validation
- Haiku Section Enrichment Script
- Database Seeding
- Admin Submissions Page
- Middleware
- Sketch Screenshot Tests
- Next.js Config
- Agent Rules Doc
- Playwright Config
- File Icon
- Globe Icon
- Next.js Logo
- Vercel Logo
- Window Icon
- Session Cookie Constant
- Mezmur — Public Lyrics Website (wikimezmur.org redesign)
- page.tsx
- UI Chrome i18n (next-intl) — Design
- File Structure
- Lyriqa — session handoff
- Lyriqa · ሊሪቃ
- Sketch 002: Elegant Font
- AGENTS.md
- Lyric Section Markup — Design
- Dynamic Song Languages — Design
- YouTube Link Discovery Report
- enrich-sections.ts
- Global Constraints
- seed.ts
- Global Constraints
- Global Constraints
- db.ts
- Open-source governance for Lyriqa
- PULL_REQUEST_TEMPLATE.md
- contentType
- size
- contentType
- size
- contentType
- size
- contentType
- size

## God Nodes (most connected - your core abstractions)
1. `requireAdmin()` - 18 edges
2. `normalizeForSearch()` - 17 edges
3. `Global Constraints` - 17 edges
4. `parseLyrics()` - 16 edges
5. `compilerOptions` - 16 edges
6. `stripSectionHeaders()` - 15 edges
7. `slugify()` - 15 edges
8. `buildSearchText()` - 14 edges
9. `Lyric Section Markup — Design` - 14 edges
10. `Dynamic Song Languages — Design` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Hymnal/Editorial Visual Direction` --semantically_similar_to--> `Illuminated Manuscript Design Language`  [INFERRED] [semantically similar]
  docs/superpowers/specs/2026-10-15-mezmur-design.md → .planning/sketches/MANIFEST.md
- `Transliteration Module (translit, normalizeForSearch, skeleton)` --semantically_similar_to--> `Smart Search (Ge'ez + Latin transliteration)`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-10-15-mezmur.md → README.md
- `Contribution & Admin Approval Pipeline` --semantically_similar_to--> `Contribution & Admin Flow Spec`  [INFERRED] [semantically similar]
  README.md → docs/superpowers/specs/2026-10-15-mezmur-design.md
- `Admin Panel (/admin)` --semantically_similar_to--> `Contribution & Admin Flow Spec`  [INFERRED] [semantically similar]
  README.md → docs/superpowers/specs/2026-10-15-mezmur-design.md
- `Presentation Mode (full-screen stanza-per-screen)` --conceptually_related_to--> `Mezmur Design Spec`  [INFERRED]
  README.md → docs/superpowers/specs/2026-10-15-mezmur-design.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Design Language Sketch Variants (A, B, C)** — _planning_sketches_001_design_language_readme_md_variant_a_zema_poster, _planning_sketches_001_design_language_readme_md_variant_b_midnight_vinyl, _planning_sketches_001_design_language_readme_md_variant_c_kitab, _planning_sketches_001_design_language_index_html_design_language_sketch [EXTRACTED 1.00]
- **Ethiopic Font Candidates (font.et, OFL-licensed)** — _planning_sketches_002_elegant_font_readme_md_menbere, _planning_sketches_002_elegant_font_readme_md_waldba_jiret, _planning_sketches_002_elegant_font_readme_md_abba_garima, _planning_sketches_002_elegant_font_readme_md_ethiopic_sadiss, _planning_sketches_002_elegant_font_readme_md_brana [EXTRACTED 1.00]
- **Core Project Specification Trio (spec, plan, readme)** — docs_superpowers_specs_2026_10_15_mezmur_design_md_spec, docs_superpowers_plans_2026_10_15_mezmur_md_implementation_plan, readme_md_lyriqa [INFERRED 0.85]

## Communities (65 total, 20 thin omitted)

### Community 0 - "Admin CRUD Pages"
Cohesion: 0.06
Nodes (38): metadata, AlbumPage(), generateMetadata(), ArtistPage(), metadata, sans, serif, siteJsonLd (+30 more)

### Community 1 - "Scraped Data Import & Admin Forms"
Cohesion: 0.17
Nodes (15): APPLY, args, Confidence, extractVideoResults(), fetchCached(), FoundLink, LIMIT, main() (+7 more)

### Community 2 - "Design Language & Ethiopic Fonts"
Cohesion: 0.06
Nodes (41): Design Language HTML Sketch, Variant A: Zema Poster (Ethio-jazz record-sleeve), Variant B: Midnight Vinyl (dark, reverential), Variant C: Kitab (radical typographic minimalism), Elegant Font HTML Sketch, Abba Garima Font (ancient gospel-manuscript, OFL), Brana Font (warm refined manuscript text, OFL), Ethiopic Sadiss Font (traditional hymn-book face, OFL) (+33 more)

### Community 3 - "TypeScript Config"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 4 - "Search & Artist Browsing"
Cohesion: 0.08
Nodes (51): main(), args, DRY, main(), prisma, Scraped, VISIBLE, ArtistForm() (+43 more)

### Community 5 - "Runtime Dependencies"
Cohesion: 0.05
Nodes (40): @anthropic-ai/sdk, bcryptjs, dotenv, cleanup(), jose, next, next-intl, dependencies (+32 more)

### Community 6 - "Lyrics Display & Section Editor"
Cohesion: 0.11
Nodes (29): GET(), PresentPage(), LyricsBody(), bodyToSections(), EditorSection, ETH_DIGITS, LyricsEditor(), makeSection() (+21 more)

### Community 7 - "Root Layout, Badges & Font Settings"
Cohesion: 0.13
Nodes (15): AppConfig, next-intl, FONTS, FontSetting(), HeaderSearch(), LocaleToggle(), OTHER, SHORT (+7 more)

### Community 8 - "Dev Dependencies"
Cohesion: 0.09
Nodes (23): devDependencies, @playwright/test, prisma, tailwindcss, @tailwindcss/turbopack, tsx, @types/bcryptjs, @types/node (+15 more)

### Community 9 - "Favorites & Song Actions"
Cohesion: 0.20
Nodes (18): CollectionBlock(), FavoritesInner(), SongSummary, useSongSummaries(), applySize(), SIZES, SongActions(), Collection (+10 more)

### Community 10 - "Wikimezmur Scraper"
Cohesion: 0.16
Nodes (19): args, clean(), DELAY_MS, extractPoem(), extractTag(), fetchCached(), headingSegments(), htmlToLyrics() (+11 more)

### Community 11 - "Admin Auth & Login"
Cohesion: 0.17
Nodes (14): AdminLayout(), metadata, LoginForm(), metadata, AdminNav(), HREFS, login(), LoginState (+6 more)

### Community 12 - "Contribution Form & Validation"
Cohesion: 0.09
Nodes (24): AdminSongEditPage(), SubmissionDetailPage(), ContributePage(), DiffView(), splitLines(), ReviewButtons(), BackButton(), ContributeForm() (+16 more)

### Community 13 - "Haiku Section Enrichment Script"
Cohesion: 0.11
Nodes (18): Global Constraints, Mezmur Lyrics Website Implementation Plan, Task 10: Favorites page + presentation mode + print, Task 11: Contribute flow, Task 12: Admin auth, Task 13: Admin panel — queue, diff review, approve/reject, Task 14: Admin content CRUD, Task 15: Bilingual chrome toggle (+10 more)

### Community 14 - "Database Seeding"
Cohesion: 0.12
Nodes (15): `/admin/categories` (group-centric rework), `/admin/categories/[id]` (new — category detail page), Admin UI, Amendment (2026-10-16, post-UAT): card-based group drill-down, Category Groups — Design, Data model, Decisions (from brainstorming), Error handling (+7 more)

### Community 15 - "Admin Submissions Page"
Cohesion: 0.17
Nodes (11): Category Groups Implementation Plan, Global Constraints, Self-Review Notes, Task 1: Schema + migration with Theme backfill, Task 2: Seed groups (ቅኝት / ምት / ዘውግ) and seed-script update, Task 3: Server actions for groups and membership, Task 4: Remove category assignment from the song form, Task 5: Group-centric admin categories page (+3 more)

### Community 34 - "Mezmur — Public Lyrics Website (wikimezmur.org redesign)"
Cohesion: 0.17
Nodes (11): Contribution & admin, Data model (Prisma / Postgres), Decisions (user-confirmed), Error handling & testing, i18n, Mezmur — Public Lyrics Website (wikimezmur.org redesign), Out of scope (v1), Presentation mode (+3 more)

### Community 35 - "page.tsx"
Cohesion: 0.15
Nodes (18): AdminCategoryDetailPage(), GET(), SONG_SELECT, SongHit, ArtistsPage(), generateMetadata(), SongsPage(), ListControls() (+10 more)

### Community 36 - "UI Chrome i18n (next-intl) — Design"
Cohesion: 0.18
Nodes (10): Architecture, Decisions, Error handling, Goal, Locale switching, Message organization, Migration sweep, Testing (+2 more)

### Community 37 - "File Structure"
Cohesion: 0.20
Nodes (9): File Structure, Global Constraints, Task 1: next-intl wiring + message scaffold + parity test, Task 2: setLocale action + LocaleToggle + SiteHeader integration, Task 3: Shared components sweep, Task 4: Public pages sweep, Task 5: Admin sweep, Task 6: Full verification + graph update (+1 more)

### Community 38 - "Lyriqa — session handoff"
Cohesion: 0.29
Nodes (6): Conventions that matter, Gotchas, Lyriqa — session handoff, Open threads, Run it, State of the data

### Community 39 - "Lyriqa · ሊሪቃ"
Cohesion: 0.06
Nodes (32): 1. Correction, 2. Warning, 3. Temporary Ban, 4. Permanent Ban, Attribution, Contributor Covenant Code of Conduct, Enforcement, Enforcement Guidelines (+24 more)

### Community 40 - "Sketch 002: Elegant Font"
Cohesion: 0.33
Nodes (5): Design Question, How to View, Sketch 002: Elegant Font, Variants (side-by-side cards), What to Look For

### Community 45 - "Lyric Section Markup — Design"
Cohesion: 0.13
Nodes (14): Admin, Data model, Design goals, Editor, Error handling, Lyric Section Markup — Design, Out of scope, Parser (+6 more)

### Community 46 - "Dynamic Song Languages — Design"
Cohesion: 0.14
Nodes (13): Admin, Data model, Decisions (from discussion), Display, Dynamic Song Languages — Design, Error handling, Migration (one, no data loss; --create-only + hand-edit), Out of scope (+5 more)

### Community 47 - "YouTube Link Discovery Report"
Cohesion: 0.14
Nodes (13): Extrapolation to Full Dataset, Files, High-Confidence Match Examples, Matching Algorithm, Next Steps, Notes, Performance, Placeholder Handling (+5 more)

### Community 48 - "enrich-sections.ts"
Cohesion: 0.23
Nodes (12): apply(), candidates(), client, dry, Labeling, prisma, prompt(), rebuild() (+4 more)

### Community 49 - "Global Constraints"
Cohesion: 0.18
Nodes (10): Global Constraints, Lyric Section Markup Implementation Plan, Self-Review Notes, Task 1: SectionType model, migration, seeds, server helper, Task 2: Grammar parser (TDD), Task 3: Editor round-trip + UI (TDD), Task 4: Renderer + CSS + call sites, Task 5: Search text stripping (+2 more)

### Community 50 - "seed.ts"
Cohesion: 0.29
Nodes (8): ARTISTS, CATEGORIES, CATEGORY_GROUPS, LANGUAGES, SeedAlbum, SeedArtist, SeedSong, prisma

### Community 51 - "Global Constraints"
Cohesion: 0.22
Nodes (8): Dynamic Song Languages Implementation Plan, Global Constraints, Self-Review Notes, Task 1: Schema, client, hand-written migration, seeds, helper, Task 2: Validation, submit payload, ContributeForm, Task 3: Review flow — inline approve-or-map, Task 4: Display sweep + /admin/languages, Task 5 (GATED — requires user-approved `prisma migrate reset`): apply + e2e

### Community 52 - "Global Constraints"
Cohesion: 0.25
Nodes (7): Category Groups Amendment Implementation Plan (card drill-down), Global Constraints, Self-Review Notes, Task A1: Creator/timestamp schema + stamping, Task A2: Group page + relocated song page, Task A3: Card-grid index, Task A4: E2E rewrite for the drill-down flow

### Community 53 - "db.ts"
Cohesion: 0.08
Nodes (15): metadata, AdminGroupPage(), AdminCategoriesPage(), metadata, metadata, Image(), Image(), Image() (+7 more)

### Community 54 - "Open-source governance for Lyriqa"
Cohesion: 0.22
Nodes (8): Branch protection (applied after the repo is public), CI pipeline, Decisions, Goal, Open-source governance for Lyriqa, Out of scope, Repository files, Vercel

### Community 55 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.40
Nodes (4): Checklist, How was it tested, What, Why

## Knowledge Gaps
- **348 isolated node(s):** `SKETCH`, `next-intl`, `withNextIntl`, `nextConfig`, `name` (+343 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `stripSectionHeaders()` connect `Search & Artist Browsing` to `enrich-sections.ts`, `Admin CRUD Pages`, `seed.ts`, `Lyrics Display & Section Editor`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **Why does `SectionHeading()` connect `Admin CRUD Pages` to `Favorites & Song Actions`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **What connects `SKETCH`, `next-intl`, `withNextIntl` to the rest of the system?**
  _348 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Admin CRUD Pages` be split into smaller, more focused modules?**
  _Cohesion score 0.06247086247086247 - nodes in this community are weakly interconnected._
- **Should `Design Language & Ethiopic Fonts` be split into smaller, more focused modules?**
  _Cohesion score 0.05647840531561462 - nodes in this community are weakly interconnected._
- **Should `TypeScript Config` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Should `Search & Artist Browsing` be split into smaller, more focused modules?**
  _Cohesion score 0.07506584723441616 - nodes in this community are weakly interconnected._