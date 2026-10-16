# Graph Report - .  (2026-10-16)

## Corpus Check
- Corpus is ~32,246 words - fits in a single context window. You may not need a graph.

## Summary
- 422 nodes · 708 edges · 34 communities (21 shown, 13 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.88)
- Token cost: 62,033 input · 0 output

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
- About Page
- Rights Page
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

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `parseLyrics()` - 15 edges
3. `normalizeForSearch()` - 15 edges
4. `buildSearchText()` - 14 edges
5. `main()` - 10 edges
6. `requireAdmin()` - 10 edges
7. `slugify()` - 10 edges
8. `BackButton()` - 9 edges
9. `skeleton()` - 8 edges
10. `Sketch 002: Elegant Ethiopic Font` - 8 edges

## Surprising Connections (you probably didn't know these)
- `Hymnal/Editorial Visual Direction` --semantically_similar_to--> `Illuminated Manuscript Design Language`  [INFERRED] [semantically similar]
  docs/superpowers/specs/2026-10-15-mezmur-design.md → .planning/sketches/MANIFEST.md
- `Transliteration Module (translit, normalizeForSearch, skeleton)` --semantically_similar_to--> `Smart Search (Ge'ez + Latin transliteration)`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-10-15-mezmur.md → README.md
- `Contribution & Admin Approval Pipeline` --semantically_similar_to--> `Contribution & Admin Flow Spec`  [INFERRED] [semantically similar]
  README.md → docs/superpowers/specs/2026-10-15-mezmur-design.md
- `Admin Panel (/admin)` --semantically_similar_to--> `Contribution & Admin Flow Spec`  [INFERRED] [semantically similar]
  README.md → docs/superpowers/specs/2026-10-15-mezmur-design.md
- `main()` --calls--> `buildSearchText()`  [EXTRACTED]
  prisma/seed.ts → src/lib/translit.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Design Language Sketch Variants (A, B, C)** — _planning_sketches_001_design_language_readme_md_variant_a_zema_poster, _planning_sketches_001_design_language_readme_md_variant_b_midnight_vinyl, _planning_sketches_001_design_language_readme_md_variant_c_kitab, _planning_sketches_001_design_language_index_html_design_language_sketch [EXTRACTED 1.00]
- **Ethiopic Font Candidates (font.et, OFL-licensed)** — _planning_sketches_002_elegant_font_readme_md_menbere, _planning_sketches_002_elegant_font_readme_md_waldba_jiret, _planning_sketches_002_elegant_font_readme_md_abba_garima, _planning_sketches_002_elegant_font_readme_md_ethiopic_sadiss, _planning_sketches_002_elegant_font_readme_md_brana [EXTRACTED 1.00]
- **Core Project Specification Trio (spec, plan, readme)** — docs_superpowers_specs_2026_10_15_mezmur_design_md_spec, docs_superpowers_plans_2026_10_15_mezmur_md_implementation_plan, readme_md_lyriqa [INFERRED 0.85]

## Communities (34 total, 13 thin omitted)

### Community 0 - "Admin CRUD Pages"
Cohesion: 0.06
Nodes (30): metadata, metadata, metadata, SubmissionDetailPage(), AlbumPage(), ArtistPage(), metadata, metadata (+22 more)

### Community 1 - "Scraped Data Import & Admin Forms"
Cohesion: 0.12
Nodes (27): args, DRY, main(), prisma, Scraped, VISIBLE, ArtistForm(), DiffView() (+19 more)

### Community 2 - "Design Language & Ethiopic Fonts"
Cohesion: 0.07
Nodes (34): Design Language HTML Sketch, Sketch 001: Design Language, Variant A: Zema Poster (Ethio-jazz record-sleeve), Variant B: Midnight Vinyl (dark, reverential), Variant C: Kitab (radical typographic minimalism), Elegant Font HTML Sketch, Abba Garima Font (ancient gospel-manuscript, OFL), Brana Font (warm refined manuscript text, OFL) (+26 more)

### Community 3 - "TypeScript Config"
Cohesion: 0.07
Nodes (28): dom, dom.iterable, esnext, **/*.mts, .next/dev/types/**/*.ts, next-env.d.ts, .next/types/**/*.ts, node_modules (+20 more)

### Community 4 - "Search & Artist Browsing"
Cohesion: 0.15
Nodes (21): GET(), SONG_SELECT, SongHit, ArtistsPage(), metadata, metadata, SearchPage(), LANGS (+13 more)

### Community 5 - "Runtime Dependencies"
Cohesion: 0.07
Nodes (26): @anthropic-ai/sdk, bcryptjs, dotenv, jose, next, dependencies, @anthropic-ai/sdk, bcryptjs (+18 more)

### Community 6 - "Lyrics Display & Section Editor"
Cohesion: 0.16
Nodes (17): GET(), PresentPage(), LyricsBody(), bodyToSections(), EditorSection, ETH_DIGITS, LyricsEditor(), makeSection() (+9 more)

### Community 7 - "Root Layout, Badges & Font Settings"
Cohesion: 0.10
Nodes (17): metadata, sans, serif, NoLyricsBadge(), TYPE, TypeBadge(), FONTS, FontSetting() (+9 more)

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
Cohesion: 0.23
Nodes (11): AdminLayout(), LoginForm(), metadata, login(), LoginState, logout(), createSession(), destroySession() (+3 more)

### Community 12 - "Contribution Form & Validation"
Cohesion: 0.21
Nodes (11): ContributeForm(), Prefill, hits, rateLimited(), submitContribution(), SubmitState, LANGUAGES, SubmissionFields (+3 more)

### Community 13 - "Haiku Section Enrichment Script"
Cohesion: 0.23
Nodes (12): apply(), candidates(), client, dry, Labeling, prisma, prompt(), rebuild() (+4 more)

### Community 14 - "Database Seeding"
Cohesion: 0.28
Nodes (7): ARTISTS, CATEGORIES, SeedAlbum, SeedArtist, SeedSong, main(), prisma

## Knowledge Gaps
- **136 isolated node(s):** `SKETCH`, `nextConfig`, `name`, `version`, `private` (+131 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `parseLyrics()` connect `Lyrics Display & Section Editor` to `Haiku Section Enrichment Script`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Why does `SectionHeading()` connect `Admin CRUD Pages` to `Favorites & Song Actions`, `Search & Artist Browsing`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Why does `InstantSearch()` connect `Root Layout, Badges & Font Settings` to `Admin CRUD Pages`, `Search & Artist Browsing`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **What connects `SKETCH`, `nextConfig`, `name` to the rest of the system?**
  _136 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Admin CRUD Pages` be split into smaller, more focused modules?**
  _Cohesion score 0.06240084611316764 - nodes in this community are weakly interconnected._
- **Should `Scraped Data Import & Admin Forms` be split into smaller, more focused modules?**
  _Cohesion score 0.11948790896159317 - nodes in this community are weakly interconnected._
- **Should `Design Language & Ethiopic Fonts` be split into smaller, more focused modules?**
  _Cohesion score 0.0748663101604278 - nodes in this community are weakly interconnected._