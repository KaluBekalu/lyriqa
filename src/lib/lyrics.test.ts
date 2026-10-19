import { describe, it, expect } from "vitest";
import { parseLyrics, chunkSections, numberVerses } from "./lyrics";
import type { SectionTypeInfo } from "./lyrics";
import { stripSectionHeaders } from "./lyrics";

describe("parseLyrics", () => {
  it("splits stanzas on blank lines", () => {
    const out = parseLyrics("a\nb\n\nc\nd");
    expect(out).toHaveLength(2);
    expect(out[0]).toEqual({ type: "verse", lines: ["a", "b"] });
  });

  it("marks [chorus] stanzas and strips the marker", () => {
    const out = parseLyrics("verse line\n\n[chorus]\nchorus line");
    expect(out[1]).toEqual({ type: "chorus", lines: ["chorus line"] });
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
    expect(out.map((s) => s.type)).toEqual(["verse", "chorus", "verse"]);
    expect(out[0].lines).toEqual(["አንድ", "ሁለት"]);
    expect(out[2].lines).toEqual(["ሶስት", "አራት"]);
  });

  it("leaves normal stanza structure untouched", () => {
    const body = "አንድ\nሁለት\nሶስት\nአራት\n\nአምስት\nስድስት\nሰባት\nስምንት";
    expect(parseLyrics(body)).toHaveLength(2);
  });
});

describe("chunkSections", () => {
  it("splits oversized stanzas for presenter slides", () => {
    const lines = Array.from({ length: 14 }, (_, i) => `መስመር ${i + 1}`);
    const out = chunkSections([{ type: "verse", lines }], 6);
    expect(out).toHaveLength(3);
    expect(out[0].lines).toHaveLength(6);
    expect(out[2].lines).toHaveLength(2);
  });

  it("keeps slightly-long stanzas whole", () => {
    const lines = Array.from({ length: 8 }, (_, i) => `l${i}`);
    expect(chunkSections([{ type: "verse", lines }], 6)).toHaveLength(1);
  });

  it("keeps repeat/ordinal only on the first chunk of a split section", () => {
    const lines = Array.from({ length: 14 }, (_, i) => `መስመር ${i + 1}`);
    const out = chunkSections([{ type: "chorus", repeat: 2, lines }], 6);
    expect(out.length).toBeGreaterThan(1);
    expect(out[0].repeat).toBe(2);
    expect(out.slice(1).every((c) => c.repeat === undefined)).toBe(true);
  });
});

describe("አዝ chorus markers (wikimezmur convention)", () => {
  it("detects አዝ፦ with inline text", () => {
    const out = parseLyrics("መስመር አንድ\nመስመር ሁለት\n\nአዝ፦ ያላንተ ኑሮ\nሁለተኛ የአዝማች መስመር");
    expect(out[1].type).toBe("chorus");
    expect(out[1].lines[0]).toBe("ያላንተ ኑሮ");
    expect(out[1].lines[1]).toBe("ሁለተኛ የአዝማች መስመር");
  });

  it("detects bare አዝ and አዝማች variants", () => {
    expect(parseLyrics("አዝ ላመስግንህ ላመስግንህ")[0].type).toBe("chorus");
    expect(parseLyrics("አዝማች፦ ክብር ለአንተ")[0].type).toBe("chorus");
    expect(parseLyrics("አዝ: እረኛዬ")[0].type).toBe("chorus");
  });

  it("does not mistake normal words starting with አዝ", () => {
    const out = parseLyrics("አዝማሪው ዘመረ\nሁለተኛ መስመር");
    expect(out[0].type).toBe("verse");
    expect(out[0].lines[0]).toBe("አዝማሪው ዘመረ");
  });

  it("splits chorus mid-stanza when marker appears inline", () => {
    const out = parseLyrics("መስመር አንድ\nአዝ፦ አዝማች መስመር");
    expect(out.map((s) => s.type)).toEqual(["verse", "chorus"]);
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
    const choruses = out.filter((s) => s.type === "chorus");
    expect(choruses).toHaveLength(2);
    expect(choruses[0].lines).toEqual([
      "ሲነጋም ሲመሽም",
      "ሁልጊዜ የማስታውሰው",
      "ከልቤ የማይጠፋው",
      "ዘላለማዊው ፍቅርህ ነው (፪x)",
    ]);
    // the verse keeps only its own lines
    const verse = out.find((s) => s.type === "verse")!;
    expect(verse.lines[0]).toBe("እንዴት ደረሳል ያደረግህልኝ?");
  });

  it("repeat-count markers (፪x vs 2x) do not break matching", () => {
    const out = parseLyrics(body);
    const choruses = out.filter((s) => s.type === "chorus");
    expect(choruses[1].lines).toHaveLength(4);
  });

  it("single-occurrence markers stay as-is", () => {
    const one = parseLyrics("አዝ፦ አዝማች መስመር\n\nመስመር አንድ\n\nመስመር ሁለት\n\nመስመር ሶስት");
    const ch = one.filter((s) => s.type === "chorus");
    expect(ch).toHaveLength(1);
    expect(ch[0].lines).toEqual(["አዝማች መስመር"]);
  });
});

