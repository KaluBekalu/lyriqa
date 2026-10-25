import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";

import * as catalog from "@/api/catalog";
import { ApiError } from "@/api/client";
import { searchResult } from "@/api/fixtures";
import appEn from "@/i18n/app/en.json";
import { renderWithProviders } from "@/test-utils";

import { SearchScreen } from "./SearchScreen";

jest.mock("@/api/catalog", () => ({ search: jest.fn() }));
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  router: { push: (...a: unknown[]) => mockPush(...a) },
  useRouter: () => ({ push: (...a: unknown[]) => mockPush(...a) }),
}));

const search = jest.mocked(catalog.search);

beforeEach(() => {
  jest.useFakeTimers();
  search.mockReset();
  mockPush.mockReset();
});
afterEach(() => jest.useRealTimers());

async function typeQuery(q: string) {
  await fireEvent.changeText(screen.getByPlaceholderText(appEn.search.placeholder), q);
  await act(async () => {
    jest.advanceTimersByTime(300);
  });
}

describe("SearchScreen", () => {
  it("does not call the API for a single character", async () => {
    await renderWithProviders(<SearchScreen />);
    await typeQuery("e");
    expect(search).not.toHaveBeenCalled();
  });

  it("searches once after debounce and shows grouped results", async () => {
    search.mockResolvedValue(searchResult);
    await renderWithProviders(<SearchScreen />);
    await typeQuery("eyu");
    await waitFor(() => expect(search).toHaveBeenCalledTimes(1));
    expect(search).toHaveBeenCalledWith("eyu");
    expect(await screen.findByText(searchResult.songs[0].title)).toBeTruthy();
    expect(screen.getByText(searchResult.artists[0].name)).toBeTruthy();
    expect(screen.getByText(searchResult.albums[0].title)).toBeTruthy();
  });

  it("marks songs whose lyrics are unavailable", async () => {
    search.mockResolvedValue(searchResult);
    await renderWithProviders(<SearchScreen />);
    await typeQuery("eyu");
    await screen.findByText(searchResult.songs[1].title);
    expect(screen.getAllByText(appEn.song.lyricsUnavailable)).toHaveLength(1);
  });

  it("shows the busy message on 429 and does not retry", async () => {
    search.mockRejectedValue(new ApiError(429, "rate_limited", "Slow down", 5000));
    await renderWithProviders(<SearchScreen />);
    await typeQuery("eyu");
    expect(await screen.findByText(appEn.search.busy)).toBeTruthy();
    await act(async () => {
      jest.advanceTimersByTime(6000);
    });
    expect(search).toHaveBeenCalledTimes(1);
  });

  it("navigates to the song on tap", async () => {
    search.mockResolvedValue(searchResult);
    await renderWithProviders(<SearchScreen />);
    await typeQuery("eyu");
    await fireEvent.press(await screen.findByText(searchResult.songs[0].title));
    expect(mockPush).toHaveBeenCalledWith(`/songs/${searchResult.songs[0].slug}`);
  });

  it("shows an empty state for a query with no hits", async () => {
    search.mockResolvedValue({ songs: [], artists: [], albums: [] });
    await renderWithProviders(<SearchScreen />);
    await typeQuery("zzzz");
    expect(await screen.findByText(appEn.search.empty)).toBeTruthy();
  });
});
