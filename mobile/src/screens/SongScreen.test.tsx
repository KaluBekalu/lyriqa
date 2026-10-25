import { fireEvent, screen } from "@testing-library/react-native";
import { Linking } from "react-native";

import * as catalog from "@/api/catalog";
import { ApiError } from "@/api/client";
import { hiddenSongDetail, songDetail } from "@/api/fixtures";
import appEn from "@/i18n/app/en.json";
import { useRecents } from "@/store/recents";
import { renderWithProviders } from "@/test-utils";

import { SongScreen } from "./SongScreen";

jest.mock("@/api/catalog", () => ({ getSong: jest.fn() }));
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
const mockPush = jest.fn();
const mockBack = jest.fn();
let mockSlug = "eyulign";
jest.mock("expo-router", () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), back: () => mockBack() },
  useLocalSearchParams: () => ({ slug: mockSlug }),
}));
jest.mock("expo-keep-awake", () => ({ useKeepAwake: () => {} }));

const getSong = jest.mocked(catalog.getSong);
const openURL = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);

beforeEach(() => {
  getSong.mockReset();
  mockPush.mockReset();
  openURL.mockClear();
  useRecents.setState({ items: [] });
  mockSlug = songDetail.slug;
});

describe("SongScreen", () => {
  it("renders title, artist, categories and lyrics for a visible song", async () => {
    getSong.mockResolvedValue(songDetail);
    await renderWithProviders(<SongScreen />);
    expect(await screen.findByText(songDetail.title)).toBeTruthy();
    expect(screen.getByText(songDetail.artist.name)).toBeTruthy();
    expect(screen.getByText(songDetail.categories[0].name)).toBeTruthy();
    expect(screen.getByText("ሃሌ ሉያ ሃሌ ሉያ")).toBeTruthy();
    expect(screen.getByTestId("song-screen")).toBeTruthy();
  });

  it("shows the unavailable notice and no sections for hidden lyrics", async () => {
    mockSlug = hiddenSongDetail.slug;
    getSong.mockResolvedValue(hiddenSongDetail);
    await renderWithProviders(<SongScreen />);
    expect(await screen.findByText(appEn.song.lyricsUnavailable)).toBeTruthy();
    expect(screen.queryAllByTestId("section-label")).toHaveLength(0);
    expect(screen.getByText(appEn.song.watchOnYouTube)).toBeTruthy();
  });

  it("records the song in recents once loaded", async () => {
    getSong.mockResolvedValue(songDetail);
    await renderWithProviders(<SongScreen />);
    await screen.findByText(songDetail.title);
    expect(useRecents.getState().items[0]?.slug).toBe(songDetail.slug);
  });

  it("opens the web contribute form pre-filled for this song", async () => {
    getSong.mockResolvedValue(songDetail);
    await renderWithProviders(<SongScreen />);
    await fireEvent.press(await screen.findByText(appEn.song.suggestCorrection));
    expect(openURL).toHaveBeenCalledWith(`https://lyriqa.tibeblabs.com/contribute?song=${songDetail.slug}`);
  });

  it("opens YouTube from the footer", async () => {
    getSong.mockResolvedValue(songDetail);
    await renderWithProviders(<SongScreen />);
    await fireEvent.press(await screen.findByText(appEn.song.watchOnYouTube));
    expect(openURL).toHaveBeenCalledWith(songDetail.youtubeUrl);
  });

  it("shows not-found for a 404", async () => {
    getSong.mockRejectedValue(new ApiError(404, "not_found", "Not found."));
    await renderWithProviders(<SongScreen />);
    expect(await screen.findByText(appEn.common.notFound)).toBeTruthy();
  });

  it("navigates to the artist when the artist name is tapped", async () => {
    getSong.mockResolvedValue(songDetail);
    await renderWithProviders(<SongScreen />);
    await fireEvent.press(await screen.findByText(songDetail.artist.name));
    expect(mockPush).toHaveBeenCalledWith(`/artists/${songDetail.artist.slug}`);
  });
});
