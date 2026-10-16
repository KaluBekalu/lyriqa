import { describe, expect, it } from "vitest";
import am from "../../messages/am.json";
import en from "../../messages/en.json";

function keyPaths(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) => {
    const path = prefix ? `${prefix}.${k}` : k;
    return v !== null && typeof v === "object"
      ? keyPaths(v as Record<string, unknown>, path)
      : [path];
  });
}

describe("message catalogs", () => {
  it("en.json has exactly the same keys as am.json", () => {
    const amKeys = keyPaths(am).sort();
    const enKeys = keyPaths(en).sort();
    expect(enKeys).toEqual(amKeys);
  });

  it("no empty message values", () => {
    for (const catalog of [am, en]) {
      const check = (obj: Record<string, unknown>, prefix: string) => {
        for (const [k, v] of Object.entries(obj)) {
          if (v !== null && typeof v === "object") {
            check(v as Record<string, unknown>, `${prefix}${k}.`);
          } else {
            expect(String(v).trim(), `${prefix}${k} is empty`).not.toBe("");
          }
        }
      };
      check(catalog, "");
    }
  });
});
