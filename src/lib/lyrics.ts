export type Stanza = { kind: "verse" | "chorus"; lines: string[] };

/**
 * Parse a lyrics body into stanzas. Stanzas are separated by blank lines.
 * A stanza whose first line is `[chorus]` is a chorus (marker not displayed).
 *
 * Degenerate bodies — where the transcriber left a blank line after every
 * single line, so "stanzas" are all one line — are collapsed back into
 * contiguous blocks so they don't render with huge gaps.
 */
// Wiki transcriber convention: chorus lines start with "አዝ፦", "አዝ:",
// "አዝማች፦" or bare "አዝ " — normalize them to our [chorus] stanza marker.
// (አዝ must be followed by punctuation/space so words like አዝማሪ don't match.)
const AZ_MARKER = /^(?:አዝማች|አዝ)(?=\s|[፦:\-–—።.]|$)\s*[፦:\-–—።.]*\s*/;

function normalizeChorusMarkers(body: string): string {
  return body
    .split("\n")
    .flatMap((line) => {
      const m = line.trim().match(AZ_MARKER);
      if (!m) return [line];
      const rest = line.trim().slice(m[0].length).trim();
      // blank line forces a stanza boundary before the chorus
      return rest ? ["", "[chorus]", rest] : ["", "[chorus]"];
    })
    .join("\n");
}

export function parseLyrics(body: string): Stanza[] {
  const stanzas = normalizeChorusMarkers(body)
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
      if (lines[0]?.toLowerCase() === "[chorus]") {
        return { kind: "chorus" as const, lines: lines.slice(1) };
      }
      return { kind: "verse" as const, lines };
    })
    .filter((s) => s.lines.length > 0);

  return expandChorusesByRepetition(collapseDegenerate(stanzas));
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
function expandChorusesByRepetition(stanzas: Stanza[]): Stanza[] {
  const chorusSeeds = stanzas.filter((s) => s.kind === "chorus");
  if (chorusSeeds.length < 2) return stanzas;

  // flatten to lines, remembering stanza kind boundaries
  const flat: { text: string; key: string; kind: Stanza["kind"] }[] = [];
  const starts: number[] = []; // flat index where each chorus stanza begins
  for (const s of stanzas) {
    if (s.kind === "chorus") starts.push(flat.length);
    for (const l of s.lines) flat.push({ text: l, key: lineKey(l), kind: s.kind });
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
  if (chorusRanges.length === 0) return stanzas;

  const isChorusLine = new Array(flat.length).fill(false);
  for (const [a, b] of chorusRanges) {
    for (let i = a; i < b; i++) isChorusLine[i] = true;
  }

  // rebuild stanzas from the flat line list along chorus/verse boundaries,
  // preserving original stanza breaks where kinds don't change
  const out: Stanza[] = [];
  let i = 0;
  for (const s of stanzas) {
    let current: Stanza | null = null;
    for (const l of s.lines) {
      const kind: Stanza["kind"] = isChorusLine[i] ? "chorus" : "verse";
      if (!current || current.kind !== kind) {
        current = { kind, lines: [] };
        out.push(current);
      }
      current.lines.push(l);
      i++;
    }
  }
  // merge adjacent chorus fragments split only by original stanza borders
  const merged: Stanza[] = [];
  for (const s of out) {
    const prev = merged[merged.length - 1];
    if (prev && prev.kind === "chorus" && s.kind === "chorus") {
      prev.lines.push(...s.lines);
    } else {
      merged.push(s);
    }
  }
  return merged;
}

function collapseDegenerate(stanzas: Stanza[]): Stanza[] {
  if (stanzas.length < 4) return stanzas;
  const singles = stanzas.filter((s) => s.lines.length === 1).length;
  if (singles / stanzas.length < 0.8) return stanzas;

  // Merge runs of single-line verses; keep chorus/multi-line stanzas intact.
  const out: Stanza[] = [];
  for (const s of stanzas) {
    const prev = out[out.length - 1];
    if (
      s.kind === "verse" &&
      s.lines.length === 1 &&
      prev?.kind === "verse"
    ) {
      prev.lines.push(...s.lines);
    } else {
      out.push({ kind: s.kind, lines: [...s.lines] });
    }
  }
  return out;
}

/** Split oversized stanzas into display chunks (e.g. presenter slides). */
export function chunkStanzas(stanzas: Stanza[], maxLines = 6): Stanza[] {
  const out: Stanza[] = [];
  for (const s of stanzas) {
    if (s.lines.length <= maxLines + 2) {
      out.push(s);
      continue;
    }
    for (let i = 0; i < s.lines.length; i += maxLines) {
      out.push({ kind: s.kind, lines: s.lines.slice(i, i + maxLines) });
    }
  }
  return out;
}
