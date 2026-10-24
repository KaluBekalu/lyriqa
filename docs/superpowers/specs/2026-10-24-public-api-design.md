# Lyriqa Public API — Design

**Date:** 2026-10-24
**Status:** Approved 2026-10-24 (builder-check findings folded in; calls marked "my call" were settled by the designer, not the owner)

## Intent

Expose Lyriqa's catalog (songs, lyrics, artists, albums, categories, languages,
search) over an HTTP API for Lyriqa's own native clients — starting with the
planned React Native app. **Scope correction (owner, 2026-10-24):** this is
not a third-party developer API. It is still reachable on the open internet
(mobile traffic is trivially proxied), so the security posture is unchanged;
what drops is the invitation: no open CORS, no published API docs, no partner
API-key tiers.

## Goals

- A versioned, documented, read-mostly JSON API covering the full public catalog.
- One write path: community submissions (new songs / corrections), feeding the
  existing moderation queue. Nothing auto-publishes.
- Hard security posture: least privilege at every layer, strict input/output
  contracts, rate limiting, abuse resistance, no sensitive data exposure, and
  cost/DoS containment.
- Cheap to operate: cacheable responses, serverless-friendly, no new runtime to babysit.

## Non-goals

- No admin operations over the public API. Admin stays in the web app behind
  the existing cookie session.
- No user accounts in v1. Public reads are anonymous; submissions are anonymous
  + bot-checked (account-based auth is a future phase, designed for but not built).
- No GraphQL. REST with fixed, whitelisted shapes is easier to secure and cache.
- No separate deployed service in v1 (see Architecture).

## Anti-goals (failure even if it "works")

- Leaking any `AdminUser` field, `Submission.contributorEmail`, `adminNote`,
  or internal IDs that enable enumeration of non-public records.
- Serving lyric bodies for songs with `lyricsVisible = false` (licensing tier).
- An unbounded endpoint that lets one caller run up the Neon/Vercel bill or
  scrape the DB through the API faster than the CDN can absorb.
- A spam path into the submissions table that drowns the moderation queue.

## Architecture (my call)

**v1 lives inside the existing Next.js app as `/api/v1/*` route handlers,
deployed on Vercel as today.** Not a separate server.

Why: it shares the Prisma schema, `src/lib/` logic (translit, lyrics parsing,
review), one deploy pipeline, and Vercel's CDN/WAF sit in front for free.
A standalone service (Hono/Fastify) was considered and rejected for now: it
duplicates schema access, adds a second deploy + secret surface, and buys
nothing until traffic justifies it.

**Extraction seam:** handlers must be thin. All data access goes through a new
`src/lib/api/` service layer (pure functions: validated input → DTO out) so the
API can later be lifted into its own service without rewriting logic.

## API surface (v1)

All under `/api/v1`. All responses JSON with a stable envelope:
`{ data, meta? }` on success, `{ error: { code, message } }` on failure.

| Endpoint | Method | Notes |
|---|---|---|
| `/songs` | GET | Cursor-paginated list. Filters: `artist`, `album`, `category`, `language` (slugs), `sort` (recent\|title). |
| `/songs/{slug}` | GET | Full song incl. body **only if** `lyricsVisible`; otherwise metadata + `lyricsVisible: false`. |
| `/artists`, `/artists/{slug}` | GET | Detail includes albums + songs (metadata only). |
| `/albums`, `/albums/{slug}` | GET | Detail includes track list. |
| `/categories` | GET | Grouped by `CategoryGroup`. |
| `/languages` | GET | Approved languages only. |
| `/search` | GET | `q` param; tiered trigram search per the website's, **with the hidden-lyrics guard below**; returns songs/artists/albums hits. |
| `/submissions` | POST | New song or correction. Bot-checked, rate-limited, size-capped, lands as `PENDING`. |
| `/health` | GET | Liveness only; no version/dependency details disclosed. |

Existing `/api/search` and `/api/peek` stay for the website (internal); the
website migrates to v1 opportunistically, not as part of this project.

## Threat model (drives the security design)

| Threat | Vector | Mitigation (section below) |
|---|---|---|
| Data leakage | Over-fetching models, Prisma relations, error bodies | Output DTO whitelisting (§2), DB least privilege (§1), error policy (§5) |
| Injection | Query params → Prisma / raw SQL | Zod validation (§3); Prisma parameterized only; no raw SQL in API paths |
| Scraping / DoS / bill attack | Unbounded lists, uncached hits to Neon | Pagination caps, CDN caching, rate limits, spend alerts (§4, §7) |
| Submission spam | POST `/submissions` | Turnstile, rate limits, payload caps, moderation queue (§6) |
| Enumeration | Guessable IDs, verbose 404s | Slugs only in URLs; uniform 404s; no existence oracle for hidden data |
| Credential attack | — | No credentials exist on the public API in v1; admin auth untouched and unexposed |
| Supply chain | npm deps | CI gates (§8) |
| Secret exposure | Env mishandling | Boot-time env validation, separate DB role per surface (§1, §9) |

