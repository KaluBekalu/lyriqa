# Lyriqa — session handoff

Community mezmur lyrics site (wikimezmur.org redesign). Next.js 16 / Prisma 7 /
Postgres / Tailwind v4. Full feature list in README.md.

## Run it

```bash
brew services start postgresql@16          # DB "lyriqa" on :5432 (user postgres/postgres)
npm run dev                                # or: npm run build && PORT=3077 npm run start
npx vitest run                             # 42 unit tests
npx playwright test e2e/flow.spec.ts       # 6 E2E tests (needs server on :3077)
```

Admin: http://localhost:3077/admin — admin@lyriqa.local / change-me-now (.env).
Postgres CLI: `/opt/homebrew/opt/postgresql@16/bin/psql -d lyriqa -U postgres`
(not on PATH). Docker Desktop is broken on this machine — that's why brew Postgres.

## State of the data

- 3,101 songs / 194 artists / 412 albums. ~3,060 scraped from wikimezmur
  (cache in `scraped/cache/`, importer `scripts/import-scraped.ts`), rest seeded.
- All lyrics publicly visible (owner's decision; rights page + takedown flow at
  /rights, per-song `lyricsVisible` kill-switch in admin).
- Chorus structure: 92% coverage. Detected via አዝ፦ markers + repetition
  analysis (src/lib/lyrics.ts) + a one-off Haiku batch labeling
  (`scripts/enrich-sections.ts`, report in `scraped/enrich-report.json`).

## Conventions that matter

- Lyrics body format: stanzas split by blank lines; `[chorus]` marker line
  starts a chorus; `(2x)`/`(፪x)` repeat suffixes. parseLyrics() handles አዝ፦
  variants, degenerate line-per-stanza bodies, and repetition-based chorus
  expansion — change it only with its tests.
- Search: `Song.searchText` = normalized transliteration + consonant skeleton
  (src/lib/translit.ts). Recompute via buildSearchText() whenever body/title
  changes. pg_trgm GIN indexes back all `contains` queries.
- Reader font setting (Menbere/Sadiss/Brana, self-hosted woff2) via
  `html[data-font]` + `--reader-font`; lyrics size via `html[data-lyrics-size]`.
- Amharic terms: verse = ቁጥር, chorus = አዝማች. No Claude attribution in commits.

## Gotchas

- Playwright globalTeardown shells out to tsx (its loader can't parse the
  generated Prisma client); teardown purges `e2e-` fixtures after each run.
- Next 16: `cacheComponents` disabled in next.config.ts; DB-backed list pages
  use `export const dynamic = "force-dynamic"`.
- Generated Prisma client lives in `src/generated/prisma` (gitignored) —
  run `npx prisma generate` after fresh clone/migrate.

## Open threads

- **Link prefetch storm (perf, not yet fixed).** A song page fires ~60
  `?_rsc=` prefetch requests on load: every `<Link>` prefetches when it scrolls
  into view and nothing sets `prefetch={false}`. Song page links: header nav (5),
  artist, album, one per category chip, one per album track, one per other
  album, present, contribute, rights, footer (4). They fire twice with different
  tokens (server render pass, then client router pass). Each is tiny (0.1–1.3 kB,
  only the static shell since pages are `force-dynamic`) but each is a Vercel
  serverless invocation, so it scales with traffic. Seen 2026-11-06 on
  /songs/endihu: 60 of 114 requests. Fix: `prefetch={false}` on list-style links
  (category chips in src/app/songs/[slug]/page.tsx, tracklist rows, other-album
  cards, SiteFooter, SongRow); keep default prefetch on SiteHeader nav and the
  artist/album links. Expect <10 prefetches per page afterwards. Not urgent at
  current traffic.

- 199 songs skipped by enrichment validation (165 "chorus >60%"), see report —
  could re-run with relaxed cap or Opus.
- Design-language sketches awaiting a verdict: `.planning/sketches/001` (Zema
  Poster / Midnight Vinyl / Kitab) — current look is "illuminated manuscript".
- Admin password change is manual (edit .env, delete AdminUser row, re-seed).
