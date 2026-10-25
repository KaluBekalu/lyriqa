import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { hasEthiopic, readerFontFamily, READER_FONTS, scriptRuns } from "./fonts";

const fontsDir = join(__dirname, "../../assets/fonts");

describe("reader fonts", () => {
  it.each(["Menbere-Regular.ttf", "Menbere-Bold.ttf", "Sadiss.ttf", "Brana.ttf"])(
    "bundles %s",
    (file) => {
      expect(existsSync(join(fontsDir, file))).toBe(true);
    },
  );

  it.each(["OFL-Menbere.txt", "OFL-Sadiss.txt", "OFL-Brana.txt"])(
    "ships licence %s",
    (file) => {
      expect(existsSync(join(fontsDir, file))).toBe(true);
    },
  );

  it("menbere has a real bold face; single-weight faces fall back to regular", () => {
    expect(readerFontFamily("menbere")).toBe("Menbere-Regular");
    expect(readerFontFamily("menbere", true)).toBe("Menbere-Bold");
    expect(readerFontFamily("sadiss", true)).toBe("Sadiss");
    expect(readerFontFamily("brana", true)).toBe("Brana");
  });

  it("splits mixed strings into Ge'ez and Latin runs; punctuation and digits go Latin", () => {
    expect(scriptRuns("Lyriqa · ሊሪቃ")).toEqual([
      { text: "Lyriqa · ", latin: true },
      { text: "ሊሪቃ", latin: false },
    ]);
    expect(scriptRuns("ቁጥር 1")).toEqual([
      { text: "ቁጥር", latin: false },
      { text: " 1", latin: true },
    ]);
    expect(scriptRuns("መዝሙር")).toEqual([{ text: "መዝሙር", latin: false }]);
    expect(scriptRuns("Mezmur")).toEqual([{ text: "Mezmur", latin: true }]);
    expect(scriptRuns("")).toEqual([]);
    expect(hasEthiopic("ሀ")).toBe(true);
    expect(hasEthiopic("A")).toBe(false);
  });

  it("offers the same reader font ids as the web's FontSetting", () => {
    const web = readFileSync(
      join(__dirname, "../../../src/components/FontSetting.tsx"),
      "utf8",
    );
    const webIds = [...web.matchAll(/id: "(\w+)"/g)].map((m) => m[1]);
    expect(READER_FONTS.map((f) => f.id)).toEqual(webIds);
  });
});