const TYPES: SectionTypeInfo[] = [
  { slug: "verse", name: "ቁጥር", nameLatin: "Verse" },
  { slug: "chorus", name: "አዝማች", nameLatin: "Chorus" },
  { slug: "bridge", name: "ድልድይ", nameLatin: "Bridge" },
  { slug: "instrumental", name: "የሙዚቃ ክፍል", nameLatin: "Instrumental" },
];

describe("section grammar", () => {
  it("rejects pure-repeat brackets as headers, keeping them as lyric text", () => {
    const out = parseLyrics("[2x]\nሀ", TYPES);
    expect(out).toHaveLength(1);
    expect(out[0].lines).toEqual(["[2x]", "ሀ"]);
  });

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

describe("BUILTIN_ALIASES merge — caller types take precedence", () => {
  it("custom verse alias without chorus still resolves when types has no chorus", () => {
    const customTypes: SectionTypeInfo[] = [
      { slug: "verse", name: "ቁጥር ብጁ", nameLatin: "My Verse" },
    ];
    // [verse] should resolve to the caller's custom verse type, not the builtin
    const out = parseLyrics("[verse]\nሀ", customTypes);
    expect(out[0].type).toBe("verse");
  });

  it("[chorus] still resolves via the appended builtin when caller types has no chorus", () => {
    const customTypes: SectionTypeInfo[] = [
      { slug: "verse", name: "ቁጥር", nameLatin: "Verse" },
      { slug: "bridge", name: "ድልድይ", nameLatin: "Bridge" },
    ];
    const out = parseLyrics("[chorus]\nሀ", customTypes);
    expect(out[0].type).toBe("chorus");
  });
});

describe("stripSectionHeaders", () => {
  it("removes header lines, keeps lyric lines", () => {
    expect(stripSectionHeaders("[chorus x2]\nሀለም\n[: ልዩ]\nሁለት")).toBe("ሀለም\nሁለት");
  });

  it("preserves parser-rejected bracket lines like [2x]", () => {
    expect(stripSectionHeaders("[chorus]\n[2x]\nሀ")).toBe("[2x]\nሀ");
  });
});

describe("numberVerses", () => {
  const TYPES2 = [
    { slug: "verse", name: "ቁጥር", nameLatin: "Verse" },
    { slug: "chorus", name: "አዝማች", nameLatin: "Chorus" },
  ];

  it("numbers verses sequentially, skipping non-verse sections", () => {
    const out = numberVerses(parseLyrics("ሀ\n\n[chorus]\nለ\n\nሐ", TYPES2));
    expect(out.map((s) => [s.type, s.ordinal])).toEqual([
      ["verse", 1],
      ["chorus", undefined],
      ["verse", 2],
    ]);
  });

  it("lets explicit ordinals win and advance the counter", () => {
    const out = numberVerses(parseLyrics("[verse 3]\nሀ\n\nለ", TYPES2));
    expect(out.map((s) => s.ordinal)).toEqual([3, 4]);
  });

  it("leaves single-verse bodies unnumbered", () => {
    const out = numberVerses(parseLyrics("ሀ\n\n[chorus]\nለ", TYPES2));
    expect(out[0].ordinal).toBeUndefined();
  });
});
