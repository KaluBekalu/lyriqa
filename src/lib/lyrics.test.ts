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

describe("chorus expansion by repetition (ሲነጋ case)", () => {
  // Marker starts the chorus but blank-line transcription dumps the
  // continuation into the next verse. The repeat reveals the true extent.
  const body = [
    "አዝ፦ ሲነጋም ሲመሽም", "",
    "ሁልጊዜ የማስታውሰው", "",
    "ከልቤ የማይጠፋው", "",
    "ዘላለማዊው ፍቅርህ ነው (፪x)", "",
    "እንዴት ደረሳል ያደረግህልኝ?", "",
    "በቀራንዮ የከፈልክልኝ", "",
    "ፍቅርህ በሕይወቴ ዛሬም ትኩስ ነው", "",
    "አዝ፦ ሲነጋም ሲመሽም", "",
    "ሁልጊዜ የማስታውሰው", "",
    "ከልቤ የማይጠፋው", "",
    "ዘላለማዊው ፍቅርህ ነው (2x)",
  ].join("\n");

  it("extends the chorus to the full repeated block", () => {
    const out = parseLyrics(body);
    const choruses = out.filter((s) => s.kind === "chorus");
    expect(choruses).toHaveLength(2);
    expect(choruses[0].lines).toEqual([
      "ሲነጋም ሲመሽም",
      "ሁልጊዜ የማስታውሰው",
      "ከልቤ የማይጠፋው",
      "ዘላለማዊው ፍቅርህ ነው (፪x)",
    ]);
    // the verse keeps only its own lines
    const verse = out.find((s) => s.kind === "verse")!;
    expect(verse.lines[0]).toBe("እንዴት ደረሳል ያደረግህልኝ?");
  });

  it("repeat-count markers (፪x vs 2x) do not break matching", () => {
    const out = parseLyrics(body);
    const choruses = out.filter((s) => s.kind === "chorus");
    expect(choruses[1].lines).toHaveLength(4);
  });

  it("single-occurrence markers stay as-is", () => {
    const one = parseLyrics("አዝ፦ አዝማች መስመር\n\nመስመር አንድ\n\nመስመር ሁለት\n\nመስመር ሶስት");
    const ch = one.filter((s) => s.kind === "chorus");
    expect(ch).toHaveLength(1);
    expect(ch[0].lines).toEqual(["አዝማች መስመር"]);
  });
});
