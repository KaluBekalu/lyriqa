import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";

import * as catalog from "@/api/catalog";
import { artistSummary, choirSummary, searchResult, stats } from "@/api/fixtures";
import webEn from "@/i18n/web/en.json";
import { renderWithProviders } from "@/test-utils";

import { ArtistsList } from "./ArtistsList";

jest.mock("@/api/catalog", () => ({ listArtists: jest.fn(), search: jest.fn(), getStats: jest.fn() }));
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), back: jest.fn(), canGoBack: () => true, replace: jest.fn() },
}));

const listArtists = jest.mocked(catalog.listArtists);
const search = jest.mocked(catalog.search);
const getStats = jest.mocked(catalog.getStats);

const dawit = artistSummary;
const tesfaye = { ...artistSummary, slug: "tesfaye-gabiso", name: "ተስፋዬ ጋቢሶ", nameLatin: "Tesfaye Gabiso", songCount: 107, albumCount: 9 };

beforeEach(() => {
  jest.useFakeTimers();
  listArtists.mockImplementation(async (p) => ({
    items: [dawit, tesfaye, choirSummary].filter((a) => !p?.type || a.type === p.type),
    nextCursor: null,
  }));
  getStats.mockResolvedValue(stats);
  search.mockReset();
  mockPush.mockReset();
});
afterEach(() => jest.useRealTimers());

async function filter(text: string) {
  await fireEvent.changeText(screen.getByPlaceholderText(webEn.artistsPage.searchPlaceholder), text);
  await act(async () => {
    jest.advanceTimersByTime(300);
  });
}

describe("ArtistsList", () => {
  it("shows the heading with the total, and rows with song · album counts", async () => {
    await renderWithProviders(<ArtistsList />);
    expect(await screen.findByText(dawit.name)).toBeTruthy();
    expect(screen.getByText(webEn.artistsPage.heading)).toBeTruthy();
    expect(await screen.findByText("191 artists and choirs")).toBeTruthy();
    expect(screen.getByText("107 songs · 9 albums")).toBeTruthy();
    expect(screen.getByText(webEn.artistsPage.choirBadge)).toBeTruthy();
  });

  it("the All / Singers / Choirs toggle filters by type", async () => {
    await renderWithProviders(<ArtistsList />);
    await screen.findByText(choirSummary.name);
    await fireEvent.press(screen.getByText(webEn.artistsPage.filterSinger));
    await waitFor(() => expect(listArtists).toHaveBeenCalledWith(expect.objectContaining({ type: "SINGER" })));
    expect(await screen.findByText(dawit.name)).toBeTruthy();
    await waitFor(() => expect(screen.queryByText(choirSummary.name)).toBeNull());
  });

  it("starts on the type given by the route", async () => {
    await renderWithProviders(<ArtistsList type="CHOIR" />);
    expect(await screen.findByText(choirSummary.name)).toBeTruthy();
    expect(screen.queryByText(dawit.name)).toBeNull();
  });

  it("a one-character filter narrows the loaded list locally without calling search", async () => {
    await renderWithProviders(<ArtistsList />);
    await screen.findByText(dawit.name);
    await filter("ተ"); // in ተስፋዬ, not in ዳዊት ጌታቸው
    expect(screen.queryByText(dawit.name)).toBeNull();
    expect(screen.getByText(tesfaye.name)).toBeTruthy();
    expect(search).not.toHaveBeenCalled();
  });

  it("two or more characters use the API search, filtered to the type", async () => {
    search.mockResolvedValue({ ...searchResult, artists: [dawit, choirSummary] });
    await renderWithProviders(<ArtistsList type="SINGER" />);
    await screen.findByText(dawit.name);
    await filter("da");
    await waitFor(() => expect(search).toHaveBeenCalledWith("da"));
    expect(await screen.findByText(dawit.name)).toBeTruthy();
    expect(screen.queryByText(choirSummary.name)).toBeNull();
  });

  it("navigates to the artist on tap", async () => {
    await renderWithProviders(<ArtistsList />);
    await fireEvent.press(await screen.findByText(dawit.name));
    expect(mockPush).toHaveBeenCalledWith(`/artists/${dawit.slug}`);
  });
});
