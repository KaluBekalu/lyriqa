import { describe, it, expect } from "vitest";
import { parseLyrics } from "./lyrics";

describe("parseLyrics", () => {
  it("splits stanzas on blank lines", () => {
    const out = parseLyrics("a\nb\n\nc\nd");
    expect(out).toHaveLength(2);
    expect(out[0]).toEqual({ kind: "verse", lines: ["a", "b"] });
  });

  it("marks [chorus] stanzas and strips the marker", () => {
    const out = parseLyrics("verse line\n\n[chorus]\nchorus line");
    expect(out[1]).toEqual({ kind: "chorus", lines: ["chorus line"] });
  });

  it("ignores extra blank lines and whitespace", () => {
    const out = parseLyrics("\n\n a \n\n\n b \n\n");
    expect(out).toHaveLength(2);
    expect(out[0].lines).toEqual(["a"]);
  });
});
