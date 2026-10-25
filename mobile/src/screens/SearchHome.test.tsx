import { fireEvent, screen } from "@testing-library/react-native";

import { songDetail, songSummary } from "@/api/fixtures";
import appEn from "@/i18n/app/en.json";
import { useFavorites } from "@/store/favorites";
import { useRecents } from "@/store/recents";
import { renderWithProviders } from "@/test-utils";

import { SearchHome } from "./SearchHome";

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

describe("SearchHome", () => {
  it("shows at most ten recents under the Recent kicker", async () => {
    for (let i = 0; i < 12; i++) {
      useRecents.getState().push({ ...songSummary, slug: `s${i}`, title: `መዝሙር ${i}` });
    }
    await renderWithProviders(<SearchHome />);
    expect(screen.getByText(appEn.search.recent)).toBeTruthy();
    expect(screen.getAllByText(/^መዝሙር \d+$/)).toHaveLength(10);
    expect(screen.getByText("መዝሙር 11")).toBeTruthy(); // newest first
    expect(screen.queryByText("መዝሙር 0")).toBeNull();
  });

  it("shows favorites with a see-all link to the Library tab", async () => {
    useFavorites.getState().toggle(songDetail);
    await renderWithProviders(<SearchHome />);
    expect(screen.getByText(appEn.search.favorites)).toBeTruthy();
    expect(screen.getByText(songDetail.title)).toBeTruthy();
    await fireEvent.press(screen.getByText(appEn.search.seeAll));
    expect(mockPush).toHaveBeenCalledWith("/library");
  });

  it("opens a song when a row is tapped", async () => {
    useRecents.getState().push(songSummary);
    await renderWithProviders(<SearchHome />);
    await fireEvent.press(screen.getByText(songSummary.title));
    expect(mockPush).toHaveBeenCalledWith(`/songs/${songSummary.slug}`);
  });

  it("shows the empty state when there is nothing to show", async () => {
    await renderWithProviders(<SearchHome />);
    expect(screen.getByText(appEn.library.empty)).toBeTruthy();
    expect(screen.queryByText(appEn.search.recent)).toBeNull();
  });
});
