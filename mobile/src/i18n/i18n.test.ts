import { readFileSync } from "node:fs";
import { join } from "node:path";

import appAm from "./app/am.json";
import appEn from "./app/en.json";
import i18n, { initI18n, resolveLocale } from "./index";

jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "am", languageTag: "am-ET" }],
}));

const webEn = JSON.parse(readFileSync(join(__dirname, "../../../messages/en.json"), "utf8"));

function keyPaths(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" ? keyPaths(v as Record<string, unknown>, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe("resolveLocale", () => {
  it("honours explicit choices", () => {
    expect(resolveLocale("am")).toBe("am");
    expect(resolveLocale("en")).toBe("en");
  });

  it("system follows the device language (mocked as Amharic)", () => {
    expect(resolveLocale("system")).toBe("am");
  });
});

describe("initI18n", () => {
  it("serves shared web strings and app strings in English", async () => {
    await initI18n("en");
    expect(i18n.t("web:nav.artists")).toBe(webEn.nav.artists);
    expect(i18n.t("app:tabs.search")).toBe(appEn.tabs.search);
    expect(i18n.t("tabs.search")).toBe(appEn.tabs.search); // app is the default namespace
  });

  it("switches to Amharic", async () => {
    await initI18n("en");
    await i18n.changeLanguage("am");
    expect(i18n.t("app:tabs.search")).toBe(appAm.tabs.search);
  });

  it("formats the web's ICU messages", async () => {
    await initI18n("en");
    expect(i18n.t("web:search.songCount", { count: 3 })).toBe("3 songs");
  });
});

describe("app catalogs", () => {
  it("have identical key sets in both languages", () => {
    expect(keyPaths(appAm).sort()).toEqual(keyPaths(appEn).sort());
  });

  it("cover the keys the screens use", () => {
    const required = [
      "tabs.search", "tabs.browse", "tabs.library", "tabs.settings",
      "search.placeholder", "search.empty", "search.busy", "search.offline", "search.recent", "search.favorites",
      "song.lyricsUnavailable", "song.watchOnYouTube", "song.source", "song.suggestCorrection", "song.share",
      "reader.textSize", "reader.font", "reader.darkMode", "reader.lightMode", "reader.favorite",
      "browse.singers", "browse.choirs", "browse.albums", "browse.categories", "browse.allSongs", "browse.byLanguage", "browse.filter",
      "library.favorites", "library.recents", "library.empty",
      "settings.language", "settings.system", "settings.font", "settings.textSize", "settings.keepAwake",
      "settings.clearCache", "settings.clearCacheDone", "settings.about", "settings.version",
      "common.retry", "common.notFound", "common.loading",
    ];
    const have = new Set(keyPaths(appEn));
    expect(required.filter((k) => !have.has(k))).toEqual([]);
  });
});
