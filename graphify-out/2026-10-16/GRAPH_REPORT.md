# Graph Report - lyriqa  (2026-10-16)

## Corpus Check
- 115 files · ~47,188 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 566 nodes · 854 edges · 45 communities (34 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `87efe5df`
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

## God Nodes (most connected - your core abstractions)
1. `Global Constraints` - 17 edges
2. `compilerOptions` - 16 edges
3. `parseLyrics()` - 15 edges
4. `normalizeForSearch()` - 15 edges
5. `buildSearchText()` - 14 edges
6. `requireAdmin()` - 12 edges
7. `slugify()` - 11 edges
8. `Mezmur — Public Lyrics Website (wikimezmur.org redesign)` - 11 edges
9. `main()` - 10 edges
10. `Sketch 001: Design Language` - 10 edges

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

## Communities (45 total, 11 thin omitted)

### Community 0 - "Admin CRUD Pages"
Cohesion: 0.06
Nodes (24): metadata, metadata, metadata, metadata, AlbumPage(), ArtistPage(), HomePage(), generateMetadata() (+16 more)

### Community 1 - "Scraped Data Import & Admin Forms"
Cohesion: 0.11
Nodes (23): metadata, ArtistForm(), Cat, CategoryManager(), DiffView(), splitLines(), ReviewButtons(), SongForm() (+15 more)

### Community 2 - "Design Language & Ethiopic Fonts"
Cohesion: 0.06
Nodes (41): Design Language HTML Sketch, Variant A: Zema Poster (Ethio-jazz record-sleeve), Variant B: Midnight Vinyl (dark, reverential), Variant C: Kitab (radical typographic minimalism), Elegant Font HTML Sketch, Abba Garima Font (ancient gospel-manuscript, OFL), Brana Font (warm refined manuscript text, OFL), Ethiopic Sadiss Font (traditional hymn-book face, OFL) (+33 more)

### Community 3 - "TypeScript Config"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 4 - "Search & Artist Browsing"
Cohesion: 0.10
Nodes (28): ARTISTS, CATEGORIES, SeedAlbum, SeedArtist, SeedSong, main(), prisma, args (+20 more)

### Community 5 - "Runtime Dependencies"
Cohesion: 0.09
Nodes (22): @anthropic-ai/sdk, bcryptjs, dotenv, cleanup(), jose, next, next-intl, dependencies (+14 more)

### Community 6 - "Lyrics Display & Section Editor"
Cohesion: 0.10
Nodes (29): apply(), candidates(), client, dry, Labeling, prisma, prompt(), rebuild() (+21 more)

### Community 7 - "Root Layout, Badges & Font Settings"
Cohesion: 0.07
Nodes (25): AppConfig, next-intl, metadata, sans, serif, NoLyricsBadge(), TypeBadge(), FONTS (+17 more)

### Community 8 - "Dev Dependencies"
Cohesion: 0.06
Nodes (30): devDependencies, @playwright/test, prisma, tailwindcss, @tailwindcss/turbopack, tsx, @types/bcryptjs, @types/node (+22 more)

### Community 9 - "Favorites & Song Actions"
Cohesion: 0.20
Nodes (18): CollectionBlock(), FavoritesInner(), SongSummary, useSongSummaries(), applySize(), SIZES, SongActions(), Collection (+10 more)

### Community 10 - "Wikimezmur Scraper"
Cohesion: 0.16
Nodes (19): args, clean(), DELAY_MS, extractPoem(), extractTag(), fetchCached(), headingSegments(), htmlToLyrics() (+11 more)

### Community 11 - "Admin Auth & Login"
Cohesion: 0.18
Nodes (13): AdminLayout(), LoginForm(), metadata, AdminNav(), HREFS, login(), LoginState, logout() (+5 more)

### Community 12 - "Contribution Form & Validation"
Cohesion: 0.17
Nodes (11): ContributeForm(), Prefill, hits, rateLimited(), submitContribution(), SubmitState, LANGUAGES, SubmissionFields (+3 more)

### Community 13 - "Haiku Section Enrichment Script"
Cohesion: 0.11
Nodes (18): Global Constraints, Mezmur Lyrics Website Implementation Plan, Task 10: Favorites page + presentation mode + print, Task 11: Contribute flow, Task 12: Admin auth, Task 13: Admin panel — queue, diff review, approve/reject, Task 14: Admin content CRUD, Task 15: Bilingual chrome toggle (+10 more)

### Community 14 - "Database Seeding"
Cohesion: 0.13
Nodes (14): `/admin/categories` (group-centric rework), `/admin/categories/[id]` (new — category detail page), Admin UI, Category Groups — Design, Data model, Decisions (from brainstorming), Error handling, Migration & seed (+6 more)

### Community 15 - "Admin Submissions Page"
Cohesion: 0.17
Nodes (11): Category Groups Implementation Plan, Global Constraints, Self-Review Notes, Task 1: Schema + migration with Theme backfill, Task 2: Seed groups (ቅኝት / ምት / ዘውግ) and seed-script update, Task 3: Server actions for groups and membership, Task 4: Remove category assignment from the song form, Task 5: Group-centric admin categories page (+3 more)

### Community 34 - "Mezmur — Public Lyrics Website (wikimezmur.org redesign)"
Cohesion: 0.17
Nodes (11): Contribution & admin, Data model (Prisma / Postgres), Decisions (user-confirmed), Error handling & testing, i18n, Mezmur — Public Lyrics Website (wikimezmur.org redesign), Out of scope (v1), Presentation mode (+3 more)

### Community 35 - "page.tsx"
Cohesion: 0.36
Nodes (6): ArtistsPage(), SongsPage(), ListControls(), parsePageSize(), Pager(), parsePage()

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
Cohesion: 0.29
Nodes (6): Content & licensing note, Development, Features, Lyriqa · ሊሪቃ, Stack, Tests

### Community 40 - "Sketch 002: Elegant Font"
Cohesion: 0.33
Nodes (5): Design Question, How to View, Sketch 002: Elegant Font, Variants (side-by-side cards), What to Look For

## Knowledge Gaps
- **216 isolated node(s):** `SKETCH`, `next-intl`, `withNextIntl`, `nextConfig`, `name` (+211 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `InstantSearch()` connect `Root Layout, Badges & Font Settings` to `Admin CRUD Pages`, `Search & Artist Browsing`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Why does `SectionHeading()` connect `Admin CRUD Pages` to `Favorites & Song Actions`, `Search & Artist Browsing`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **What connects `SKETCH`, `next-intl`, `withNextIntl` to the rest of the system?**
  _216 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Admin CRUD Pages` be split into smaller, more focused modules?**
  _Cohesion score 0.06312098188194039 - nodes in this community are weakly interconnected._
- **Should `Scraped Data Import & Admin Forms` be split into smaller, more focused modules?**
  _Cohesion score 0.1126984126984127 - nodes in this community are weakly interconnected._
- **Should `Design Language & Ethiopic Fonts` be split into smaller, more focused modules?**
  _Cohesion score 0.05647840531561462 - nodes in this community are weakly interconnected._
- **Should `TypeScript Config` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._