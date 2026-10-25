import { readFileSync } from "node:fs";
import { join } from "node:path";
import { colorForToken, colors } from "./tokens";

// The web app's CSS variables are the source of truth for the brand palette.
const css = readFileSync(join(__dirname, "../../../src/app/globals.css"), "utf8");
const root = css.match(/:root\s*\{([^}]*)\}/g)?.join("\n") ?? "";

function cssVar(name: string): string {
  const m = root.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`--${name} not found in globals.css`);
  return m[1].toLowerCase();
}

describe("theme tokens mirror the web palette", () => {
  it.each([
    ["paper", "paper"],
    ["paperDeep", "paper-deep"],
    ["ink", "ink"],
    ["muted", "muted"],
    ["accent", "accent"],
    ["accentSoft", "accent-soft"],
    ["gold", "gold"],
    ["rule", "rule"],
  ] as const)("%s equals --%s", (token, variable) => {
    expect(colors[token]).toBe(cssVar(variable));
  });

  it("maps section color tokens to theme colors", () => {
    expect(colorForToken("accent")).toBe(colors.accent);
    expect(colorForToken("gold")).toBe(colors.gold);
    expect(colorForToken(null)).toBeUndefined();
  });
});
