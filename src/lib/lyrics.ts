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

  return collapseDegenerate(stanzas);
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
