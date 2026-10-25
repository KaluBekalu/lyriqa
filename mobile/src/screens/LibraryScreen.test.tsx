import { fireEvent, screen } from "@testing-library/react-native";

import { songDetail, songSummary } from "@/api/fixtures";
import appEn from "@/i18n/app/en.json";
import { useFavorites } from "@/store/favorites";
import { useRecents } from "@/store/recents";
import { renderWithProviders } from "@/test-utils";

import { LibraryScreen } from "./LibraryScreen";

jest.mock("expo-localization", () => ({
  getLocales: () => [{ languageCode: "en", languageTag: "en-US" }],
}));
const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  router: { push: (...a: unknown[]) => mockPush(...a) },
}));

beforeEach(() => {
  useRecents.setState({ items: [] });
  useFavorites.setState({ items: {}, order: [] });
  mockPush.mockReset();
});

describe("LibraryScreen", () => {
  it("shows favorites first and switches to recents", async () => {
    useFavorites.getState().toggle(songDetail);
    useRecents.getState().push({ ...songSummary, slug: "r1", title: "የቅርብ መዝሙር" });
    await renderWithProviders(<LibraryScreen />);
    expect(screen.getByText(songDetail.title)).toBeTruthy();
    expect(screen.queryByText("የቅርብ መዝሙር")).toBeNull();
    await fireEvent.press(screen.getByText(appEn.library.recents));
    expect(screen.getByText("የቅርብ መዝሙር")).toBeTruthy();
    expect(screen.queryByText(songDetail.title)).toBeNull();
  });

  it("opens a song on tap", async () => {
    useFavorites.getState().toggle(songDetail);
    await renderWithProviders(<LibraryScreen />);
    await fireEvent.press(screen.getByText(songDetail.title));
    expect(mockPush).toHaveBeenCalledWith(`/songs/${songDetail.slug}`);
  });

  it("shows the empty state when there is nothing saved", async () => {
    await renderWithProviders(<LibraryScreen />);
    expect(screen.getByText(appEn.library.empty)).toBeTruthy();
  });
});
