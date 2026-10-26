import { fireEvent, screen } from "@testing-library/react-native";
import { Linking } from "react-native";

import * as catalog from "@/api/catalog";
import { ApiError } from "@/api/client";
import { albumDetail, artistDetail, secondSongSummary } from "@/api/fixtures";
import appEn from "@/i18n/app/en.json";
import webEn from "@/i18n/web/en.json";
import { renderWithProviders } from "@/test-utils";

import { AlbumScreen } from "./AlbumScreen";

jest.mock("@/api/catalog", () => ({ getAlbum: jest.fn(), getArtist: jest.fn() }));
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), back: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => ({ slug: "mezmur-vol-1" }),
}));

const getAlbum = jest.mocked(catalog.getAlbum);
const getArtist = jest.mocked(catalog.getArtist);
const openURL = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);

beforeEach(() => {
  getAlbum.mockReset();
  getArtist.mockReset().mockResolvedValue(artistDetail);
  mockPush.mockReset();
  openURL.mockClear();
});

describe("AlbumScreen", () => {
  it("renders the compact head, artist and numbered tracks", async () => {
    getAlbum.mockResolvedValue(albumDetail);
    await renderWithProviders(<AlbumScreen />);
    expect(await screen.findByText(albumDetail.title)).toBeTruthy();
    expect(screen.getByText(`${webEn.albumPage.label} · 2019`)).toBeTruthy();
    expect(screen.getByText(albumDetail.artist.name)).toBeTruthy();
    expect(screen.getByTestId("album-cover")).toBeTruthy();
    expect(screen.getAllByTestId("row-index").map((n) => n.props.children)).toEqual(["1.", "2."]);
  });

  it("lists the artist's other albums, not this one", async () => {
    getAlbum.mockResolvedValue(albumDetail);
    await renderWithProviders(<AlbumScreen />);
    expect(await screen.findByText("መዝሙር ቅጽ 2")).toBeTruthy();
    expect(screen.getAllByText(albumDetail.title)).toHaveLength(1);
  });

  it("navigates to a track and to the artist", async () => {
    getAlbum.mockResolvedValue(albumDetail);
    await renderWithProviders(<AlbumScreen />);
    await fireEvent.press(await screen.findByText(secondSongSummary.title));
    expect(mockPush).toHaveBeenCalledWith(`/songs/${secondSongSummary.slug}`);
    await fireEvent.press(screen.getByText(albumDetail.artist.name));
    expect(mockPush).toHaveBeenCalledWith(`/artists/${albumDetail.artist.slug}`);
  });

  it("opens the album correction form on the web", async () => {
    getAlbum.mockResolvedValue(albumDetail);
    await renderWithProviders(<AlbumScreen />);
    await fireEvent.press(await screen.findByText(webEn.albumPage.suggestCorrection));
    expect(openURL).toHaveBeenCalledWith("https://lyriqa.tibeblabs.com/contribute?album=mezmur-vol-1");
  });

  it("shows not-found for a 404", async () => {
    getAlbum.mockRejectedValue(new ApiError(404, "not_found", "Not found."));
    await renderWithProviders(<AlbumScreen />);
    expect(await screen.findByText(appEn.common.notFound)).toBeTruthy();
  });
});
