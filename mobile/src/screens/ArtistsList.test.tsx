import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";

import * as catalog from "@/api/catalog";
import { artistRef, searchResult } from "@/api/fixtures";
import appEn from "@/i18n/app/en.json";
import { renderWithProviders } from "@/test-utils";

import { ArtistsList } from "./ArtistsList";

jest.mock("@/api/catalog", () => ({ listArtists: jest.fn(), search: jest.fn() }));
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), back: jest.fn(), canGoBack: () => true, replace: jest.fn() },
}));

const listArtists = jest.mocked(catalog.listArtists);
const search = jest.mocked(catalog.search);

const dawit = { ...artistRef, type: "SINGER" as const, imageUrl: null };
const tesfaye = { slug: "tesfaye-gabiso", name: "ተስፋዬ ጋቢሶ", nameLatin: "Tesfaye Gabiso", type: "SINGER" as const, imageUrl: null };

beforeEach(() => {
  jest.useFakeTimers();
  listArtists.mockResolvedValue({ items: [dawit, tesfaye], nextCursor: null });
  search.mockReset();
  mockPush.mockReset();
});
afterEach(() => jest.useRealTimers());

async function filter(text: string) {
  await fireEvent.changeText(screen.getByPlaceholderText(appEn.browse.filter), text);
  await act(async () => {
    jest.advanceTimersByTime(300);
  });
}

describe("ArtistsList", () => {
  it("requests the given type and lists artists", async () => {
    await renderWithProviders(<ArtistsList type="SINGER" />);
    expect(await screen.findByText(dawit.name)).toBeTruthy();
    expect(screen.getByText(tesfaye.name)).toBeTruthy();
    expect(listArtists).toHaveBeenCalledWith(expect.objectContaining({ type: "SINGER" }));
  });

  it("a one-character filter narrows the loaded list locally without calling search", async () => {
    await renderWithProviders(<ArtistsList type="SINGER" />);
    await screen.findByText(dawit.name);
    await filter("ተ"); // one Ge'ez character: in ተስፋዬ, not in ዳዊት ጌታቸው
    expect(screen.queryByText(dawit.name)).toBeNull();
    expect(screen.getByText(tesfaye.name)).toBeTruthy();
    expect(search).not.toHaveBeenCalled();
  });

  it("two or more characters use the API search, filtered to the type", async () => {
    search.mockResolvedValue({
      ...searchResult,
      artists: [dawit, { ...tesfaye, slug: "choir-x", name: "መዘምራን ኤክስ", type: "CHOIR" }],
    });
    await renderWithProviders(<ArtistsList type="SINGER" />);
    await screen.findByText(dawit.name);
    await filter("da");
    await waitFor(() => expect(search).toHaveBeenCalledWith("da"));
    expect(await screen.findByText(dawit.name)).toBeTruthy();
    expect(screen.queryByText("መዘምራን ኤክስ")).toBeNull();
  });

  it("navigates to the artist on tap", async () => {
    await renderWithProviders(<ArtistsList type="SINGER" />);
    await fireEvent.press(await screen.findByText(dawit.name));
    expect(mockPush).toHaveBeenCalledWith(`/artists/${dawit.slug}`);
  });
});