## Security design

### 1. Least privilege at the database

- Create a dedicated Neon Postgres role **`lyriqa_api_ro`** with `SELECT` only
  on public tables (`Artist`, `Album`, `Song`, `Language`, `Category`,
  `CategoryGroup`, `SongCategory`) and **no grant at all** on `AdminUser`.
  On `Submission`, grant `INSERT` plus column-level `SELECT` on `id` only
  (Prisma's `create` issues `INSERT … RETURNING`, which needs it; the API
  still cannot read payloads or contributor emails back). The "no raw SQL in
  API paths" rule stays strict.
- The API service layer uses its own Prisma client wired to
  `DATABASE_URL_API` (this role). The web app keeps the existing full-access
  client. Even a bug or injection in API code cannot read password hashes or
  contributor emails — the DB refuses.
- Fail fast: `db.ts` (both clients) throws **at first use** (lazy, not at
  module load — `next build` and CI must pass without live DB env) if its
  connection string env var is unset, with a clear message. (Also fixes the
  silent-fallback failure we hit in worktrees.)
- Role provisioning (my call): an idempotent `scripts/db-grants.sql` applied
  with the owner connection via a `db:grants` npm script, run after migrations
  (locally, in CI against the test DB, and in the deploy workflow). New tables
  default to **no** grant for `lyriqa_api_ro`, so forgetting the script fails
  closed. `ALTER ROLE lyriqa_api_ro SET statement_timeout = '5s'` lives in the
  same script. A Phase 4 CI test connects as the role and asserts the grants
  (can read `Song`, cannot read `AdminUser`/`Submission` beyond `id`).

### 2. Output whitelisting (DTOs)

- Every endpoint has an explicit response type and an explicit Prisma `select`.
  No `include` without `select`, no spreading model objects into responses.
- A unit-tested DTO mapper per resource is the only way data exits the service
  layer. Tests assert forbidden fields (`passwordHash`, `contributorEmail`,
  `adminNote`, `payload`, internal `id`s where slugs exist) never appear.
- `lyricsVisible = false` ⇒ `body` is omitted server-side (not blanked
  client-side), including in search snippets.
- **Hidden-lyrics search oracle (my call):** `searchText` is built from lyric
  bodies, so matching it for hidden songs would let a caller reconstruct hidden
  lyrics by probing phrases. The API search therefore matches hidden songs on
  title/artist tiers only — the `searchText` and skeleton tiers add
  `lyricsVisible: true` to their `where`. The existing site search cannot be
  ported as-is; the port adds this condition, and an abuse test probes a known
  hidden-song phrase and asserts no hit.
- **Lyric bodies are served for visible songs (my call, owner can override):**
  the website already serves these bodies publicly, so the API adds no new
  exposure class — but it does make bulk collection easier. If licensing later
  requires restricting bulk access, the designed-for API-key tier is the lever;
  v1 ships full bodies for `lyricsVisible` songs. `sourceUrl` is returned as
  credit, matching the site.
- **Unapproved languages (my call):** songs whose language is unapproved are
  excluded from all list/search responses and 404 on direct fetch, consistent
  with `/languages` returning approved only.

### 3. Input validation

- Zod schema per endpoint for query params, path params, and POST bodies.
  Unknown keys rejected (`.strict()`).
- Caps: page size ≤ 50 (default 20), `q` length 2–100 chars, slug pattern
  `^[a-z0-9-]{1,120}$`, submission body ≤ 32 KB, cursor must be a valid opaque
  token. Violations → 400 with a generic code, never echoing the input back.
- Cursor pagination (keyset on `createdAt,id`), not offset — prevents
  deep-offset DB abuse and is stable under inserts.

### 4. Rate limiting & abuse control

- **Per-IP sliding-window limits** via `@upstash/ratelimit` + Upstash Redis
  (serverless-friendly; my call — alternatives: Vercel WAF rate rules, which we
  also enable as a coarse outer layer):
  - reads: 120 req/min per IP; `/search`: 30 req/min; `/submissions`: 5/hour.
  - 429 responses carry `Retry-After`; limiter failures **fail closed** on
    writes, fail open on cached reads.
  - Client IP comes from Vercel's trusted `x-forwarded-for` (leftmost entry is
    set by Vercel's proxy; never trust a caller-supplied header elsewhere).
    Carrier NAT makes per-IP write limits coarse — accepted for v1 at 5/hour;
    Turnstile is the primary spam gate, the IP limit is backstop.
  - Local dev and CI run an in-memory limiter and Turnstile test keys, so no
    phase blocks on provisioning Upstash/Turnstile/WAF (those are a deploy-time
    checklist item in Phase 1/4).
