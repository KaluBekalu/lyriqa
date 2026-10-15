# መዝሙር · Mezmur

A community mezmur (Ethiopian/Eritrean hymn) lyrics library — a redesign of
wikimezmur.org with a hymnal-editorial look, transliterated search, and a
contribution → admin-approval pipeline.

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

## Development

```bash
# Postgres (homebrew): brew services start postgresql@16
# .env: DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD

npm install
npx prisma migrate dev
npx prisma db seed       # sample catalog + admin user
npm run dev
```

Admin login uses `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`
(seeded by `prisma db seed`). **Change these before deploying.**

## Tests

```bash
npx vitest run           # unit: transliteration, lyrics parsing, validation, review logic
npm run build && PORT=3077 npm run start &
npx playwright test      # e2e: search, song page, presenter, favorites, contribute→approve
```

## Content & licensing note

Seeded lyrics are original hymn-style placeholder texts written for this
project — not copies of real recorded mezmur lyrics. Real content is expected
to arrive through the contribution flow with permission of rights holders.
