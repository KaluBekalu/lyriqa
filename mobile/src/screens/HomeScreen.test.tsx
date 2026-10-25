import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";

import * as catalog from "@/api/catalog";
import { ApiError } from "@/api/client";
import {
  artistSummary,
  categoryGroups,
  choirSummary,
  searchResult,
  secondSongSummary,
  songSummary,
  stats,
} from "@/api/fixtures";
import appEn from "@/i18n/app/en.json";
import webEn from "@/i18n/web/en.json";
import { DEFAULT_SETTINGS, useSettings } from "@/store/settings";
import { renderWithProviders } from "@/test-utils";
import { fontFamilies } from "@/theme/tokens";

import { HomeScreen } from "./HomeScreen";

jest.mock("@/api/catalog", () => ({
  search: jest.fn(),
  listSongs: jest.fn(),
  listArtists: jest.fn(),
  listCategoryGroups: jest.fn(),
  listLanguages: jest.fn(),
  getStats: jest.fn(),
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
const listArtists = jest.mocked(catalog.listArtists);
const listCategoryGroups = jest.mocked(catalog.listCategoryGroups);
const listLanguages = jest.mocked(catalog.listLanguages);
const getStats = jest.mocked(catalog.getStats);

beforeEach(() => {
  jest.useFakeTimers();
  search.mockReset();
  mockPush.mockReset();
  useSettings.setState({ ...DEFAULT_SETTINGS, locale: "en" });
  listSongs.mockResolvedValue({ items: [songSummary, secondSongSummary], nextCursor: "n" });
  listArtists.mockResolvedValue({ items: [artistSummary, choirSummary], nextCursor: null });
  listCategoryGroups.mockResolvedValue(categoryGroups);
  listLanguages.mockResolvedValue([
    { code: "am", name: "አማርኛ", nameLatin: "Amharic" },
    { code: "ti", name: "ትግርኛ", nameLatin: "Tigrinya" },
  ]);
  getStats.mockResolvedValue(stats);
});
afterEach(() => jest.useRealTimers());

async function typeQuery(q: string) {
  if (!screen.queryByPlaceholderText(webEn.search.placeholder)) {
    await fireEvent.press(screen.getByTestId("masthead-search"));
  }
  await fireEvent.changeText(screen.getByPlaceholderText(webEn.search.placeholder), q);
  await act(async () => {
    jest.advanceTimersByTime(300);
  });
}

describe("HomeScreen (browse)", () => {
  it("shows the brand header, hero, stats and sections", async () => {
    await renderWithProviders(<HomeScreen />);
    expect(screen.getByText(webEn.nav.siteTitle)).toBeTruthy();
    expect(screen.getByText(webEn.nav.tagline)).toBeTruthy();
    expect(screen.getByTestId("band-telet")).toBeTruthy();
    expect(screen.getByTestId("hero-title")).toBeTruthy();
    expect(screen.getByText(webEn.home.heroTitleAccent)).toBeTruthy();
    expect(await screen.findByText("3,099")).toBeTruthy();
    expect(screen.getByText("191")).toBeTruthy();
    expect(screen.getByText(webEn.home.statsSongs)).toBeTruthy();
    expect(await screen.findByText(songSummary.title)).toBeTruthy();
    expect(screen.getByText(webEn.home.recentTitle)).toBeTruthy();
  });

  it("recent songs rows show index, Latin title, language badge and artist", async () => {
    await renderWithProviders(<HomeScreen />);
    await screen.findByText(songSummary.title);
    expect(screen.getAllByTestId("row-index").map((n) => n.props.children)).toEqual(["1", "2"]);
    expect(screen.getByText(songSummary.titleLatin!)).toBeTruthy();
    expect(screen.getAllByText(songSummary.language.name).length).toBeGreaterThan(0);
    expect(screen.getAllByText(songSummary.artist.name).length).toBeGreaterThan(0);
  });

  it("artists section lists top artists by songs with tiles and counts", async () => {
    await renderWithProviders(<HomeScreen />);
    expect(await screen.findByText(choirSummary.name)).toBeTruthy();
    expect(listArtists).toHaveBeenCalledWith(expect.objectContaining({ sort: "songs", limit: 6 }));
    expect(screen.getByTestId(`tile-${artistSummary.slug}`)).toBeTruthy();
    expect(screen.getByText("13 songs")).toBeTruthy();
    await fireEvent.press(screen.getByText(webEn.home.viewAllArtists));
    expect(mockPush).toHaveBeenCalledWith("/browse/artists");
  });

  it("themes show counts and link to the themes page", async () => {
    await renderWithProviders(<HomeScreen />);
    expect(await screen.findByText(categoryGroups[0].categories[0].name)).toBeTruthy();
    expect(screen.getByText("8")).toBeTruthy();
    await fireEvent.press(screen.getByText(appEn.browse.allThemes));
    expect(mockPush).toHaveBeenCalledWith("/browse/categories");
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

  it("the home page has no search box; the masthead opens search mode and Cancel returns home", async () => {
    search.mockResolvedValue(searchResult);
    await renderWithProviders(<HomeScreen />);
    expect(screen.queryByPlaceholderText(webEn.search.placeholder)).toBeNull();
    await typeQuery("eyu");
    await waitFor(() => expect(search).toHaveBeenCalledWith("eyu"));
    expect(await screen.findByText(webEn.search.headingArtists)).toBeTruthy();
    expect(screen.queryByText(webEn.home.recentTitle)).toBeNull();
    await fireEvent.press(screen.getByText(webEn.common.back));
    expect(await screen.findByText(webEn.home.recentTitle)).toBeTruthy();
    expect(screen.queryByPlaceholderText(webEn.search.placeholder)).toBeNull();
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

  it("masthead search button opens search mode; language toggle switches the UI language", async () => {
    await renderWithProviders(<HomeScreen />);
    await screen.findByText(songSummary.title);
    await fireEvent.press(screen.getByTestId("masthead-search"));
    expect(screen.queryByText(webEn.home.recentTitle)).toBeNull();
    expect(screen.getByPlaceholderText(webEn.search.placeholder).props.autoFocus).toBe(true);

    expect(screen.getByText("አማ")).toBeTruthy(); // in English, offers Amharic
    await fireEvent.press(screen.getByText("አማ"));
    expect(useSettings.getState().locale).toBe("am");
  });

  it("masthead typeface button opens the font menu and the choice re-skins serif text", async () => {
    await renderWithProviders(<HomeScreen />);
    await screen.findByText(songSummary.title);
    await fireEvent.press(screen.getByLabelText(appEn.reader.font));
    await fireEvent.press(await screen.findByText("ብራና"));
    expect(useSettings.getState().font).toBe("brana");
    const flat = (n: ReturnType<typeof screen.getByTestId>) =>
      Object.assign({}, ...[n.props.style].flat(Infinity).filter(Boolean));
    expect(flat(screen.getByTestId("hero-title")).fontFamily).toBe("Brana");
    expect(flat(screen.getByText(songSummary.title)).fontFamily).toBe("Brana");
    // The wordmark is Latin, so it takes the Latin serif rather than the reader face.
    expect(flat(screen.getByText(webEn.nav.siteTitle)).fontFamily).toBe(fontFamilies.latinSerifBold);
  });

  it("opens a song from the recently added list", async () => {
    await renderWithProviders(<HomeScreen />);
    await fireEvent.press(await screen.findByText(secondSongSummary.title));
    expect(mockPush).toHaveBeenCalledWith(`/songs/${secondSongSummary.slug}`);
  });
});
