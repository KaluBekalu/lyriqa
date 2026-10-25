import { describe, expect, it } from "vitest";
import { sectionDisplay, STATIC_SECTION_TYPES } from "./sections";
import { byTypeMap } from "@lyriqa/core";

const byType = byTypeMap(STATIC_SECTION_TYPES);

describe("web sectionDisplay adapter", () => {
  it("maps chorus to legacy classes and var() color", () => {
    expect(sectionDisplay({ type: "chorus", lines: [] }, byType)).toEqual({
      label: "አዝማች · Chorus",
      classes: "stanza highlight chorus italic",
      style: undefined,
      labelStyle: { color: "var(--accent)" },
    });
  });

  it("indent becomes rem padding", () => {
    const types = [{ ...STATIC_SECTION_TYPES[0], slug: "x", indent: 2 }];
    expect(
      sectionDisplay({ type: "x", lines: [] }, new Map(types.map((t) => [t.slug, t]))).style,
    ).toEqual({ paddingLeft: "2.8rem" });
  });

  it("plain verse has only the stanza class", () => {
    expect(sectionDisplay({ type: "verse", lines: [] }, byType).classes).toBe("stanza");
  });
});
