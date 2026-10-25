# Contributing to Lyriqa

Thank you for helping build a community library of mezmur lyrics. This guide
covers code contributions. **Lyrics themselves do not go through GitHub**: use
the in-app [contribute form](https://lyriqa.tibeblabs.com/contribute) for new
songs and corrections, and the [rights page](https://lyriqa.tibeblabs.com/rights)
for takedown requests.

## Ground rules

- Be kind. The [Code of Conduct](CODE_OF_CONDUCT.md) applies everywhere in this project.
- Open an issue before starting anything larger than a small fix, so we can agree on the approach first.
- Never commit lyrics, scraped data, or `.env` files. The seed catalog contains original placeholder texts only.
- All contributions are licensed under [AGPL-3.0](LICENSE), the same as the project.

## Local setup

Requirements: Node 22+ (see `.nvmrc`) and PostgreSQL 16.

```bash
git clone https://github.com/KaluBekalu/lyriqa.git
cd lyriqa
cp env.example .env          # then edit DATABASE_URL and AUTH_SECRET
npm install
npx prisma migrate dev       # creates the schema in your local database
npm run db:seed              # sample catalog + admin user
npm run dev                  # http://localhost:3000
```

Admin area: `/admin`, logging in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from your `.env`.

## Workflow

1. Fork the repo and create a branch from `main`: `git checkout -b fix/short-description`.
2. Make the change. Keep each pull request to one concern.
3. Run the checks that CI will run:
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```
   For UI or flow changes, also run the end-to-end suite against a running dev server:
   ```bash
   npm run dev          # in one terminal, on port 3077: PORT=3077 npm run dev
   npm run test:e2e     # in another
   ```
4. Push and open a pull request against `main`. Fill in the template.
5. A maintainer reviews. CI must be green and one approval is required before merge.
6. PRs are **squash-merged**, so the PR title becomes the commit on `main`.

## Pull request titles

Use `type: short summary` in lowercase, for example:

```
feat: filter songs by category group
fix: correction diff loses chorus marker
docs: clarify seed instructions
```

Allowed types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `perf`, `build`, `ci`, `copy`.
A check on every PR enforces this.

## What makes a change mergeable

- Typecheck, unit tests and build pass. End-to-end tests pass for anything touching pages or flows.
- UI strings exist in **both** `messages/am.json` and `messages/en.json`. The site is bilingual and
  the Amharic text is the primary one.
- Schema changes include a Prisma migration created with `npx prisma migrate dev --name <name>`.
  Migrations must apply cleanly on a fresh database, which CI verifies.
- Public pages stay fast: avoid N+1 Prisma queries; use `include`/`select` and the existing
  `cache()` helpers in `src/lib`.
- No new dependencies without a note in the PR explaining why.

## Project layout

```
src/app/            Next.js App Router pages and route handlers
src/components/     Shared UI (admin components under admin/)
src/lib/            Domain logic: validation, review, API service layer (+ re-exports of core)
src/lib/actions/    Server actions (CRUD, submission review, contribute)
packages/core/      @lyriqa/core — lyrics parser, transliteration, section display, API types (shared with mobile/)
mobile/             Expo (React Native) app — separate npm project, see mobile/README.md
messages/           am.json / en.json translation catalogs
prisma/             Schema, migrations, seed data
e2e/                Playwright tests
scripts/            One-off import and maintenance tools
```

## Reporting bugs and proposing features

Use the issue templates. For security problems, see [SECURITY.md](SECURITY.md) and report privately.
