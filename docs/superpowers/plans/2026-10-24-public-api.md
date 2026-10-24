# Lyriqa Public API (v1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A security-hardened public JSON API at `/api/v1/*` serving the Lyriqa catalog plus a moderated submissions write path.

**Architecture:** Route handlers inside the existing Next.js app, kept thin over a new `src/lib/api/` service layer (validated input → DTO out). A dedicated least-privilege Postgres role backs a second Prisma client for all API data access. Every response flows through one envelope/error wrapper.

**Tech Stack:** Next.js 16 route handlers, Prisma 7, zod, `@upstash/ratelimit` + `@upstash/redis`, Cloudflare Turnstile, vitest.

**Spec:** `docs/superpowers/specs/2026-10-24-public-api-design.md`

## Overview

A public, versioned API (`/api/v1/...`) that the future React Native app — or
anyone — can call to read the Lyriqa catalog and submit new songs or
corrections. It lives inside the existing Next.js app, so there is no new
server to run.

The ten tasks:

1. **Safe configuration** — the app checks its settings (like the database
   address) and fails with a clear message if one is missing, instead of
   silently connecting to the wrong database.
2. **A locked-down database account** — the API gets its own database user
   that can *only read* public tables and *only insert* submissions. Even a
   bug in the API code cannot touch admin passwords or contributor emails;
   the database itself refuses.
3. **One standard response format** — every answer looks the same, and errors
   never reveal internals an attacker could learn from.
4. **Rate limiting** — each visitor's IP gets a budget (e.g. 120 reads/minute,
   5 submissions/hour) so nobody can hammer the API or run up the Neon bill.
5. **Field whitelisting** — responses are built from explicit allow-lists,
   with tests proving sensitive data (emails, password hashes, hidden lyrics)
   can never appear in any response.
6. **Strict input checking** — every parameter is validated against tight
   rules; garbage input gets a clean "bad request", never a crash.
7. **The read endpoints** — songs, artists, albums, categories, languages;
   paginated and CDN-cached so most traffic never reaches the database.
8. **Search** — the website's search, plus a fix: hidden lyrics can no longer
   be reconstructed word-by-word through search probing.
9. **Submissions** — the one write endpoint, protected by a bot check
   (Cloudflare Turnstile), a hidden trap field, and the rate limit. Everything
   lands in the existing admin review queue; nothing publishes itself.
10. **Documentation and safety nets** — an API spec for client developers,
    security checks in CI, and a production setup checklist (Redis, Turnstile
    keys, spend alerts).

Each task is built test-first and committed separately, so work can stop or
roll back cleanly at any point. The sections that follow are the working
instructions for implementers.

## Global Constraints

- New runtime deps limited to `zod`, `@upstash/ratelimit`, `@upstash/redis` — pinned exact versions.
- No raw SQL in API code paths. All Prisma access in `src/lib/api/` uses explicit `select` (never bare `include`).
- Responses: `{ data, meta? }` on success, `{ error: { code, message } }` + `meta.requestId` on failure. Messages generic; no Prisma/zod internals ever reach the client.
- Forbidden in any API response: `passwordHash`, `contributorEmail`, `adminNote`, `Submission.payload`, any `AdminUser` field, `Song.body` when `lyricsVisible=false`.
- Songs with an unapproved language are invisible: excluded from lists/search, uniform 404 on direct fetch.
- Caps: page size ≤ 50 (default 20), `q` 2–100 chars, slug `^[a-z0-9-]{1,120}$`, POST body ≤ 32 KB.
- Env access is lazy (first use), never at module load — `next build` must pass with no DB env.
- Tests are colocated `*.test.ts`, run with `npm test` (vitest). Typecheck: `npm run typecheck`.
- Commit messages: conventional style, no attribution trailers.

## Review Focus

- Hidden-lyrics search oracle: probing `/search` with a phrase from a `lyricsVisible=false` song must return no hit for it. → test in Task 8.
- Forged/garbage cursor (`?cursor=AAAA`, truncated base64, huge string) must 400, never 500 or a Prisma error. → test in Task 6.
- Oversized or deeply nested JSON on `POST /submissions` must be rejected before parsing work (413/400), not crash the handler. → test in Task 9.
- Direct fetch of a hidden or unapproved-language song must be byte-identical to a nonexistent-slug 404 (no existence oracle). → test in Task 7.
- Limiter backend outage: reads proceed (fail open), submissions refuse (fail closed). → test in Task 4.

