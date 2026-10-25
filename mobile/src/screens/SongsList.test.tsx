import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";

import * as catalog from "@/api/catalog";
import { categoryGroups, secondSongSummary, songSummary, stats } from "@/api/fixtures";
import webEn from "@/i18n/web/en.json";
import { renderWithProviders } from "@/test-utils";

import { SongsList } from "./SongsList";

jest.mock("@/api/catalog", () => ({
  listSongs: jest.fn(),
  listLanguages: jest.fn(),
  listCategoryGroups: jest.fn(),
  getStats: jest.fn(),
  search: jest.fn(),
}));
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), back: jest.fn(), canGoBack: () => true, replace: jest.fn() },
}));

const listSongs = jest.mocked(catalog.listSongs);
const listLanguages = jest.mocked(catalog.listLanguages);
const listCategoryGroups = jest.mocked(catalog.listCategoryGroups);
const getStats = jest.mocked(catalog.getStats);

beforeEach(() => {
  listSongs.mockResolvedValue({ items: [songSummary, secondSongSummary], nextCursor: null });
  listLanguages.mockResolvedValue([
    { code: "am", name: "አማርኛ", nameLatin: "Amharic" },
    { code: "om", name: "Afaan Oromoo", nameLatin: "Afaan Oromoo" },
  ]);
  listCategoryGroups.mockResolvedValue(categoryGroups);
  getStats.mockResolvedValue(stats);
  mockPush.mockReset();
});

describe("SongsList", () => {
  it("passes filters to the API and renders rows under the title", async () => {
    await renderWithProviders(<SongsList title="ምስጋና" filters={{ category: "praise" }} />);
    expect(await screen.findByText(songSummary.title)).toBeTruthy();
    expect(screen.getByText("ምስጋና")).toBeTruthy();
    expect(listSongs).toHaveBeenCalledWith(expect.objectContaining({ category: "praise" }));
  });

  it("the all-songs view shows the total and language/theme chips that filter the list", async () => {
    await renderWithProviders(<SongsList title={webEn.songs.heading} filters={{}} showFilters />);
    expect(await screen.findByText("3099 songs")).toBeTruthy();
    expect(await screen.findByText("Afaan Oromoo")).toBeTruthy();
    await fireEvent.press(screen.getByText("Afaan Oromoo"));
    await waitFor(() => expect(listSongs).toHaveBeenCalledWith(expect.objectContaining({ language: "om" })));
    await fireEvent.press(await screen.findByText(categoryGroups[0].categories[0].name));
    await waitFor(() =>
      expect(listSongs).toHaveBeenCalledWith(expect.objectContaining({ category: "praise", language: "om" })),
    );
    await fireEvent.press(screen.getAllByText(webEn.songs.filterAll)[0]); // language row's "All"
    await waitFor(() =>
      expect(listSongs).toHaveBeenLastCalledWith(expect.not.objectContaining({ language: "om" })),
    );
  });

  it("the filter box narrows locally for one character and uses API search from two", async () => {
    jest.useFakeTimers();
    const search = jest.mocked(catalog.search);
    search.mockResolvedValue({ songs: [secondSongSummary], artists: [], albums: [] });
    await renderWithProviders(<SongsList title={webEn.songs.heading} filters={{}} showFilters />);
    await screen.findByText(songSummary.title);
    const box = screen.getByPlaceholderText(webEn.songs.searchPlaceholder);

    await fireEvent.changeText(box, "ም"); // in አምላኬ ነህ; not in እዩልኝ nor its artist's names
    await act(async () => {
      jest.advanceTimersByTime(300);
    });
    expect(screen.queryByText(songSummary.title)).toBeNull();
    expect(screen.getByText(secondSongSummary.title)).toBeTruthy();
    expect(search).not.toHaveBeenCalled();

    await fireEvent.changeText(box, "aml");
    await act(async () => {
      jest.advanceTimersByTime(300);
    });
    await waitFor(() => expect(search).toHaveBeenCalledWith("aml"));
    expect(await screen.findByText(secondSongSummary.title)).toBeTruthy();
    jest.useRealTimers();
  });

  it("opens a song on tap", async () => {
    await renderWithProviders(<SongsList title="x" filters={{}} />);
    await fireEvent.press(await screen.findByText(secondSongSummary.title));
    expect(mockPush).toHaveBeenCalledWith(`/songs/${secondSongSummary.slug}`);
  });
});
