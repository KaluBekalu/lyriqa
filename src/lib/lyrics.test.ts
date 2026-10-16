import { describe, it, expect } from "vitest";
import { parseLyrics, chunkStanzas } from "./lyrics";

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

describe("degenerate single-line collapse", () => {
  it("merges bodies that blank-line every single line", () => {
    const body = "መስመር አንድ\n\nመስመር ሁለት\n\nመስመር ሶስት\n\nመስመር አራት\n\nመስመር አምስት";
    const out = parseLyrics(body);
    expect(out).toHaveLength(1);
    expect(out[0].lines).toHaveLength(5);
  });

  it("keeps chorus stanzas as boundaries while merging", () => {
    const body = "አንድ\n\nሁለት\n\n[chorus]\nየአዝማች መስመር\n\nሶስት\n\nአራት";
    const out = parseLyrics(body);
    expect(out.map((s) => s.kind)).toEqual(["verse", "chorus", "verse"]);
    expect(out[0].lines).toEqual(["አንድ", "ሁለት"]);
    expect(out[2].lines).toEqual(["ሶስት", "አራት"]);
  });

  it("leaves normal stanza structure untouched", () => {
    const body = "አንድ\nሁለት\nሶስት\nአራት\n\nአምስት\nስድስት\nሰባት\nስምንት";
    expect(parseLyrics(body)).toHaveLength(2);
  });
});

describe("chunkStanzas", () => {
  it("splits oversized stanzas for presenter slides", () => {
    const lines = Array.from({ length: 14 }, (_, i) => `መስመር ${i + 1}`);
    const out = chunkStanzas([{ kind: "verse", lines }], 6);
    expect(out).toHaveLength(3);
    expect(out[0].lines).toHaveLength(6);
    expect(out[2].lines).toHaveLength(2);
  });

  it("keeps slightly-long stanzas whole", () => {
    const lines = Array.from({ length: 8 }, (_, i) => `l${i}`);
    expect(chunkStanzas([{ kind: "verse", lines }], 6)).toHaveLength(1);
  });
});

describe("አዝ chorus markers (wikimezmur convention)", () => {
  it("detects አዝ፦ with inline text", () => {
    const out = parseLyrics("መስመር አንድ\nመስመር ሁለት\n\nአዝ፦ ያላንተ ኑሮ\nሁለተኛ የአዝማች መስመር");
    expect(out[1].kind).toBe("chorus");
    expect(out[1].lines[0]).toBe("ያላንተ ኑሮ");
    expect(out[1].lines[1]).toBe("ሁለተኛ የአዝማች መስመር");
  });

  it("detects bare አዝ and አዝማች variants", () => {
    expect(parseLyrics("አዝ ላመስግንህ ላመስግንህ")[0].kind).toBe("chorus");
    expect(parseLyrics("አዝማች፦ ክብር ለአንተ")[0].kind).toBe("chorus");
    expect(parseLyrics("አዝ: እረኛዬ")[0].kind).toBe("chorus");
  });

  it("does not mistake normal words starting with አዝ", () => {
    const out = parseLyrics("አዝማሪው ዘመረ\nሁለተኛ መስመር");
    expect(out[0].kind).toBe("verse");
    expect(out[0].lines[0]).toBe("አዝማሪው ዘመረ");
  });

  it("splits chorus mid-stanza when marker appears inline", () => {
    const out = parseLyrics("መስመር አንድ\nአዝ፦ አዝማች መስመር");
    expect(out.map((s) => s.kind)).toEqual(["verse", "chorus"]);
  });
});