---

### Task 1: Env validation and fail-fast DB clients

**Files:**
- Create: `src/lib/api/env.ts`, `src/lib/api/env.test.ts`, `src/lib/api/db.ts`
- Modify: `src/lib/db.ts`

**Interfaces:**
- Produces: `apiEnv(): ApiEnv` — zod-validated, cached; `ApiEnv = { DATABASE_URL_API: string; UPSTASH_REDIS_REST_URL?: string; UPSTASH_REDIS_REST_TOKEN?: string; TURNSTILE_SECRET?: string }`. Throws `Error("Missing required env: <names>")` on first call if invalid.
- Produces: `apiPrisma` from `src/lib/api/db.ts` — PrismaClient on `DATABASE_URL_API`, lazy via Proxy or getter so import alone never connects or throws.
- Modifies: `src/lib/db.ts` `createClient()` throws `Error("DATABASE_URL is not set")` when unset (called at first use because of the existing lazy global pattern — keep that pattern).

- [ ] **Step 1: Write failing tests** in `src/lib/api/env.test.ts`: `apiEnv throws naming missing vars`, `apiEnv returns parsed values`, `importing api/db does not throw without env` (dynamic `import()` with env stripped), `prisma client creation throws without DATABASE_URL`.
- [ ] **Step 2: Run** `npm test -- env` — expect FAIL (module not found).
- [ ] **Step 3: Implement** `env.ts`, `api/db.ts`, and the `db.ts` guard.
- [ ] **Step 4: Run** `npm test` and `npm run typecheck` — all pass, existing tests unaffected.
- [ ] **Step 5: Commit** `feat(api): env validation and least-privilege prisma client`

### Task 2: DB role and grants script

**Files:**
- Create: `scripts/db-grants.sql`, `scripts/db-grants.test.ts`
- Modify: `package.json` (script `"db:grants": "psql \"$DATABASE_URL\" -f scripts/db-grants.sql"`), `.env.example` if present (add `DATABASE_URL_API`)

**Interfaces:**
- Produces: idempotent SQL creating role `lyriqa_api_ro` (password from psql var `:api_password`, `CREATE ROLE IF NOT EXISTS` emulation via DO block), granting: `SELECT` on `"Artist","Album","Song","Language","Category","CategoryGroup","SongCategory"`; `INSERT` + column `SELECT("id")` on `"Submission"`; nothing on `"AdminUser"`; `ALTER ROLE ... SET statement_timeout = '5s'`. No default privileges for future tables (fail closed).

- [ ] **Step 1: Write the SQL** per the grant list above.
- [ ] **Step 2: Write integration test** `scripts/db-grants.test.ts` (vitest, `describe.skipIf(!process.env.DATABASE_URL)`): apply script to the dev DB, connect as `lyriqa_api_ro`, assert `SELECT count(*) FROM "Song"` succeeds, `SELECT * FROM "AdminUser"` and `SELECT "payload" FROM "Submission"` raise permission errors, `INSERT INTO "Submission" ... RETURNING id` succeeds.
- [ ] **Step 3: Run** `npm run db:grants && npm test -- db-grants` against the local/dev DB — expect PASS.
- [ ] **Step 4: Commit** `feat(api): lyriqa_api_ro role with least-privilege grants`

### Task 3: Response envelope, error wrapper, security headers, /health

**Files:**
- Create: `src/lib/api/respond.ts`, `src/lib/api/respond.test.ts`, `src/app/api/v1/health/route.ts`

