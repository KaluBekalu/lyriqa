import { describe, it, expect } from "vitest";
import { bodyToSections, duplicateSection, sectionsToBody } from "./LyricsEditor";
import type { SectionTypeInfo } from "@/lib/lyrics";

const TYPES: SectionTypeInfo[] = [
  { slug: "verse", name: "ቁጥር", nameLatin: "Verse" },
  { slug: "chorus", name: "አዝማች", nameLatin: "Chorus" },
  { slug: "bridge", name: "ድልድይ", nameLatin: "Bridge" },
];

describe("LyricsEditor body compilation", () => {
  it("compiles plain verse sections without headers", () => {
    const body = sectionsToBody([
      { id: 1, type: "verse", label: "", text: "አንድ\nሁለት", repeat: 1 },
      { id: 2, type: "verse", label: "", text: "ሶስት", repeat: 1 },
    ]);
    expect(body).toBe("አንድ\nሁለት\n\nሶስት");
  });

  it("drops empty verse sections", () => {
    const body = sectionsToBody([
      { id: 1, type: "verse", label: "", text: "  ", repeat: 1 },
      { id: 2, type: "verse", label: "", text: "መስመር", repeat: 1 },
    ]);
    expect(body).toBe("መስመር");
  });

  it("round-trips body -> sections -> body", () => {
    const original = "አንድ\nሁለት\n\n[chorus]\nእዩልኝ ጌታን (፪x)\n\nሶስት\nአራት";
    const sections = bodyToSections(original, TYPES);
    expect(sections).toHaveLength(3);
    expect(sections[1].type).toBe("chorus");
    expect(sections[1].repeat).toBe(2);
    expect(sections[1].text).toBe("እዩልኝ ጌታን");
    expect(sectionsToBody(sections)).toBe(
      "አንድ\nሁለት\n\n[chorus x2]\nእዩልኝ ጌታን\n\nሶስት\nአራት"
    );
  });
});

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

  it("(0x) is not treated as a repeat marker — text is kept, repeat stays 1", () => {
    const sections = bodyToSections("ሀ (0x)", TYPES);
    expect(sections[0].repeat).toBe(1);
    expect(sections[0].text).toBe("ሀ (0x)");
  });

  it("(10x) is still treated as a repeat marker", () => {
    const sections = bodyToSections("ሀ (10x)", TYPES);
    expect(sections[0].repeat).toBe(10);
    expect(sections[0].text).toBe("ሀ");
  });
});

describe("duplicateSection", () => {
  const base = () => [
    { id: 101, type: "verse", label: "", text: "አንድ", repeat: 1 },
    { id: 102, type: "chorus", label: "", text: "ሃሌ", repeat: 2 },
  ];

  it("inserts a copy after the original with a fresh id", () => {
    const out = duplicateSection(base(), 102);
    expect(out.map((s) => s.text)).toEqual(["አንድ", "ሃሌ", "ሃሌ"]);
    expect(out[2].id).not.toBe(102);
    expect(out[2].id).toBeDefined();
    expect(out[2].repeat).toBe(2);
  });

  it("never couples copies: every id stays unique across repeated duplicates", () => {
    let ss = duplicateSection(base(), 101);
    ss = duplicateSection(ss, ss[1].id);
    ss = duplicateSection(ss, ss[2].id);
    const ids = ss.map((s) => s.id);
    expect(ids.every((id) => typeof id === "number")).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
