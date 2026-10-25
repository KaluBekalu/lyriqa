# Lyriqa · ሊሪቃ

A community mezmur (Ethiopian/Eritrean hymn) lyrics library with a
hymnal-editorial look, transliterated search, and a contribution →
admin-approval pipeline. Live at **https://lyriqa.tibeblabs.com**.

**Languages:** Amharic, Tigrinya, Afaan Oromoo (content) · bilingual UI chrome

## Features

- **Smart search** — works in Ge'ez and Latin script: "eyulign" finds እዩልኝ.
  Exact normalized matches rank first; a consonant-skeleton fallback catches
  spelling variants.
- **Song pages** — typeset serif lyrics with distinct chorus styling, metadata,
  YouTube embed, related songs, print stylesheet.
- **Presentation mode** — full-screen stanza-per-screen view for choir practice
  and projection (`←/→` navigate, `+/-` font size, `Esc` exit).
- **Favorites & collections** — localStorage-based (no account), shareable via
  encoded links.
- **Contribute** — anyone can submit a new song or a correction (no account).
  Honeypot + per-IP rate limiting.
- **Admin panel** (`/admin`) — pending queue, side-by-side diff review for
  corrections, one-click approve-and-publish (auto-creates artist/album),
  reject with note, full content CRUD.

## Stack

Next.js 16 (App Router) · Prisma 7 + PostgreSQL · Tailwind CSS v4 ·
jose + bcryptjs admin auth · Vitest + Playwright

`packages/core` (`@lyriqa/core`) holds the logic shared with the mobile app:
the lyrics section parser, Ge'ez transliteration, section display rules and
the `/api/v1` response types. It is a zero-dependency npm workspace; the web
app imports it through thin re-exports in `src/lib/`. The mobile app lives in
`mobile/` as its own npm project (not a workspace) and links to the package.

## Development

```bash
# Postgres (homebrew): brew services start postgresql@16
cp env.example .env      # then set DATABASE_URL and AUTH_SECRET

npm install
npx prisma migrate dev
npm run db:seed          # sample catalog + admin user
npm run dev
```

Admin login uses `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`
(seeded by `prisma db seed`). **Change these before deploying.**

## Tests

```bash
npm run typecheck
npm test                 # unit: @lyriqa/core (translit, lyrics), validation, review logic, API
PORT=3077 npm run dev &  # e2e reuses a server on :3077 (CI builds and starts its own)
npm run test:e2e         # e2e: search, song page, presenter, favorites, contribute→approve
```

## Content & licensing note

Seeded lyrics are original hymn-style placeholder texts written for this
project — not copies of real recorded mezmur lyrics. Real content is expected
to arrive through the contribution flow with permission of rights holders.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md)
for local setup, the PR workflow and what CI checks. Lyrics corrections go
through the app, not GitHub. Security reports: see [SECURITY.md](SECURITY.md).

## License

Code is licensed under the [GNU Affero General Public License v3.0](LICENSE).
If you run a modified Lyriqa as a service, you must publish your changes.
