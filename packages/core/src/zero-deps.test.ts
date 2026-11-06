import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("@lyriqa/core", () => {
  it("declares no runtime dependencies", () => {
    const pkg = JSON.parse(
      readFileSync(new URL("../package.json", import.meta.url), "utf8"),
    );
    expect(pkg.dependencies ?? {}).toEqual({});
  });

  it("source never imports react, next, or web aliases", () => {
    for (const f of ["lyrics.ts", "translit.ts", "section-types.ts", "api-types.ts", "cover.ts", "analytics.ts", "index.ts"]) {
      const src = readFileSync(new URL(`./${f}`, import.meta.url), "utf8");
      expect(src).not.toMatch(/from\s+["'](react|next|@\/)/);
    }
  });
});
