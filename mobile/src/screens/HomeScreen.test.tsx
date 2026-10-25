import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";

import * as catalog from "@/api/catalog";
import { ApiError } from "@/api/client";
import { categoryGroups, searchResult, secondSongSummary, songSummary } from "@/api/fixtures";
import appEn from "@/i18n/app/en.json";
import webEn from "@/i18n/web/en.json";
import { renderWithProviders } from "@/test-utils";

import { HomeScreen } from "./HomeScreen";

jest.mock("@/api/catalog", () => ({
  search: jest.fn(),
  listSongs: jest.fn(),
  listCategoryGroups: jest.fn(),
  listLanguages: jest.fn(),
}));
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  router: { push: (...a: unknown[]) => mockPush(...a) },
}));

const search = jest.mocked(catalog.search);
const listSongs = jest.mocked(catalog.listSongs);
const listCategoryGroups = jest.mocked(catalog.listCategoryGroups);
const listLanguages = jest.mocked(catalog.listLanguages);

beforeEach(() => {
  jest.useFakeTimers();
  search.mockReset();
  mockPush.mockReset();
  listSongs.mockResolvedValue({ items: [songSummary, secondSongSummary], nextCursor: "n" });
  listCategoryGroups.mockResolvedValue(categoryGroups);
  listLanguages.mockResolvedValue([
    { code: "am", name: "አማርኛ", nameLatin: "Amharic" },
    { code: "ti", name: "ትግርኛ", nameLatin: "Tigrinya" },
  ]);
});
afterEach(() => jest.useRealTimers());

async function typeQuery(q: string) {
  await fireEvent.changeText(screen.getByPlaceholderText(appEn.search.placeholder), q);
  await act(async () => {
    jest.advanceTimersByTime(300);
  });
}

describe("HomeScreen (browse)", () => {
  it("shows the hero, recently added songs, entry points, themes and languages", async () => {
    await renderWithProviders(<HomeScreen />);
    expect(screen.getByText(new RegExp(webEn.home.heroTitle1))).toBeTruthy();
    expect(screen.getByText(webEn.home.heroTitleAccent)).toBeTruthy();
    expect(await screen.findByText(songSummary.title)).toBeTruthy();
    expect(screen.getByText(webEn.home.recentTitle)).toBeTruthy();
    expect(screen.getByText(appEn.browse.singers)).toBeTruthy();
    expect(screen.getByText(appEn.browse.choirs)).toBeTruthy();
    expect(screen.getByText(appEn.browse.albums)).toBeTruthy();
    expect(await screen.findByText(categoryGroups[0].categories[0].name)).toBeTruthy();
    expect(await screen.findByText("ትግርኛ")).toBeTruthy();
  });

  it("entry points navigate to the list screens", async () => {
    await renderWithProviders(<HomeScreen />);
    await fireEvent.press(screen.getByText(appEn.browse.choirs));
    expect(mockPush).toHaveBeenCalledWith("/browse/artists?type=CHOIR");
    await fireEvent.press(screen.getByText(webEn.home.viewAllSongs));
    expect(mockPush).toHaveBeenCalledWith("/browse/songs");
    await fireEvent.press(await screen.findByText("ትግርኛ"));
    expect(mockPush).toHaveBeenCalledWith("/browse/songs?language=ti");
    await fireEvent.press(await screen.findByText(categoryGroups[0].categories[1].name));
    expect(mockPush).toHaveBeenCalledWith(`/categories/${categoryGroups[0].categories[1].slug}`);
  });

  it("typing replaces the page with grouped search results, then clearing restores it", async () => {
    search.mockResolvedValue(searchResult);
    await renderWithProviders(<HomeScreen />);
    await typeQuery("eyu");
    await waitFor(() => expect(search).toHaveBeenCalledWith("eyu"));
    expect(await screen.findByText(searchResult.artists[0].name)).toBeTruthy();
    expect(screen.queryByText(webEn.home.recentTitle)).toBeNull();
    await typeQuery("");
    expect(await screen.findByText(webEn.home.recentTitle)).toBeTruthy();
  });

  it("does not search for a single character", async () => {
    await renderWithProviders(<HomeScreen />);
    await typeQuery("e");
    expect(search).not.toHaveBeenCalled();
  });

  it("shows the busy message on 429 without retrying", async () => {
    search.mockRejectedValue(new ApiError(429, "rate_limited", "Slow down", 5000));
    await renderWithProviders(<HomeScreen />);
    await typeQuery("eyu");
    expect(await screen.findByText(appEn.search.busy)).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(6000);
    });
    expect(search).toHaveBeenCalledTimes(1);
  });

  it("opens a song from the recently added list", async () => {
    await renderWithProviders(<HomeScreen />);
    await fireEvent.press(await screen.findByText(secondSongSummary.title));
    expect(mockPush).toHaveBeenCalledWith(`/songs/${secondSongSummary.slug}`);
  });
});
