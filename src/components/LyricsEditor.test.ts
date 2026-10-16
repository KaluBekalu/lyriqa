import { describe, it, expect } from "vitest";
import { bodyToSections, sectionsToBody } from "./LyricsEditor";

describe("LyricsEditor body compilation", () => {
  it("compiles sections to canonical body with chorus marker", () => {
    const body = sectionsToBody([
      { id: 1, kind: "verse", text: "አንድ\nሁለት", repeat: 1 },
      { id: 2, kind: "chorus", text: "አዝማች መስመር", repeat: 2 },
    ]);
    expect(body).toBe("አንድ\nሁለት\n\n[chorus]\nአዝማች መስመር (2x)");
  });

  it("drops empty sections", () => {
    const body = sectionsToBody([
      { id: 1, kind: "verse", text: "  ", repeat: 1 },
      { id: 2, kind: "verse", text: "መስመር", repeat: 1 },
    ]);
    expect(body).toBe("መስመር");
  });

  it("round-trips body -> sections -> body", () => {
    const original = "አንድ\nሁለት\n\n[chorus]\nእዩልኝ ጌታን (፪x)\n\nሶስት\nአራት";
    const sections = bodyToSections(original);
    expect(sections).toHaveLength(3);
    expect(sections[1].kind).toBe("chorus");
    expect(sections[1].repeat).toBe(2);
    expect(sections[1].text).toBe("እዩልኝ ጌታን");
    expect(sectionsToBody(sections)).toBe(
      "አንድ\nሁለት\n\n[chorus]\nእዩልኝ ጌታን (2x)\n\nሶስት\nአራት"
    );
  });
});
