import { describe, expect, it } from "vitest";
import { byTypeMap, sectionDisplay, STATIC_SECTION_TYPES } from "./section-types";

const byType = byTypeMap(STATIC_SECTION_TYPES);

describe("sectionDisplay (platform-neutral)", () => {
  it("chorus: highlighted, italic, accent label", () => {
    expect(sectionDisplay({ type: "chorus", lines: [] }, byType)).toEqual({
      label: "አዝማች · Chorus",
      highlight: true,
      chorus: true,
      italic: true,
      bold: false,
      underline: false,
      indent: 0,
      color: "accent",
    });
  });

  it("verse without ordinal has no label", () => {
    expect(sectionDisplay({ type: "verse", lines: [] }, byType).label).toBe("");
  });

  it("verse 2 shows bilingual ordinal label", () => {
    expect(sectionDisplay({ type: "verse", ordinal: 2, lines: [] }, byType).label).toBe(
      "ቁጥር 2 · Verse 2",
    );
  });

  it("repeat suffix appends ×N", () => {
    expect(sectionDisplay({ type: "bridge", repeat: 2, lines: [] }, byType).label).toBe(
      "ድልድይ · Bridge ×2",
    );
  });

  it("custom with label", () => {
    expect(
      sectionDisplay({ type: "custom", label: "ላቤል", lines: [] }, byType).label,
    ).toBe("ላቤል");
  });

  it("custom without label but repeat 3 yields bare ×3 and no flags", () => {
    expect(sectionDisplay({ type: "custom", repeat: 3, lines: [] }, byType)).toEqual({
      label: "×3",
      highlight: false,
      chorus: false,
      italic: false,
      bold: false,
      underline: false,
      indent: 0,
      color: null,
    });
  });
});
