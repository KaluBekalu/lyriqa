export type SectionTypeInfo = { slug: string; name: string; nameLatin: string };
export type Section = {
  type: string;
  label?: string;
  ordinal?: number;
  repeat?: number;
  lines: string[];
};

/**
 * Parse a lyrics body into sections. Sections are separated by blank lines.
 * A section whose first line is `[chorus]` is a chorus (marker not displayed).
 *
 * Degenerate bodies — where the transcriber left a blank line after every
 * single line, so "sections" are all one line — are collapsed back into
 * contiguous blocks so they don't render with huge gaps.
 */
// Wiki transcriber convention: chorus lines start with "አዝ፦", "አዝ:",
// "አዝማች፦" or bare "አዝ " — normalize them to our [chorus] section marker.
// (አዝ must be followed by punctuation/space so words like አዝማሪ don't match.)
const AZ_MARKER = /^(?:አዝማች|አዝ)(?=\s|[፦:\-–—።.]|$)\s*[፦:\-–—።.]*\s*/;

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
  // Strip parser-rejected repeat markers like [2x] (digits + x with no section name)
  token = token.replace(/^\d+\s*[x×]\s*$/i, "").trim();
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

/**
 * Assign display ordinals to verses in document order. Explicit [verse N]
 * ordinals win and advance the counter. Bodies with fewer than two verses
 * stay unnumbered (a lone "ቁጥር 1" is noise).
 */
export function numberVerses(sections: Section[]): Section[] {
  if (sections.filter((s) => s.type === "verse").length < 2) return sections;
  let next = 1;
  return sections.map((s) => {
    if (s.type !== "verse") return s;
    const ordinal = s.ordinal ?? next;
    next = ordinal + 1;
    return { ...s, ordinal };
  });
}

export function stripSectionHeaders(body: string): string {
  return body
    .split("\n")
    .filter((l) => parseHeader(l.trim(), BUILTIN_ALIASES) === null)
    .join("\n");
}

function normalizeChorusMarkers(body: string): string {
  return body
    .split("\n")
    .flatMap((line) => {
      const m = line.trim().match(AZ_MARKER);
      if (!m) return [line];
      const rest = line.trim().slice(m[0].length).trim();
      // blank line forces a section boundary before the chorus
      return rest ? ["", "[chorus]", rest] : ["", "[chorus]"];
    })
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

/** Normalize a line for repetition comparison: ignore repeat markers like
 * (2x)/(፪x), punctuation and spacing differences. */
function lineKey(l: string): string {
  return l
    .replace(/\(\s*[0-9፩-፱]+\s*[xX×]\s*\)/g, "")
    .replace(/[፡።፣፤'"'".,!?]/g, "")
    .replace(/\s+/g, "")
    .trim();
}

/**
 * The አዝ marker says where a chorus STARTS but not where it ENDS — in
 * blank-line-everywhere transcriptions the continuation lines land in the
 * following verse block. But choruses repeat: when the same marked block
 * occurs more than once, the longest line-sequence common to every
 * occurrence is the full chorus. Pull those lines out of the verses.
 */
function expandChorusesByRepetition(sections: Section[]): Section[] {
  const chorusSeeds = sections.filter((s) => s.type === "chorus");
  if (chorusSeeds.length < 2) return sections;

  // flatten to lines, remembering section type boundaries
  const flat: { text: string; key: string; type: string }[] = [];
  const starts: number[] = []; // flat index where each chorus section begins
  for (const s of sections) {
    if (s.type === "chorus") starts.push(flat.length);
    for (const l of s.lines) flat.push({ text: l, key: lineKey(l), type: s.type });
  }

  // group chorus occurrences by their first line
  const groups = new Map<string, number[]>();
  for (const idx of starts) {
    const k = flat[idx]?.key;
    if (!k) continue;
    groups.set(k, [...(groups.get(k) ?? []), idx]);
  }

  // for each group with ≥2 occurrences, find the longest common extension
  const chorusRanges: Array<[number, number]> = []; // [start, endExclusive]
  for (const positions of groups.values()) {
    if (positions.length < 2) continue;
    let len = 1;
    extend: while (true) {
      const next = positions.map((p) => flat[p + len]?.key);
      if (next.some((k) => k === undefined)) break;
      if (new Set(next).size !== 1) break extend;
      // never swallow a following chorus occurrence into this one
      if (positions.some((p) => starts.includes(p + len))) break;
      len++;
    }
    for (const p of positions) chorusRanges.push([p, p + len]);
  }
  if (chorusRanges.length === 0) return sections;

  const isChorusLine = new Array(flat.length).fill(false);
  for (const [a, b] of chorusRanges) {
    for (let i = a; i < b; i++) isChorusLine[i] = true;
  }

  // rebuild sections from the flat line list along chorus/verse boundaries,
  // preserving original section breaks where types don't change
  const out: Section[] = [];
  let i = 0;
  for (const s of sections) {
    let current: Section | null = null;
    for (const l of s.lines) {
      const type = isChorusLine[i] ? "chorus" : "verse";
      if (!current || current.type !== type) {
        current = { type, lines: [] };
        out.push(current);
      }
      current.lines.push(l);
      i++;
    }
  }
  // merge adjacent chorus fragments split only by original section borders
  const merged: Section[] = [];
  for (const s of out) {
    const prev = merged[merged.length - 1];
    if (prev && prev.type === "chorus" && s.type === "chorus") {
      prev.lines.push(...s.lines);
    } else {
      merged.push(s);
    }
  }
  return merged;
}

function collapseDegenerate(sections: Section[]): Section[] {
  if (sections.length < 4) return sections;
  const singles = sections.filter((s) => s.lines.length === 1).length;
  if (singles / sections.length < 0.8) return sections;

  // Merge runs of single-line verses; keep chorus/multi-line sections intact.
  const out: Section[] = [];
  for (const s of sections) {
    const prev = out[out.length - 1];
    if (
      s.type === "verse" &&
      s.lines.length === 1 &&
      prev?.type === "verse"
    ) {
      prev.lines.push(...s.lines);
    } else {
      out.push({ type: s.type, lines: [...s.lines] });
    }
  }
  return out;
}

/** Split oversized sections into display chunks (e.g. presenter slides). */
export function chunkSections(sections: Section[], maxLines = 6): Section[] {
  const out: Section[] = [];
  for (const s of sections) {
    if (s.lines.length <= maxLines + 2) {
      out.push(s);
      continue;
    }
    for (let i = 0; i < s.lines.length; i += maxLines) {
      out.push(
        i === 0
          ? { ...s, lines: s.lines.slice(i, i + maxLines) }
          : { type: s.type, lines: s.lines.slice(i, i + maxLines) }
      );
    }
  }
  return out;
}
