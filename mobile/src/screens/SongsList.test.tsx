import { fireEvent, screen } from "@testing-library/react-native";

import * as catalog from "@/api/catalog";
import { secondSongSummary, songSummary } from "@/api/fixtures";
import { renderWithProviders } from "@/test-utils";

import { SongsList } from "./SongsList";

jest.mock("@/api/catalog", () => ({ listSongs: jest.fn() }));
jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  router: { push: (...a: unknown[]) => mockPush(...a), back: jest.fn(), canGoBack: () => true, replace: jest.fn() },
}));

const listSongs = jest.mocked(catalog.listSongs);

beforeEach(() => {
  listSongs.mockResolvedValue({ items: [songSummary, secondSongSummary], nextCursor: null });
  mockPush.mockReset();
});

describe("SongsList", () => {
  it("passes filters to the API and renders rows under the title", async () => {
    await renderWithProviders(<SongsList title="ምስጋና" filters={{ category: "praise" }} />);
    expect(await screen.findByText(songSummary.title)).toBeTruthy();
    expect(screen.getByText("ምስጋና")).toBeTruthy();
    expect(listSongs).toHaveBeenCalledWith(expect.objectContaining({ category: "praise" }));
  });

  it("opens a song on tap", async () => {
    await renderWithProviders(<SongsList title="x" filters={{}} />);
    await fireEvent.press(await screen.findByText(secondSongSummary.title));
    expect(mockPush).toHaveBeenCalledWith(`/songs/${secondSongSummary.slug}`);
  });
});
