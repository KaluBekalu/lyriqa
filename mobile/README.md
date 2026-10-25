# Lyriqa Mobile

Expo (React Native) app for iOS and Android: find a mezmur fast, read the
lyrics beautifully, browse singers, choirs, albums and categories. Read-only
client of the website's `/api/v1`; contributions and admin stay on the web.

Design: `../docs/superpowers/specs/2026-10-24-mobile-app-design.md`
Plan: `../docs/superpowers/plans/2026-10-24-mobile-app.md`

## Setup

This directory is its own npm project (not a root workspace). Shared logic
comes from `../packages/core` via a `file:` dependency, so install the root
first so the package exists, then this app.

```bash
# from the repo root
npm install
cd mobile
npm install
cp env.example .env       # optional: point at a local API
npx expo start            # Expo Go on a device or a simulator
```

```bash
npm test                  # jest-expo + React Native Testing Library
npm run typecheck         # tsc --noEmit
npx expo lint
```

## Pinned toolchain

Scaffolded 2026-10-24 with `create-expo-app@latest --template tabs`:
Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6, Jest 30,
`@testing-library/react-native` 14.

## Layout

```
app/            Expo Router routes (every file is a screen or layout)
src/api/        Typed client for /api/v1 and TanStack Query setup
src/components/ Reusable UI (SongRow, LyricsView, …)
src/screens/    Screen bodies mounted by routes
src/store/      Device state: settings, favorites, recents
src/theme/      Brand tokens and fonts (mirror the web's CSS variables)
src/i18n/       UI strings: web/ (copied from ../messages) + app/ (mobile-only)
assets/fonts/   Menbere, Sadiss, Brana (font.et, SIL OFL)
```
