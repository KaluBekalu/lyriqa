import { renderRouter, screen } from "expo-router/testing-library";

import appEn from "@/i18n/app/en.json";

jest.mock("expo-font", () => ({
  useFonts: () => [true, null],
  isLoaded: () => true,
  loadAsync: async () => {},
}));
jest.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: async () => {},
  hideAsync: async () => {},
}));
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));

describe("app shell", () => {
  it("opens on the Search tab with translated tab labels", async () => {
    await renderRouter("./app", { initialUrl: "/" });
    expect(await screen.findByTestId("search-screen")).toBeTruthy();
    for (const label of [appEn.tabs.search, appEn.tabs.browse, appEn.tabs.library, appEn.tabs.settings]) {
      expect(screen.getByLabelText(new RegExp(`^${label}, tab`))).toBeTruthy();
    }
    expect(screen).toHavePathname("/");
  });

  it("routes /songs/:slug to the song screen", async () => {
    await renderRouter("./app", { initialUrl: "/songs/abc" });
    expect(await screen.findByTestId("song-screen")).toBeTruthy();
    expect(screen).toHavePathname("/songs/abc");
  });

  it("routes an unknown path to the not-found screen", async () => {
    await renderRouter("./app", { initialUrl: "/nonexistent/deeply" });
    expect(await screen.findByText(appEn.common.notFound)).toBeTruthy();
  });
});
