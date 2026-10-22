# Open-source governance for Lyriqa

Date: 2026-10-22 · Status: approved (option B of three)

## Goal

Make the repository public under a copyleft license with a contribution process
that keeps `main` always green and deployable, with a single maintainer at launch
and a path to add more.

## Decisions

- **License:** AGPL-3.0-only for code. Running a modified Lyriqa as a service
  requires publishing the changes.
- **Content:** the repo ships code and an original placeholder seed catalog only.
  The production song database is never committed or exported into the repo.
  Lyric corrections go through the app, not pull requests.
- **Governance:** one maintainer (`@KaluBekalu`) approves every PR, including
  their own. CI must be green. Squash merge only.
- **Not adopted now:** DCO sign-off, CLA, release automation, semantic
  versioning. The site deploys continuously from `main`; none of these add
  value for a one-maintainer web app. DCO can be layered on later.

## Repository files

| File | Purpose |
|---|---|
| `LICENSE` | AGPL-3.0 text |
| `CONTRIBUTING.md` | setup, workflow, PR title rules, mergeability bar, layout |
| `CODE_OF_CONDUCT.md` | Contributor Covenant 2.1, maintainer email as contact |
| `SECURITY.md` | private vulnerability reporting via GitHub advisories |
| `env.example` | every runtime variable with placeholders (`.env*` is gitignored, hence the name) |
| `.nvmrc` | Node 22 |
| `.github/CODEOWNERS` | `* @KaluBekalu` |
| `.github/PULL_REQUEST_TEMPLATE.md` | what/why/testing + checklist (i18n both locales, migration, no lyrics) |
| `.github/ISSUE_TEMPLATE/*` | bug, feature; config routes lyric issues to the app and security to advisories |
| `.github/dependabot.yml` | weekly grouped npm + actions updates |
| `.github/workflows/ci.yml` | the quality gate (below) |
| `.github/workflows/pr-title.yml` | conventional PR titles, since squash uses the title |

`package.json`: `private: false`, `license`, `repository`, `engines`, and
scripts `typecheck`, `test`, `test:e2e`, `db:migrate`, `db:seed`.

## CI pipeline

Two required jobs on every PR and on push to `main`:

1. **check**: `npm ci`, `prisma generate`, typecheck, Vitest, `next build`.
2. **e2e**: Postgres 16 service container, `prisma migrate deploy` (proves
   migrations apply on a fresh DB), `prisma db seed`, build, Playwright against
   a `next start` server on port 3077. Screenshot/sketch specs are excluded in
   CI via `testIgnore`; report uploaded on failure.

Playwright config gains a `webServer` block that reuses a running server
locally and starts the production build in CI.

## Branch protection (applied after the repo is public)

On `main`: require a pull request, 1 approval, dismiss stale approvals on new
pushes, require review from code owners, required status checks `check`,
`e2e` and `conventional-title`, require branches up to date, require linear
history, block force pushes and deletion, apply to administrators. Repo
settings: squash merge only, default squash message = PR title and body,
auto-delete head branches.

## Vercel

Vercel's GitHub integration deploys `main` to production and gives every PR a
preview URL, so review includes clicking through the change. Database
migrations are still run by the maintainer against Neon before merging a
schema change, which CONTRIBUTING documents as a maintainer step.

## Out of scope

Contributor accounts in the app, content export tooling, multi-maintainer
teams, and release tagging.
