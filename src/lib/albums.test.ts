import { describe, it, expect } from "vitest";
import { albumMatchPlan, findOrCreateAlbum } from "./albums";

describe("albumMatchPlan", () => {
  it("uses existing when same slug and same artist", () => {
    expect(albumMatchPlan({ slug: "x", artistId: "a1" }, "x", "a1")).toBe(
      "use-existing",
    );
  });
  it("creates new when no match", () => {
    expect(albumMatchPlan(null, "x", "a1")).toBe("create-new");
  });
  it("creates new when match belongs to another artist", () => {
    expect(albumMatchPlan({ slug: "x", artistId: "a2" }, "x", "a1")).toBe(
      "create-new",
    );
  });
});

describe("findOrCreateAlbum", () => {
  it("is exported", () => {
    expect(typeof findOrCreateAlbum).toBe("function");
  });
});
