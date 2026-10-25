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
jest.mock("@/api/catalog", () => ({
  search: jest.fn(),
  listSongs: jest.fn(async () => ({ items: [], nextCursor: null })),
  listArtists: jest.fn(async () => ({ items: [], nextCursor: null })),
  listCategoryGroups: jest.fn(async () => []),
  listLanguages: jest.fn(async () => []),
  getSong: jest.fn(() => new Promise(() => {})),
}));

describe("app shell", () => {
  it("opens on the Browse home with three translated tabs", async () => {
    await renderRouter("./app", { initialUrl: "/" });
    expect(await screen.findByTestId("home-screen")).toBeTruthy();
    for (const label of [appEn.tabs.browse, appEn.tabs.library, appEn.tabs.settings]) {
      expect(screen.getByLabelText(new RegExp(`^${label}, tab`))).toBeTruthy();
    }
    expect(screen.queryByLabelText(new RegExp(`^${appEn.tabs.search}, tab`))).toBeNull();
    expect(screen).toHavePathname("/");
  });

  it("routes /browse/artists?type=CHOIR to the artists list", async () => {
    await renderRouter("./app", { initialUrl: "/browse/artists?type=CHOIR" });
    expect(await screen.findByText(appEn.browse.choirs)).toBeTruthy();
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
