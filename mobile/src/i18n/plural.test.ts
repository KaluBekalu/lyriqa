/**
 * Hermes has no Intl.PluralRules. Simulate that and check ICU plural messages
 * still format instead of falling back to the raw message text.
 */
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));

describe("ICU plural without a native Intl.PluralRules", () => {
  const native = Intl.PluralRules;

  beforeEach(() => {
    jest.resetModules();
    // @ts-expect-error -- simulate Hermes, which lacks the API entirely
    delete Intl.PluralRules;
  });

  afterAll(() => {
    Object.defineProperty(Intl, "PluralRules", { value: native, configurable: true, writable: true });
  });

  it("formats {count, plural, …} in English and Amharic", async () => {
    expect(Intl.PluralRules).toBeUndefined();
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- fresh module graph after deleting the API
    const { initI18n } = require("./index") as typeof import("./index");
    const i18n = await initI18n("en");
    expect(i18n.t("web:stats.songs", { count: 1 })).toBe("Song");
    expect(i18n.t("web:stats.songs", { count: 71 })).toBe("Songs");
    expect(i18n.t("web:stats.songCount", { count: 1 })).toBe("1 song");

    await i18n.changeLanguage("am");
    expect(i18n.t("web:stats.songCount", { count: 3 })).not.toContain("plural");
  });
});