**Interfaces:**
- Produces: `ok<T>(data: T, opts?: { meta?: object; cache?: "catalog" | "search" | "none" }): Response` — sets `Cache-Control` (`catalog` → `public, s-maxage=300, stale-while-revalidate=3600`; `search` → `public, s-maxage=60`; `none` → `no-store`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `Access-Control-Allow-Origin: *` on `catalog`/`search` profiles only (GET-only public data; `none` profile gets no CORS header).
- Produces: `ApiError extends Error { constructor(public code: string, public status: number) }` and canonical instances/factories: `notFound()` (code `not_found`, 404 — the single uniform 404), `badRequest(code?)` (400), `rateLimited(retryAfter: number)` (429, sets `Retry-After`).
- Produces: `withApi(handler: (req: NextRequest, ctx: { params: Promise<Record<string,string>>; requestId: string }) => Promise<Response>): RouteHandler` — generates `requestId` (crypto.randomUUID), catches everything: `ApiError` → its shape; `ZodError` → 400 `invalid_request`; anything else → 500 `internal` with `console.error` of a structured JSON line `{ requestId, route, err }`. Every request also logs one structured line `{ requestId, route, status, durationMs, ipHash }` where `ipHash` is a sha256 prefix of the client IP (never the raw IP, no PII). All error bodies `{ error: { code, message }, meta: { requestId } }`.

- [ ] **Step 1: Write failing tests**: envelope shape, each cache profile's headers, uniform 404 body, 500 hides the thrown message, 429 carries `Retry-After`, requestId present in error meta.
- [ ] **Step 2: Run** `npm test -- respond` — FAIL.
- [ ] **Step 3: Implement** `respond.ts` and `/health` route (`withApi` returning `ok({ ok: true }, { cache: "none" })`).
- [ ] **Step 4: Run** `npm test && npm run typecheck` — PASS. Also `curl localhost:3000/api/v1/health` during `npm run dev` → `{"data":{"ok":true}}`.
- [ ] **Step 5: Commit** `feat(api): v1 response envelope, error wrapper, health endpoint`

### Task 4: Rate limiter

**Files:**
- Create: `src/lib/api/ratelimit.ts`, `src/lib/api/ratelimit.test.ts`

**Interfaces:**
- Produces: `clientIp(req: NextRequest): string` — leftmost `x-forwarded-for` entry, `"local"` fallback.
- Produces: `rateLimit(key: string, bucket: "read" | "search" | "submit"): Promise<{ ok: true } | { ok: false; retryAfter: number }>` — sliding window: read 120/min, search 30/min, submit 5/hour. Uses Upstash when `UPSTASH_REDIS_REST_URL` is set, else an in-memory window (dev/CI). On backend error: `read`/`search` return `{ ok: true }` (fail open), `submit` returns `{ ok: false, retryAfter: 60 }` (fail closed).

- [ ] **Step 1: Write failing tests** (in-memory path + a stubbed throwing backend): per-bucket limits enforced, window slides, fail-open on read, fail-closed on submit.
- [ ] **Step 2: Run** `npm test -- ratelimit` — FAIL.
- [ ] **Step 3: Install pinned** `zod`, `@upstash/ratelimit`, `@upstash/redis` (exact versions), implement.
- [ ] **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Commit** `feat(api): per-ip rate limiting with upstash and in-memory fallback`

### Task 5: DTOs, selects, and leak tests

**Files:**
- Create: `src/lib/api/dto.ts`, `src/lib/api/dto.test.ts`

**Interfaces:**
- Produces Prisma `select` constants and mapper functions (plain objects out):
  - `songSummaryDto`: `{ slug, title, titleLatin, lyricsVisible, artist: { slug, name, nameLatin }, album: { slug, title } | null, language: { code, name } }`
  - `songDetailDto`: summary + `{ trackNo, durationSec, youtubeUrl, sourceUrl, categories: [{ slug, name, nameLatin, group: slug }], createdAt, updatedAt }` + `body` **only when** `lyricsVisible === true` (key absent otherwise).
  - `artistDto`, `artistDetailDto` (with albums + song summaries), `albumDto`, `albumDetailDto` (ordered track list), `categoryGroupDto` (group with categories), `languageDto` (`{ code, name, nameLatin }`).
- Produces: `PUBLIC_SONG_WHERE = { language: { approved: true } }` — the visibility predicate every song query composes with.

- [ ] **Step 1: Write failing tests**: `songDetailDto omits body when lyricsVisible=false` (asserts `"body" in result === false`), and a **leak test** walking every mapper's output with fixture input containing poisoned values for `passwordHash`, `contributorEmail`, `adminNote`, `payload`, `id` — asserts none appear anywhere in `JSON.stringify` of the DTO.
- [ ] **Step 2: Run** `npm test -- dto` — FAIL.
- [ ] **Step 3: Implement** mappers and selects.
- [ ] **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Commit** `feat(api): response dtos with field whitelisting and leak tests`

### Task 6: Query validation and cursor pagination

**Files:**
- Create: `src/lib/api/params.ts`, `src/lib/api/params.test.ts`

**Interfaces:**
- Produces: `slugSchema` (`/^[a-z0-9-]{1,120}$/`), `querySchema` (`q`: 2–100 chars), `pageSchema` (`limit` coerced int 1–50 default 20, `cursor` optional).
- Produces: `encodeCursor(c: { createdAt: Date; id: string }): string` (base64url of JSON) and `decodeCursor(s: string): { createdAt: Date; id: string }` — throws `badRequest("invalid_cursor")` on any malformed input.
- Produces: `parseQuery<T>(req: NextRequest, schema: ZodSchema<T>): T` — parses `searchParams` with `.strict()`-style unknown-key rejection, throws `badRequest("invalid_request")`.

- [ ] **Step 1: Write failing tests**: limit cap at 50, unknown param rejected, cursor round-trip, Review-Focus forged cursors (`"AAAA"`, truncated base64url, 10 KB string, valid base64 of non-JSON) each → `ApiError` 400, never a raw throw.
- [ ] **Step 2: Run** `npm test -- params` — FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Commit** `feat(api): strict query validation and opaque keyset cursors`

### Task 7: Catalog read services and routes

**Files:**
- Create: `src/lib/api/catalog.ts`, `src/lib/api/catalog.test.ts`
- Create routes: `src/app/api/v1/songs/route.ts`, `src/app/api/v1/songs/[slug]/route.ts`, `src/app/api/v1/artists/route.ts`, `src/app/api/v1/artists/[slug]/route.ts`, `src/app/api/v1/albums/route.ts`, `src/app/api/v1/albums/[slug]/route.ts`, `src/app/api/v1/categories/route.ts`, `src/app/api/v1/languages/route.ts`

**Interfaces:**
- Consumes: `apiPrisma` (Task 1), DTOs + `PUBLIC_SONG_WHERE` (Task 5), params/cursors (Task 6), `ok`/`notFound`/`withApi` (Task 3), `rateLimit`/`clientIp` (Task 4).
- Produces (service layer, all on `apiPrisma`):
  - `listSongs(p: { limit: number; cursor?: Cursor; artist?: string; album?: string; category?: string; language?: string; sort: "recent" | "title" }): Promise<{ items: SongSummary[]; nextCursor: string | null }>` — keyset on `(createdAt, id)` desc for `recent`; filters by related slugs; always composes `PUBLIC_SONG_WHERE`.
  - `getSong(slug: string): Promise<SongDetail | null>` — null for missing, hidden-language, i.e. one code path to `notFound()`.
  - `listArtists`, `getArtist`, `listAlbums`, `getAlbum`, `listCategoryGroups`, `listLanguages(approvedOnly = true)` — analogous; artist/album detail song lists apply `PUBLIC_SONG_WHERE`.
- Routes are thin: `withApi` → rateLimit(`read`) → parse → service → `ok(data, { cache: "catalog" })` with `meta.nextCursor` on lists.

- [ ] **Step 1: Write failing service tests** (`describe.skipIf(!process.env.DATABASE_URL_API)` against dev DB, plus pure unit tests for where-clause builders): pagination advances without overlap, limit respected, unknown filter slug returns empty list, `getSong` returns null for a seeded unapproved-language song.
- [ ] **Step 2: Run** `npm test -- catalog` — FAIL.
- [ ] **Step 3: Implement services, then the eight routes.**
- [ ] **Step 4: Write Review-Focus 404-oracle test**: responses for `GET /api/v1/songs/does-not-exist` and a seeded unapproved-language song's slug have identical status and body modulo `requestId`.
- [ ] **Step 5: Run** `npm test && npm run typecheck`; manual `curl` spot-check of `/api/v1/songs?limit=2` and a detail route in `npm run dev` — PASS.
- [ ] **Step 6: Commit** `feat(api): v1 catalog read endpoints`

### Task 8: Search with hidden-lyrics guard

**Files:**
- Create: `src/lib/api/search.ts`, `src/lib/api/search.test.ts`, `src/app/api/v1/search/route.ts`

**Interfaces:**
- Consumes: existing `normalizeForSearch`, `skeleton` from `src/lib/translit.ts`; reference implementation `src/app/api/search/route.ts` (read it completely before porting).
- Produces: `searchCatalog(q: string): Promise<{ songs: SongSummary[]; artists: ArtistDto[]; albums: AlbumDto[] }>` on `apiPrisma`, tiered as the site's (own-title > full-text > skeleton), with two changes: every tier composes `PUBLIC_SONG_WHERE`, and the tiers that match `searchText` or skeleton-of-lyrics add `lyricsVisible: true`. Title/artist-name tiers still match hidden songs.
- Route: `withApi` → rateLimit(`search`) → `querySchema` → `ok(data, { cache: "search" })`.

- [ ] **Step 1: Write failing tests**: title match returns a hidden song's metadata; **oracle test** — seed a `lyricsVisible=false` song with a unique nonsense lyric phrase, assert `searchCatalog(phrase)` returns no hit for it while the same phrase on a visible song does hit.
- [ ] **Step 2: Run** `npm test -- search` — FAIL.
- [ ] **Step 3: Implement port + route.**
- [ ] **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Commit** `feat(api): v1 search with hidden-lyrics oracle guard`

### Task 9: Submissions write path

**Files:**
- Create: `src/lib/api/submissions.ts`, `src/lib/api/submissions.test.ts`, `src/lib/api/turnstile.ts`, `src/app/api/v1/submissions/route.ts`

**Interfaces:**
- Consumes: `validateSubmission`, `SubmissionFields` from `src/lib/validate.ts`; payload shape fixed by `src/lib/actions/submit.ts:84-100` (byte-compatible: `{ title, artistName, albumTitle, language, newLanguage, body, youtubeUrl }`, trimmed, nulls as there); `buildNewSongData`/`mergeCorrection` from `src/lib/review.ts` for the round-trip test.
- Produces: `verifyTurnstile(token: string, ip: string): Promise<boolean>` — POST to `https://challenges.cloudflare.com/turnstile/v0/siteverify` with `apiEnv().TURNSTILE_SECRET`; when the secret is unset (dev/CI) accept only the literal test token `"test-token"`.
- Produces: `createSubmission(input: SubmissionInput, ip: string): Promise<{ id: string }>` where `SubmissionInput` is the zod-parsed body: `SubmissionFields` + `songSlug?` + `turnstileToken`. Order of checks: body ≤ 32 KB (reject before JSON parse via `Content-Length`/stream cap) → honeypot `website` non-empty ⇒ pretend success (`201`, nothing written) → rateLimit(`submit`) → Turnstile → `validateSubmission` → correction slug resolved via `apiPrisma` under `PUBLIC_SONG_WHERE` (miss ⇒ uniform 404) → `apiPrisma.submission.create` → `201 { data: { id } }`, `cache: "none"`.

- [ ] **Step 1: Write failing tests**: happy-path NEW_SONG writes a row whose `payload` deep-equals the shape `submit.ts` writes for the same fields; round-trip — created payload feeds `buildNewSongData` without throwing; honeypot returns 201 and writes nothing; missing/bad Turnstile token → 403 `bot_check_failed`; Review-Focus oversized body (33 KB) → 413 before parse; 40-level-nested JSON under the cap → clean 400, no crash; correction against hidden song → uniform 404.
- [ ] **Step 2: Run** `npm test -- submissions` — FAIL.
- [ ] **Step 3: Implement** `turnstile.ts`, `submissions.ts`, route.
- [ ] **Step 4: Run** `npm test && npm run typecheck` — PASS.
- [ ] **Step 5: Commit** `feat(api): moderated submissions endpoint with turnstile and honeypot`

### Task 10: OpenAPI doc, CI security gates, deploy checklist

**Files:**
- Create: `docs/api/openapi.yaml` (hand-written from the zod schemas; generation tooling left to builder if preferred), `docs/api/README.md` (auth: none; limits; envelope; deprecation policy: 6 months notice via `Deprecation` header)
- Modify: CI workflow under `.github/workflows/` — add `npm audit --audit-level=high` job and run the grants test when a `DATABASE_URL` secret is available
- Create: `docs/api/deploy-checklist.md` — provision Upstash, Turnstile keys, `DATABASE_URL_API` in Vercel env, run `db:grants` against prod via unpooled URL, enable Vercel WAF coarse rate rule + spend alerts, Neon autoscaling ceiling

**Interfaces:**
- Consumes: every route's zod schema and DTO type from Tasks 5–9.

- [ ] **Step 1: Write** `openapi.yaml` covering all nine endpoints with the envelope and error codes.
- [ ] **Step 2: Add CI jobs**; run the workflow locally-equivalent commands (`npm audit --audit-level=high`, `npm test`, `npm run typecheck`) — PASS.
- [ ] **Step 3: Write the deploy checklist** with the exact env var names from Task 1.
- [ ] **Step 4: Commit** `docs(api): openapi spec, ci security gates, deploy checklist`
