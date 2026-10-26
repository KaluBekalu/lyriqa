import type { ArtistDetail } from "@lyriqa/core";
import { fireEvent, screen } from "@testing-library/react-native";

import * as catalog from "@/api/catalog";
import { artistDetail, secondSongSummary, songSummary } from "@/api/fixtures";
import webEn from "@/i18n/web/en.json";
import { renderWithProviders } from "@/test-utils";

import { ArtistScreen, groupByAlbum } from "./ArtistScreen";

jest.mock("@/api/catalog", () => ({ getArtist: jest.fn() }));
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), back: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => ({ slug: "dawit-getachew" }),
}));

const getArtist = jest.mocked(catalog.getArtist);

const single = { ...songSummary, slug: "single", title: "ነጠላ", titleLatin: null, trackNo: null, album: null };
const withSingle: ArtistDetail = {
  ...artistDetail,
  // API returns songs title-sorted; the screen must restore track order.
  songs: [secondSongSummary, songSummary, single],
};

beforeEach(() => {
  getArtist.mockReset();
  mockPush.mockReset();
});

describe("groupByAlbum", () => {
  it("keeps albums with songs, in track order, singles last", () => {
    const sections = groupByAlbum(withSingle);
    expect(sections.map((s) => s.album?.slug ?? null)).toEqual(["mezmur-vol-1", null]);
    expect(sections[0].data.map((s) => s.slug)).toEqual([songSummary.slug, secondSongSummary.slug]);
    expect(sections[1].data.map((s) => s.slug)).toEqual(["single"]);
  });
});

describe("ArtistScreen", () => {
  it("renders the portrait head, album header and singles", async () => {
    getArtist.mockResolvedValue(withSingle);
    await renderWithProviders(<ArtistScreen />);
    expect(await screen.findByText(artistDetail.name)).toBeTruthy();
    expect(screen.getByText(artistDetail.nameLatin)).toBeTruthy();
    expect(screen.getByTestId("artist-portrait")).toBeTruthy();
    expect(screen.getByText("መዝሙር ቅጽ 1")).toBeTruthy();
    expect(screen.getByText(webEn.artistPage.singlesTitle)).toBeTruthy();
    expect(screen.getByText("ነጠላ")).toBeTruthy();
  });

  it("opens the album from its header", async () => {
    getArtist.mockResolvedValue(withSingle);
    await renderWithProviders(<ArtistScreen />);
    await fireEvent.press(await screen.findByText("መዝሙር ቅጽ 1"));
    expect(mockPush).toHaveBeenCalledWith("/albums/mezmur-vol-1");
  });
});
