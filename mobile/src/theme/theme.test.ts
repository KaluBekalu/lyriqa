import { dark, resolveScheme } from "./theme";
import { colors as light } from "./tokens";

describe("theme", () => {
  it("system follows the device; explicit choices win", () => {
    expect(resolveScheme("system", "dark")).toBe("dark");
    expect(resolveScheme("system", "light")).toBe("light");
    expect(resolveScheme("system", null)).toBe("light");
    expect(resolveScheme("light", "dark")).toBe("light");
    expect(resolveScheme("dark", "light")).toBe("dark");
  });

  it("dark palette defines every token the light one does, all different", () => {
    expect(Object.keys(dark).sort()).toEqual(Object.keys(light).sort());
    for (const k of Object.keys(light) as (keyof typeof light)[]) {
      expect(dark[k]).not.toBe(light[k]);
    }
  });
});
