export type Stanza = { kind: "verse" | "chorus"; lines: string[] };

/**
 * Parse a lyrics body into stanzas. Stanzas are separated by blank lines.
 * A stanza whose first line is `[chorus]` is a chorus (marker not displayed).
 */
export function parseLyrics(body: string): Stanza[] {
  return body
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
}
