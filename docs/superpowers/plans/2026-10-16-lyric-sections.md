# Lyric Section Markup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Formalized bracket-header markup for lyric sections (any registered or custom type, ordinals, repeats) with a themable `SectionType` registry, grammar-aware editor, renderer, search stripping, admin CRUD, and tests.

**Architecture:** `Song.body` stays plain text; `parseLyrics` grows a grammar on top of today's `[chorus]` convention with a WikiMezmur compatibility layer. Theming lives in a new `SectionType` table consumed by renderer/editor via a cached server helper.

**Tech Stack:** Next.js 16, Prisma 7/Postgres, Tailwind 4, vitest (unit), Playwright (e2e).

**Spec:** `docs/superpowers/specs/2026-10-16-lyric-section-markup-design.md`

## Global Constraints

- Every existing body must parse identically (except: explicitly-headed empty sections are now kept). All current vitest cases keep passing after the `{kind}` → `{type}` shape rename.
- Heuristics (`collapseDegenerate`, `expandChorusesByRepetition`) run ONLY when the body has no structure beyond chorus headers (no other types, no custom, no ordinals/repeats).
- Unknown `[token]` → `{ type: "custom", label: token }`; `[: ላቤል]` → custom with label. Parser never throws.
- Theming never appears in body text. Color column accepts only tokens `accent | gold | ink | muted` (else null). Indent clamped 0–3.
- `verse` and `chorus` are `builtin: true` — labels/styles editable, never deletable, slugs immutable.
- Server actions follow the house pattern: `requireAdmin()`, `CrudResult`, `revalidatePath("/", "layout")`.
- **Migration safety:** generate with `--create-only` and verify the SQL contains ONLY the SectionType CreateTable/CreateIndex — no `DROP INDEX` (the schema's Gin `@@index` declarations inherited from the base branch prevent drift drops; verify anyway).
- **PRECONDITION (user-gated):** the dev DB still has the deleted `restore_trgm_indexes` migration recorded; `prisma migrate dev` will refuse until the pending `npx prisma migrate reset` has been run (wipes dev DB, re-seeds). Task 1 must not start before the controller confirms the reset happened.

**Verification:** `npx vitest run` for units; `npx tsc --noEmit` (+ `npx next typegen` after route changes); `npm run build`; e2e on port 3077 per Task 7.

---

### Task 1: SectionType model, migration, seeds, server helper

**Files:**
- Modify: `prisma/schema.prisma` (append model)
- Create: `prisma/migrations/<timestamp>_section_types/migration.sql` (via `--create-only`)
- Modify: `prisma/seed-data.ts` (append `SECTION_TYPES`), `prisma/seed.ts` (upsert loop)
- Create: `src/lib/sections.ts`

**Interfaces:**
- Produces: `prisma.sectionType`; `SECTION_TYPES` seed export; `getSectionTypes(): Promise<SectionType[]>` (React-cached, ordered by `nameLatin`).

- [ ] **Step 1: Append the model to `prisma/schema.prisma`**

```prisma
model SectionType {
  id         String  @id @default(cuid())
  slug       String  @unique // referenced by [slug] headers in lyric bodies
  name       String // ግዕዝ, e.g. ድልድይ
  nameLatin  String // e.g. Bridge
  labelShown Boolean @default(true)
  highlight  Boolean @default(false) // boxed treatment (accent bar + deep-paper bg)
  italic     Boolean @default(false)
  bold       Boolean @default(false)
  underline  Boolean @default(false)
  color      String? // token: accent | gold | ink | muted
  indent     Int     @default(0) // 0–3
  builtin    Boolean @default(false)
}
```

- [ ] **Step 2: Migrate (create-only, inspect, apply)**

Run: `npx prisma migrate dev --create-only --name section_types`
Inspect the generated SQL: must contain ONLY `CREATE TABLE "SectionType"` + its unique index. If any `DROP INDEX` appears, STOP and report (schema drift regression).
Run: `npx prisma migrate dev` — applies cleanly.

- [ ] **Step 3: Seeds**

Append to `prisma/seed-data.ts`:

```ts
export const SECTION_TYPES = [
  { slug: "intro", name: "መግቢያ", nameLatin: "Intro" },
  { slug: "verse", name: "ቁጥር", nameLatin: "Verse", labelShown: false, builtin: true },
  { slug: "pre-chorus", name: "ቅድመ አዝማች", nameLatin: "Pre-Chorus" },
  {
    slug: "chorus", name: "አዝማች", nameLatin: "Chorus",
    highlight: true, italic: true, color: "accent", builtin: true,
  },
  { slug: "post-chorus", name: "ድኅረ አዝማች", nameLatin: "Post-Chorus" },
  { slug: "refrain", name: "ምላሽ", nameLatin: "Refrain" },
  { slug: "bridge", name: "ድልድይ", nameLatin: "Bridge" },
  { slug: "instrumental", name: "የሙዚቃ ክፍል", nameLatin: "Instrumental" },
  { slug: "interlude", name: "መሸጋገሪያ", nameLatin: "Interlude" },
  { slug: "solo", name: "ሶሎ", nameLatin: "Solo" },
  { slug: "vamp", name: "ቫምፕ", nameLatin: "Vamp" },
  { slug: "tag", name: "መደምደሚያ", nameLatin: "Tag" },
  { slug: "outro", name: "መዝጊያ", nameLatin: "Outro" },
];
```

In `prisma/seed.ts`, import `SECTION_TYPES` alongside the existing imports and add (before the groups loop):

```ts
  for (const t of SECTION_TYPES) {
    await prisma.sectionType.upsert({
      where: { slug: t.slug },
      update: {}, // admin-edited labels/styles win over seed on re-run
      create: t,
    });
  }
```

Run: `npx tsx prisma/seed.ts` — exits 0; then verify 13 rows:
`npx tsx -e "...count sectionType..."` (wrap top-level await in `async function main(){} main();`).

- [ ] **Step 4: Server helper**

Create `src/lib/sections.ts`:

```ts
import { cache } from "react";
import { prisma } from "@/lib/db";

/** All section types, cached per request. Renderer + editor both consume this. */
export const getSectionTypes = cache(async () =>
  prisma.sectionType.findMany({ orderBy: { nameLatin: "asc" } })
);
```

- [ ] **Step 5: Verify + commit**

`npx tsc --noEmit` PASS.

```bash
git add prisma/schema.prisma prisma/migrations prisma/seed-data.ts prisma/seed.ts src/lib/sections.ts
git commit -m "feat: SectionType registry — model, seeds, cached helper"
```

---

### Task 2: Grammar parser (TDD)

**Files:**
- Modify: `src/lib/lyrics.ts` (grammar + `Section` type + heuristics gating + `stripSectionHeaders`)
- Modify: `src/lib/lyrics.test.ts` (shape rename + new grammar cases)

**Interfaces (later tasks consume exactly these):**

```ts
export type SectionTypeInfo = { slug: string; name: string; nameLatin: string };
export type Section = {
  type: string;        // slug, or "custom"
  label?: string;      // custom label / unknown raw token
  ordinal?: number;    // [verse 2]
  repeat?: number;     // [chorus x2]
  lines: string[];
};
export function parseLyrics(body: string, types?: SectionTypeInfo[]): Section[];
export function chunkSections(sections: Section[], maxLines?: number): Section[]; // renamed from chunkStanzas
export function stripSectionHeaders(body: string): string;
```

- [ ] **Step 1: Write the failing tests**

In `src/lib/lyrics.test.ts`: globally rename expected `kind:` to `type:` in existing cases (values stay `"verse"`/`"chorus"`), rename `chunkStanzas` imports/uses to `chunkSections`, then append:

```ts
import type { SectionTypeInfo } from "./lyrics";
import { stripSectionHeaders } from "./lyrics";

const TYPES: SectionTypeInfo[] = [
  { slug: "verse", name: "ቁጥር", nameLatin: "Verse" },
  { slug: "chorus", name: "አዝማች", nameLatin: "Chorus" },
  { slug: "bridge", name: "ድልድይ", nameLatin: "Bridge" },
  { slug: "instrumental", name: "የሙዚቃ ክፍል", nameLatin: "Instrumental" },
];

describe("section grammar", () => {
  it("resolves slug, Latin and ግዕዝ aliases case-insensitively", () => {
    const out = parseLyrics("[Bridge]\nመስመር\n\n[ድልድይ]\nሁለት", TYPES);
    expect(out.map((s) => s.type)).toEqual(["bridge", "bridge"]);
  });

  it("parses ordinal and repeat suffixes", () => {
    const out = parseLyrics("[verse 2]\nሀ\n\n[chorus x2]\nለ\n\n[verse 3 x4]\nመ", TYPES);
    expect(out[0]).toMatchObject({ type: "verse", ordinal: 2 });
    expect(out[1]).toMatchObject({ type: "chorus", repeat: 2 });
    expect(out[2]).toMatchObject({ type: "verse", ordinal: 3, repeat: 4 });
  });

  it("keeps explicit empty sections, drops headerless empties", () => {
    const out = parseLyrics("[instrumental]\n\nሀ", TYPES);
    expect(out[0]).toMatchObject({ type: "instrumental", lines: [] });
    expect(out[1].lines).toEqual(["ሀ"]);
  });

  it("maps unknown tokens and [: label] to custom", () => {
    const out = parseLyrics("[whatever]\nሀ\n\n[: የመዘምራን ክፍል]\nለ", TYPES);
    expect(out[0]).toMatchObject({ type: "custom", label: "whatever" });
    expect(out[1]).toMatchObject({ type: "custom", label: "የመዘምራን ክፍል" });
  });

  it("treats two headers in one block as two sections", () => {
    const out = parseLyrics("[bridge]\n[chorus]\nለ", TYPES);
    expect(out[0]).toMatchObject({ type: "bridge", lines: [] });
    expect(out[1]).toMatchObject({ type: "chorus", lines: ["ለ"] });
  });

  it("defaults to builtin aliases when no types passed", () => {
    const out = parseLyrics("[አዝማች]\nሀ");
    expect(out[0].type).toBe("chorus");
  });

  it("gates heuristics: explicit structure disables degenerate collapse", () => {
    const body = "[bridge]\nሀ\n\nለ\n\nሐ\n\nመ\n\nሠ\n\nረ";
    const out = parseLyrics(body, TYPES);
    // single-line verses stay separate — transcriber's structure is authoritative
    expect(out.length).toBeGreaterThan(2);
  });

  it("still runs heuristics on chorus-only bodies", () => {
    const body = "መስመር አንድ\n\nመስመር ሁለት\n\nመስመር ሶስት\n\nመስመር አራት\n\nመስመር አምስት";
    expect(parseLyrics(body, TYPES)).toHaveLength(1); // degenerate collapse intact
  });
});

describe("stripSectionHeaders", () => {
  it("removes header lines, keeps lyric lines", () => {
    expect(stripSectionHeaders("[chorus x2]\nሀለም\n[: ልዩ]\nሁለት")).toBe("ሀለም\nሁለት");
  });
});
```

- [ ] **Step 2: Run to verify failures**

Run: `npx vitest run src/lib/lyrics.test.ts` — existing cases fail on the `kind→type` rename until implemented; new cases fail.

- [ ] **Step 3: Implement**

Rewrite the top of `src/lib/lyrics.ts` (keep `normalizeChorusMarkers`, `lineKey`, `expandChorusesByRepetition`, `collapseDegenerate` bodies, renaming their `kind` field accesses to `type`):

```ts
export type SectionTypeInfo = { slug: string; name: string; nameLatin: string };
export type Section = {
  type: string;
  label?: string;
  ordinal?: number;
  repeat?: number;
  lines: string[];
};

const BUILTIN_ALIASES: SectionTypeInfo[] = [
  { slug: "verse", name: "ቁጥር", nameLatin: "Verse" },
  { slug: "chorus", name: "አዝማች", nameLatin: "Chorus" },
];

const HEADER_RE = /^\[\s*(:?)\s*([^\]]*?)\s*\]$/;

type Header = Omit<Section, "lines">;

function parseHeader(line: string, types: SectionTypeInfo[]): Header | null {
  const m = line.trim().match(HEADER_RE);
  if (!m) return null;
  const [, colon, inner] = m;
  if (colon) return inner ? { type: "custom", label: inner } : null;
  let token = inner;
  let repeat: number | undefined;
  let ordinal: number | undefined;
  const rep = token.match(/\s*[x×]\s*(\d+)\s*$/i);
  if (rep) {
    repeat = parseInt(rep[1], 10);
    token = token.slice(0, rep.index).trim();
  }
  const ord = token.match(/\s+(\d+)$/);
  if (ord) {
    ordinal = parseInt(ord[1], 10);
    token = token.slice(0, ord.index).trim();
  }
  if (!token) return null;
  const lower = token.toLowerCase();
  const t = types.find(
    (t) =>
      t.slug.toLowerCase() === lower ||
      t.nameLatin.toLowerCase() === lower ||
      t.name === token
  );
  return t ? { type: t.slug, ordinal, repeat } : { type: "custom", label: token, ordinal, repeat };
}

export function stripSectionHeaders(body: string): string {
  return body
    .split("\n")
    .filter((l) => !HEADER_RE.test(l.trim()))
    .join("\n");
}

export function parseLyrics(
  body: string,
  types: SectionTypeInfo[] = BUILTIN_ALIASES
): Section[] {
  const all = types.some((t) => t.slug === "chorus")
    ? types
    : [...BUILTIN_ALIASES, ...types];

  const blocks = normalizeChorusMarkers(body)
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/);

  const sections: Section[] = [];
  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    let header: Header | null = null;
    let started = false; // saw a header in this block
    let cur: string[] = [];
    const flush = () => {
      if (header) sections.push({ ...header, lines: cur });
      else if (cur.length > 0) sections.push({ type: "verse", lines: cur });
      header = null;
      cur = [];
    };
    for (const line of lines) {
      const h = parseHeader(line, all);
      if (h) {
        if (started || cur.length > 0) flush();
        header = h;
        started = true;
      } else {
        cur.push(line);
      }
    }
    flush();
  }

  const hasStructure = sections.some(
    (s) =>
      (s.type !== "verse" && s.type !== "chorus") ||
      s.ordinal !== undefined ||
      s.repeat !== undefined
  );
  if (hasStructure) return sections;
  return expandChorusesByRepetition(collapseDegenerate(sections));
}
```

Then: rename `chunkStanzas` → `chunkSections` with `Section` in/out, spreading non-`lines` fields onto each chunk. Inside `expandChorusesByRepetition`/`collapseDegenerate`, replace `Stanza` with `Section` and `.kind` with `.type` (comparisons against `"chorus"`/`"verse"` unchanged). Delete the old `Stanza` type.

- [ ] **Step 4: Run tests**

`npx vitest run src/lib/lyrics.test.ts` — all pass. Expect `npx tsc --noEmit` to FAIL in `LyricsEditor.tsx` / `LyricsBody.tsx` / `Presenter.tsx` / `SongPeek.tsx` (old `Stanza`/`kind` consumers) — those are Tasks 3–4. Note the failures in the report; do not fix them here.

- [ ] **Step 5: Commit**

```bash
git add src/lib/lyrics.ts src/lib/lyrics.test.ts
git commit -m "feat: section grammar parser with heuristics gating and header stripping"
```

---

### Task 3: Editor round-trip + UI (TDD)

**Files:**
- Modify: `src/components/LyricsEditor.tsx`, `src/components/LyricsEditor.test.ts`
- Modify: callers to pass `types`: `src/components/ContributeForm.tsx` and its page `src/app/contribute/page.tsx` (fetch via `getSectionTypes()`, map to `SectionTypeInfo` + label data)

**Interfaces:**
- `EditorSection = { id: number; type: string; label: string; text: string; repeat: number; ordinal?: number }` (`type: "custom"` uses `label`)
- `bodyToSections(body: string, types: SectionTypeInfo[]): EditorSection[]`
- `sectionsToBody(sections: EditorSection[]): string`
- `LyricsEditor({ name, initialBody, error, types })` where `types: { slug; name; nameLatin }[]`

- [ ] **Step 1: Failing tests** — in `LyricsEditor.test.ts`, update existing round-trip cases to the new signatures and add:

```ts
const TYPES = [
  { slug: "verse", name: "ቁጥር", nameLatin: "Verse" },
  { slug: "chorus", name: "አዝማች", nameLatin: "Chorus" },
  { slug: "bridge", name: "ድልድይ", nameLatin: "Bridge" },
];

describe("grammar round-trip", () => {
  it("emits headers for non-verse sections and verse ordinals/repeats", () => {
    const body = sectionsToBody([
      { id: 1, type: "verse", label: "", text: "ሀ", repeat: 1 },
      { id: 2, type: "bridge", label: "", text: "ለ", repeat: 1 },
      { id: 3, type: "chorus", label: "", text: "ሐ", repeat: 2 },
      { id: 4, type: "custom", label: "ልዩ", text: "መ", repeat: 1 },
      { id: 5, type: "verse", label: "", text: "ሠ", repeat: 3 },
    ]);
    expect(body).toBe("ሀ\n\n[bridge]\nለ\n\n[chorus x2]\nሐ\n\n[: ልዩ]\nመ\n\n[verse x3]\nሠ");
  });

  it("round-trips: parse(emit(x)) preserves type, repeat and custom labels", () => {
    const body = "[bridge]\nለ\n\n[chorus x2]\nሐ\n\n[: ልዩ]\nመ";
    const sections = bodyToSections(body, TYPES);
    expect(sections.map((s) => [s.type, s.repeat, s.label])).toEqual([
      ["bridge", 1, ""],
      ["chorus", 2, ""],
      ["custom", 1, "ልዩ"],
    ]);
    expect(sectionsToBody(sections)).toBe(body);
  });

  it("still extracts legacy last-line (Nx) repeats", () => {
    const sections = bodyToSections("[chorus]\nሀ ለም (2x)", TYPES);
    expect(sections[0].repeat).toBe(2);
    expect(sections[0].text).toBe("ሀ ለም");
  });
});
```

- [ ] **Step 2: Run to verify failure** — `npx vitest run src/components/LyricsEditor.test.ts`

- [ ] **Step 3: Implement transforms**

In `LyricsEditor.tsx`:

```ts
export type EditorSection = {
  id: number;
  type: string;   // SectionType slug, or "custom"
  label: string;  // custom display label when type === "custom"
  text: string;
  repeat: number;
  ordinal?: number;
};

export function bodyToSections(
  body: string,
  types: SectionTypeInfo[]
): EditorSection[] {
  if (!body.trim()) return [makeSection()];
  return parseLyrics(body, types).map((st) => {
    let repeat = st.repeat ?? 1;
    const lines = [...st.lines];
    if (st.repeat === undefined) {
      const last = lines[lines.length - 1] ?? "";
      const m = last.match(REPEAT_RE);
      if (m) {
        repeat = ETH_DIGITS[m[1]] ?? parseInt(m[1], 10) ?? 1;
        lines[lines.length - 1] = last.replace(REPEAT_RE, "").trim();
      }
    }
    return makeSection({
      type: st.type,
      label: st.label ?? "",
      ordinal: st.ordinal,
      text: lines.join("\n"),
      repeat,
    });
  });
}

export function sectionsToBody(sections: EditorSection[]): string {
  return sections
    .filter((s) => s.text.trim() || s.type !== "verse")
    .map((s) => {
      const text = s.text
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .join("\n");
      let header = "";
      if (s.type === "custom") {
        header = `[: ${s.label.trim() || "ክፍል"}]`;
      } else if (s.type !== "verse" || s.ordinal || s.repeat > 1) {
        const bits = [s.type];
        if (s.ordinal) bits.push(String(s.ordinal));
        header = `[${bits.join(" ")}${s.repeat > 1 ? ` x${s.repeat}` : ""}]`;
      }
      return header ? (text ? `${header}\n${text}` : header) : text;
    })
    .join("\n\n");
}
```

(`makeSection` default becomes `{ type: "verse", label: "", text: "", repeat: 1 }`. Note the repeat encoding change: section repeats now live in the header, not a synthetic last-line `(Nx)` — legacy bodies still parse via the `REPEAT_RE` fallback.)

- [ ] **Step 4: UI**

- `LyricsEditor` gains a required `types: SectionTypeInfo[]` prop; pass it to `bodyToSections`.
- The kind `<select>` options become: every type (`{name} · {nameLatin}`, value = slug) plus `<option value="custom">ሌላ… · Custom</option>`. When `type === "custom"`, render a text input bound to `s.label` (placeholder `የክፍሉ ስም`) next to the select.
- Chorus-specific styling checks (`s.kind === "chorus"`) become `s.type === "chorus"`.
- Add buttons: keep `+ ቁጥር ጨምር` / `+ አዝማች ጨምር` (`add("verse")` / `add("chorus")`), and add a third `<select>`-style "+" menu listing the remaining types + custom (`onChange` adds that section and resets to placeholder).
- Update the instructions block's second bullet to mention other section kinds exist.

Callers: `src/app/contribute/page.tsx` fetches `const sectionTypes = await getSectionTypes()` and passes `types={sectionTypes.map(({ slug, name, nameLatin }) => ({ slug, name, nameLatin }))}` through `ContributeForm` to `LyricsEditor` (add the prop to `ContributeForm`). The admin `SongForm` keeps its raw textarea (admins hand-type the grammar) — add one muted helper line under the textarea: `ክፍሎች፦ [አዝማች], [bridge], [verse 2], [chorus x2], [: ልዩ ስም]`.

- [ ] **Step 5: Verify + commit**

`npx vitest run` all green; `npx tsc --noEmit` — remaining failures must be ONLY in `LyricsBody`/`Presenter`/`SongPeek` (Task 4's files); `git add`+commit `"feat: grammar-aware lyrics editor with registry-driven section types"`.

---

### Task 4: Renderer + CSS + call sites

**Files:**
- Modify: `src/components/LyricsBody.tsx`, `src/components/Presenter.tsx`, `src/components/SongPeek.tsx`, `src/app/globals.css`
- Modify: every `parseLyrics`/`Stanza`/`chunkStanzas` call site (grep `parseLyrics\|chunkStanzas\|Stanza` under `src/app` and `src/components`) — pass `types` fetched via `getSectionTypes()` from the nearest server component.

**Interfaces:**
- `LyricsBody({ body, types })`, Presenter page passes `sections` + `types`; `types` here is the FULL `SectionType` row array (styling fields needed).

- [ ] **Step 1: Shared style mapper** — add to `src/lib/sections.ts`:

```ts
import type { SectionType } from "@/generated/prisma/client";
import type { Section } from "@/lib/lyrics";

export const COLOR_TOKENS = ["accent", "gold", "ink", "muted"] as const;

export function sectionDisplay(s: Section, byType: Map<string, SectionType>) {
  const t = s.type === "custom" ? undefined : byType.get(s.type);
  const labelBase =
    s.type === "custom"
      ? s.label ?? ""
      : t && (t.labelShown || s.ordinal)
        ? `${t.name}${s.ordinal ? ` ${s.ordinal}` : ""} · ${t.nameLatin}`
        : "";
  const label = labelBase + (s.repeat && s.repeat > 1 ? ` ×${s.repeat}` : "");
  const classes = [
    "stanza",
    t?.highlight ? "highlight" : "",
    s.type === "chorus" ? "chorus" : "", // back-compat hook for CSS/tests
    t?.italic ? "italic" : "",
    t?.bold ? "font-bold" : "",
    t?.underline ? "underline" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const style =
    t && t.indent > 0 ? { paddingLeft: `${t.indent * 1.4}rem` } : undefined;
  const labelStyle = t?.color ? { color: `var(--${t.color})` } : undefined;
  return { label, classes, style, labelStyle };
}
```

- [ ] **Step 2: LyricsBody**

```tsx
import { parseLyrics } from "@/lib/lyrics";
import { sectionDisplay } from "@/lib/sections";
import type { SectionType } from "@/generated/prisma/client";

export function LyricsBody({ body, types }: { body: string; types: SectionType[] }) {
  const byType = new Map(types.map((t) => [t.slug, t]));
  const sections = parseLyrics(body, types);
  return (
    <div className="lyrics">
      {sections.map((s, i) => {
        const d = sectionDisplay(s, byType);
        return (
          <div key={i} className={d.classes} style={d.style}>
            {d.label && (
              <p className="section-label" style={d.labelStyle}>
                {d.label}
              </p>
            )}
            {s.lines.map((line, j) => (
              <p key={j}>{line}</p>
            ))}
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 3: CSS** — in `src/app/globals.css`, generalize the chorus rules: duplicate `.lyrics .chorus { … }` as `.lyrics .highlight { … }` (same declarations) and rename `.lyrics .chorus-label` to `.lyrics .section-label` keeping a `.lyrics .chorus-label` alias with the same block (Presenter still uses it until this task finishes; after Step 4 only `.section-label` is used — keep the alias anyway for print styles safety).

- [ ] **Step 4: Presenter + SongPeek + pages**

- `Presenter.tsx`: `Stanza` import → `Section`; `stanza.kind === "chorus"` checks → `stanza.type === "chorus"`; chorus label line uses the same `section-label` class. It receives `sections` already parsed by its page — update `src/app/songs/[slug]/present/page.tsx` to `parseLyrics(song.body, types)` + `chunkSections`, with `types` from `getSectionTypes()` (pass only if the component needs labels — give Presenter a `byType` map prop if it renders labels, matching Step 2's pattern).
- `SongPeek.tsx`: same mechanical rename; pass `types` from its server parent (grep for `<SongPeek`).
- `src/app/songs/[slug]/page.tsx`: `<LyricsBody body={…} types={await getSectionTypes()} />`.

- [ ] **Step 5: Verify + commit**

`npx vitest run` green; `npx tsc --noEmit` PASS (no remaining `Stanza` references: `grep -rn "Stanza\|chunkStanzas" src` → none); `npm run build` clean.
Visual spot-check on the dev DB: a seeded song with `[chorus]` renders exactly as before (accent bar, italic, "አዝማች · Chorus" label).

```bash
git add -A src/components src/app src/lib/sections.ts
git commit -m "feat: registry-driven section rendering"
```

---

### Task 5: Search text stripping

**Files:**
- Modify: `src/lib/actions/crud.ts` (upsertSong), `src/lib/actions/review.ts` (approve path), `prisma/seed.ts` (song searchText)

- [ ] **Step 1:** At each `buildSearchText(...)` call that includes a lyric body, wrap the body argument: `stripSectionHeaders(body)` (import from `@/lib/lyrics`). Grep: `grep -rn "buildSearchText" src prisma` — update every body-bearing call site.
- [ ] **Step 2:** `npx vitest run` green (Task 2 already covers the function); `npx tsc --noEmit` PASS. Re-run `npx tsx prisma/seed.ts` so seed rows get clean searchText.
- [ ] **Step 3:** Commit `"feat: exclude section markup from searchText"`.

---

### Task 6: Admin section-types page + actions

**Files:**
- Modify: `src/lib/actions/crud.ts` (append two actions)
- Create: `src/app/admin/sections/page.tsx`, `src/components/admin/SectionTypeManager.tsx`
- Modify: `src/components/admin/AdminNav.tsx` (add link, match existing item markup)

**Interfaces:**
- `upsertSectionType(formData): Promise<CrudResult>` — fields: `id?`, `name`, `nameLatin`, checkboxes `labelShown|highlight|italic|bold|underline`, `color` (token or empty), `indent` (0–3)
- `deleteSectionType(id): Promise<CrudResult>` — refuses `builtin`

- [ ] **Step 1: Actions** (append to `crud.ts`):

```ts
const SECTION_COLOR_TOKENS = ["accent", "gold", "ink", "muted"];

export async function upsertSectionType(formData: FormData): Promise<CrudResult> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const nameLatin = String(formData.get("nameLatin") ?? "").trim();
  if (!name || !nameLatin) return { error: "ስም (ግዕዝ) እና Latin ስም ያስፈልጋሉ።" };
  const colorRaw = String(formData.get("color") ?? "");
  const data = {
    name,
    nameLatin,
    labelShown: formData.get("labelShown") === "on",
    highlight: formData.get("highlight") === "on",
    italic: formData.get("italic") === "on",
    bold: formData.get("bold") === "on",
    underline: formData.get("underline") === "on",
    color: SECTION_COLOR_TOKENS.includes(colorRaw) ? colorRaw : null,
    indent: Math.min(3, Math.max(0, Number(formData.get("indent") ?? 0) || 0)),
  };
  if (id) {
    await prisma.sectionType.update({ where: { id }, data }); // slug immutable
  } else {
    let slug = slugify(nameLatin);
    while (await prisma.sectionType.findUnique({ where: { slug } })) slug = `${slug}-2`;
    await prisma.sectionType.create({ data: { ...data, slug } });
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteSectionType(id: string): Promise<CrudResult> {
  await requireAdmin();
  const t = await prisma.sectionType.findUnique({ where: { id } });
  if (!t) return { error: "ክፍሉ አልተገኘም።" };
  if (t.builtin) return { error: "መሠረታዊ ክፍል (ቁጥር/አዝማች) መሰረዝ አይቻልም።" };
  await prisma.sectionType.delete({ where: { id } });
  // existing [slug] markers degrade to custom-labeled sections — safe by design
  revalidatePath("/", "layout");
  return { ok: true };
}
```

- [ ] **Step 2: Page** — `src/app/admin/sections/page.tsx` (house pattern: `force-dynamic`, metadata `"Admin · ክፍሎች"`, fetch `prisma.sectionType.findMany({ orderBy: { nameLatin: "asc" } })`, render `<SectionTypeManager types={...} />` with plain serializable rows).

- [ ] **Step 3: Manager component** — `SectionTypeManager.tsx` client component following `GroupDetail`'s row-edit pattern (`run()` helper, single `pending`, `editingId` toggle, ConfirmDialog for delete): display row = name, nameLatin, builtin badge (`መሠረታዊ`), style summary chips, and a one-line live preview `<p>` styled by the row's fields (italic/bold/underline classes, `color: var(--token)`, `paddingLeft`); edit row = inputs for name/nameLatin, five checkboxes (labelShown ምልክት አሳይ, highlight ማድመቂያ, italic, bold, underline), `<select name="color">` with `—`/accent/gold/ink/muted, `<select name="indent">` 0–3, አስቀምጥ/ተመለስ. Create form at top (same fields, no id). Delete button hidden on `builtin` rows.

- [ ] **Step 4: Nav** — add `ክፍሎች` link to `/admin/sections` in `AdminNav.tsx`, duplicating the existing item markup exactly.

- [ ] **Step 5: Verify + commit** — `npx next typegen && npx tsc --noEmit` PASS; `npm run build` clean (new route listed). Commit `"feat: admin section-types page with themed preview"`.

---

### Task 7: E2E + full suite

**Files:**
- Modify: `e2e/flow.spec.ts` (append one test)

- [ ] **Step 1: Append the test**

```ts
test("section markup: types render, custom sections, admin CRUD", async ({ page }) => {
  const CUSTOM = `ክፍል ${STAMP}`;
  // login
  await page.goto("/admin/login");
  await page.getByLabel("ኢሜይል").fill("admin@lyriqa.local");
  await page.getByLabel("የይለፍ ቃል").fill("change-me-now");
  await page.getByRole("button", { name: "ግባ" }).click();
  await page.waitForURL(/\/admin$/);

  // edit the seed song body to use the grammar
  await page.goto("/admin/songs?q=Eyulign");
  await page.getByRole("link", { name: /እዩልኝ/ }).first().click();
  const bodyBox = page.locator('textarea[name="body"]');
  const original = await bodyBox.inputValue();
  try {
    await bodyBox.fill(
      `[verse 1]\nመጀመሪያ መስመር\n\n[bridge]\nየድልድይ መስመር\n\n[instrumental]\n\n[: ${CUSTOM}]\nልዩ መስመር\n\n[chorus x2]\nየአዝማች መስመር`
    );
    await page.getByRole("button", { name: "አስቀምጥ" }).click();
    await page.waitForURL(/\/admin\/songs$/);

    // public rendering
    await page.goto("/songs/eyulign");
    await expect(page.getByText("ድልድይ · Bridge")).toBeVisible();
    await expect(page.getByText("የሙዚቃ ክፍል · Instrumental")).toBeVisible();
    await expect(page.getByText(CUSTOM)).toBeVisible();
    await expect(page.getByText(/አዝማች · Chorus ×2/)).toBeVisible();
    await expect(page.locator(".lyrics .chorus").first()).toBeVisible(); // styling hook intact

    // admin CRUD for a custom type
    await page.goto("/admin/sections");
    await expect(page.getByText("ድልድይ")).toBeVisible();
    await page.getByLabel("ስም (ግዕዝ)").first().fill(`መከፈቻ ${STAMP}`);
    await page.getByLabel("Name (Latin)").first().fill(`Opening ${STAMP}`);
    await page.getByRole("button", { name: /ጨምር/ }).first().click();
    await expect(page.getByText(`መከፈቻ ${STAMP}`)).toBeVisible();
    // delete it again
    await page
      .locator(".row-hover", { hasText: `መከፈቻ ${STAMP}` })
      .getByRole("button", { name: "ሰርዝ" })
      .click();
    await page.getByRole("button", { name: "አዎ፣ ሰርዝ" }).click();
    await expect(page.getByText(`መከፈቻ ${STAMP}`)).toHaveCount(0);
  } finally {
    // restore the seed song body
    await page.goto("/admin/songs?q=Eyulign");
    await page.getByRole("link", { name: /እዩልኝ/ }).first().click();
    await page.locator('textarea[name="body"]').fill(original);
    await page.getByRole("button", { name: "አስቀምጥ" }).click();
    await page.waitForURL(/\/admin\/songs$/);
  }
});
```

Adapt selectors to the actual SectionTypeManager markup (tighten, never weaken: the five assertions on the public page and the create/delete assertions are the contract).

- [ ] **Step 2:** Dev server on 3077 (background), run `-g "section markup"` until green, then the FULL suite — all tests must pass (especially the category-groups and contribute tests).
- [ ] **Step 3:** Commit `"test: e2e for section markup rendering and admin CRUD"`.

---

## Self-Review Notes

- Spec coverage: grammar+parser (T2), registry (T1), renderer/theming (T4), editor+contribute (T3), search stripping (T5), admin CRUD (T6), e2e (T7). WikiMezmur retrofit = `normalizeChorusMarkers` retained + heuristics gating (T2).
- Repeat-encoding change (header `x N` replaces synthetic last-line `(Nx)`) is called out in T3 with a legacy-extraction fallback and a test.
- `verse`/`chorus` builtin protection enforced in `deleteSectionType`; slug immutability by update `data` omitting slug.
- Type shape consistency: `Section`/`SectionTypeInfo` defined once in T2 and consumed verbatim in T3/T4.
