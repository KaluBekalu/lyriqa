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

function getByPath(obj: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc !== null && typeof acc === "object") {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

function placeholders(value: string): string[] {
  const names = new Set<string>();
  // Skip ICU plural branch bodies (`one {Song}`): they are text, not arguments.
  for (const m of value.matchAll(/(?<!(?:zero|one|two|few|many|other|=\d+)\s*)\{(\w+)\}/g)) names.add(`{${m[1]}}`);
  for (const m of value.matchAll(/<(\w+)>/g)) names.add(`<${m[1]}>`);
  return [...names].sort();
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

  it("placeholders match between catalogs for every key", () => {
    const amKeys = new Set(keyPaths(am));
    const enKeys = new Set(keyPaths(en));
    const sharedKeys = [...amKeys].filter((k) => enKeys.has(k));

    for (const path of sharedKeys) {
      const amValue = getByPath(am as Record<string, unknown>, path);
      const enValue = getByPath(en as Record<string, unknown>, path);
      if (typeof amValue === "string" && typeof enValue === "string") {
        const amPlaceholders = placeholders(amValue);
        const enPlaceholders = placeholders(enValue);
        expect(amPlaceholders, `${path} placeholder mismatch`).toEqual(
          enPlaceholders
        );
      }
    }
  });
});
