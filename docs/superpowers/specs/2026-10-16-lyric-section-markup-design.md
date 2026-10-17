# Lyric Section Markup — Design

**Date:** 2026-10-16
**Project:** lyriqa
**Status:** Approved by user (grammar approved verbatim in discussion)
**Branch:** feature/lyric-sections (off feature/category-groups — shared dev-DB
migration lineage + inherited trgm `@@index` declarations)

## Problem

Lyric bodies support only two section kinds — verse and chorus (`[chorus]`
marker + wiki አዝ፦/አዝማች፦ normalization). Contributors and admins need the full
structural vocabulary (pre-chorus, bridge, instrumental bridge, intro, outro…)
plus admin-defined custom section types with theming (italic/bold/underline,
color, indentation). Theming must NOT live in the lyric text.

## Design goals

1. Readable raw text; human-readable correction diffs.
2. Zero migration: every existing body parses identically.
3. Graceful degradation: unknown markup renders as a labeled section, never errors.
4. Markup carries type identity only; theming lives in a `SectionType` registry.
5. Amharic-first aliases (አዝማች = chorus, ድልድይ = bridge, …).

## The grammar

```
body     := section*
section  := header? line+            # blank line(s) end a section
          | header                   # explicit header may own zero lines
header   := "[" type [ordinal] ["x" N] "]"    alone on a line
          | "[:" free label "]"               one-off custom section
type     := SectionType slug | nameLatin | ግዕዝ name (case-insensitive)
ordinal  := integer                  # [verse 2] → numbered display label
"x" N    := section-level repeat     # [chorus x2]
```

Rules:
- A header applies to the block that follows, ending at the next blank line or
  header. No closing tags. Headerless blocks are verses (today's behavior).
- Explicit-header sections may be empty (`[instrumental]`) — the one behavior
  change vs today's "drop empty stanzas" (headerless empties are still dropped).
- Unknown `[token]` → custom section labeled with the raw token. `[: ላቤል]` →
  one-off custom section with that label. Both use default styling.
- Line-level repeats `(2x)`/`(፪x)` remain untouched free text.
- No inline emphasis in v1; no multi-block sections (blank line always splits).

## Retrofit (WikiMezmur compatibility layer)

- አዝ፦ / አዝማች፦ / አዝ: line prefixes keep normalizing to a `[chorus]` header
  (existing `AZ_MARKER` logic).
- The `collapseDegenerate` and `expandChorusesByRepetition` heuristics run ONLY
  when the body contains no headers other than chorus-type ones. A body using
  the grammar is authoritative; heuristics stand down.

## Data model

```prisma
model SectionType {
  id         String  @id @default(cuid())
  slug       String  @unique // referenced by [slug] headers
  name       String // ግዕዝ, e.g. ድልድይ
  nameLatin  String // e.g. Bridge
  labelShown Boolean @default(true)  // render the "ስም · Latin" kicker?
  highlight  Boolean @default(false) // boxed treatment (accent left bar + deep-paper bg)
  italic     Boolean @default(false)
  bold       Boolean @default(false)
  underline  Boolean @default(false)
  color      String? // theme token: accent | gold | ink | muted (label/bar color)
  indent     Int     @default(0) // 0–3 levels
  builtin    Boolean @default(false) // verse + chorus: parser semantics depend; undeletable
}
```

Seeds (admin-renameable; only `verse` and `chorus` are `builtin`):

| slug | ግዕዝ | Latin | style |
| --- | --- | --- | --- |
| intro | መግቢያ | Intro | — |
| verse | ቁጥር | Verse | labelShown: false (unlabeled today; ordinal still shows when given) |
| pre-chorus | ቅድመ አዝማች | Pre-Chorus | — |
| chorus | አዝማች | Chorus | highlight, italic, color accent — reproduces today's rendering exactly |
| post-chorus | ድኅረ አዝማች | Post-Chorus | — |
| refrain | ምላሽ | Refrain | — |
| bridge | ድልድይ | Bridge | — |
| instrumental | የሙዚቃ ክፍል | Instrumental | — |
| interlude | መሸጋገሪያ | Interlude | — |
| solo | ሶሎ | Solo | — |
| vamp | ቫምፕ | Vamp | — |
| tag | መደምደሚያ | Tag | — |
| outro | መዝጊያ | Outro | — |

Deleting a non-builtin type is allowed and safe by design: its `[slug]` headers
degrade to custom-labeled sections. No usage scan needed.

## Parser

`src/lib/lyrics.ts`:

```ts
export type SectionTypeInfo = { slug: string; name: string; nameLatin: string };
export type Section = {
  type: string;        // SectionType slug, or "custom"
  label?: string;      // custom label / unknown raw token
  ordinal?: number;
  repeat?: number;
  lines: string[];
};
export function parseLyrics(body: string, types?: SectionTypeInfo[]): Section[];
export function stripSectionHeaders(body: string): string; // for searchText
```

Without `types`, only the builtin verse/chorus aliases resolve (keeps old call
sites and tests meaningful). `Stanza` is replaced by `Section` everywhere
(LyricsBody, Presenter, SongPeek, LyricsEditor).

A cached server helper `getSectionTypes()` (React `cache()` over
`prisma.sectionType.findMany`) feeds pages; client components receive the list
as a prop.

## Rendering

`LyricsBody` (and Presenter/SongPeek) style sections from the registry row:
highlight → the current `.chorus` boxed treatment (class renamed `.highlight`,
with `.chorus` kept as an alias on chorus sections for compatibility);
italic/bold/underline → classes; indent → `paddingLeft: indent * 1.4rem`;
color token → label/bar color. Label kicker: `ስም · Latin` (+ ordinal, + ×N).

## Editor

`LyricsEditor` section dropdown is driven by the types list + a "ሌላ… · Custom"
option revealing a free-label input (compiles to `[: label]`).
`sectionsToBody`/`bodyToSections` round-trip the grammar, including ordinals
and section repeats (`x N` header suffix replaces the current last-line `(Nx)`
hack for section-level repeats; line-level repeats in text stay untouched).
Both ContributeForm and admin SongForm pass the types list down.

## Search

`searchText` must not index markup: `stripSectionHeaders(body)` is applied at
the three build sites (`crud.ts` upsertSong, `review.ts` approve, `seed.ts`).

## Admin

`/admin/sections`: list of types with inline edit (labels, style toggles,
color, indent) and a live mini-preview per row; create form; delete
(ConfirmDialog) for non-builtin rows. Nav link added to AdminNav. Server
actions `upsertSectionType` / `deleteSectionType` follow the house pattern
(`requireAdmin`, `CrudResult`, `revalidatePath`).

## Error handling

- Parser never throws on malformed headers — fall through to custom/verse.
- `deleteSectionType` refuses builtin rows (error string), allows the rest.
- Color accepts only the four tokens; anything else stored as null.

## Testing

- vitest: grammar cases in `lyrics.test.ts` (aliases, ordinals, repeats,
  custom, unknown, empty explicit sections, heuristics gating, header
  stripping); round-trip cases in `LyricsEditor.test.ts`. Existing tests
  updated from `{kind}` to `{type}` shape.
- Playwright: admin creates a custom type, song body using `[bridge]`,
  `[: ላቤል]` and `[instrumental]` renders labels/styling; /admin/sections CRUD.

## Out of scope

- Inline (per-word) emphasis; multi-block sections; chords; per-song style
  overrides; migration of existing bodies (none needed).