- **Cloudflare Turnstile** token required on `POST /submissions` (works in RN
  via webview widget; invisible for most users). Server-side verification,
  single-use tokens.
- Request body size enforced at the handler before parsing.

### 5. Error handling & information discipline

- One central error wrapper: every handler returns via it. Output is
  `{ error: { code, message } }` with stable machine codes; messages are
  generic. Prisma errors, stack traces, and zod internals never reach the
  client — they go to structured server logs with a request ID that *is*
  returned to the client (`meta.requestId`) for support correlation.
- Uniform 404 for "doesn't exist" and "exists but hidden" — no oracle.
- `/health` returns `{ ok: true }` only.

### 6. Write path (submissions)

- POST creates `Submission` with `status: PENDING` via the insert-only role.
  The existing admin review flow (`src/lib/review.ts`, approve/merge) is the
  only path to published content — unchanged. **The API payload must be
  byte-compatible with what `src/lib/actions/submit.ts` writes today** (the
  moderation UI and `review.ts` consume it); the zod schema is derived from
  that shape, and a test round-trips an API submission through
  `buildNewSongData`/`mergeCorrection`.
- For corrections, the target song is resolved by slug through the read role
  (which already has `SELECT` on `Song`); hidden/unapproved-language songs
  resolve to the same uniform 404 as reads.
- `contributorEmail` optional, validated, stored, **never returned** by any API.
- Honeypot field + Turnstile + rate limit + size cap, in that order (cheapest
  checks first).

### 7. Transport, headers, caching, cost

- HTTPS only (Vercel default) + HSTS. API responses set
  `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`,
  `Cache-Control` per endpoint.
- CORS: public catalog is public data → `Access-Control-Allow-Origin: *`,
  methods GET only; `/submissions` restricted to the site origin + no
  credentials (native apps aren't subject to CORS anyway).
- Caching is a security control here (DoS/cost): catalog reads
  `s-maxage=300, stale-while-revalidate=3600` on Vercel's CDN; search
  `s-maxage=60`; submissions `no-store`. Target: >90% CDN hit rate so a
  scraper mostly hits cache, not Neon.
- Neon autoscaling ceiling + Vercel spend alerts configured; slow-query
  timeout (`statement_timeout`) on the API role.

### 8. Supply chain & CI gates

- CI adds: `npm audit --audit-level=high` (or osv-scanner), CodeQL, and the
  DTO-leak test suite as a required check. Lockfile committed (already is);
  Dependabot/Renovate for dep updates.
- New runtime deps for this project are limited to: `zod`,
  `@upstash/ratelimit`, `@upstash/redis`. Each pinned.

### 9. Secrets & environment

- Boot-time env validation module (zod): `DATABASE_URL`, `DATABASE_URL_API`,
  `AUTH_SECRET`, `UPSTASH_*`, `TURNSTILE_SECRET` — missing/malformed ⇒ crash
  with a named error, never a silent fallback.
- Secrets live in Vercel env config; `AUTH_SECRET` is not reused for anything
  API-related.

### 10. Observability

- Structured JSON logs per request: route, status, duration, IP hash (not raw
  IP), request ID. No PII (emails) in logs.
- Alerts: 5xx rate, 429 rate spike (attack signal), Neon compute spike.

## Future (designed-for, not built)

- **API keys** for higher rate limits / partners: keyed limits slot into the
  existing limiter; keys hashed at rest.
- **Mobile user accounts**: short-lived JWT access + rotating refresh tokens
  (jose), separate signing key from admin sessions, `aud`/`iss` claims checked.
  The envelope and service layer don't change.
- **Extraction** to a standalone service if traffic demands it (the service
  layer is the seam).

## Delivery phases

1. **Foundations** — env validation + fail-fast db clients, `lyriqa_api_ro`
   role + migration/grants script, API scaffolding (envelope, error wrapper,
   request IDs, rate limiter, headers), `/health`.
2. **Catalog reads** — songs, artists, albums, categories, languages + DTO
   mappers + leak tests + caching headers.
3. **Search** — port tiered trigram search behind v1 contract.
4. **Submissions** — POST + Turnstile + honeypot + insert-only grant verified.
5. **Hardening & docs** — OpenAPI spec (generated from zod), CI security
   gates, abuse-case test suite (oversized bodies, bad cursors, rate-limit
   behavior, hidden-lyrics oracle test), basic load test against cache.

Each phase lands as a PR with tests; nothing ships without the leak tests
green.

## Left to the builder

- Exact zod schema shapes, cursor token encoding, file/module layout within
  `src/app/api/v1/` and `src/lib/api/`.
- Choice of OpenAPI generation tooling.
- Log transport (Vercel's built-in vs. a drain) — start with built-in.
